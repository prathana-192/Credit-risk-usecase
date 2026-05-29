import pandas as pd
from src.data.loader import get_db_engine
from src.talk_to_data.nl_to_sql import TalkToDataLLM

class CreditDataAssistant:
    def __init__(self):
        self.engine = get_db_engine()
        self.llm = TalkToDataLLM()
        # NEW CHANGES: FIFO Context History Storage Array Queue
        self.conversation_history = []

    def flush_session_memory(self):
        """NEW CHANGES: Flushes active chat history to reset the conversational context."""
        self.conversation_history = []
        print("🧹 Conversational chatbot tracking array memory cleared cleanly.")

    def format_history_context(self):
        """NEW CHANGES: Converts the tracked context stack into an auditable prompt token string."""
        if not self.conversation_history:
            return ""
        history_blocks = []
        for index, exchange in enumerate(self.conversation_history):
            history_blocks.append(f"Turn {index + 1}:")
            history_blocks.append(f"  User Input: {exchange['question']}")
            history_blocks.append(f"  System SQL: {exchange['sql']}")
        return "\n".join(history_blocks)

    def ask_database(self, user_question):
        """
        Converts a natural language prompt to SQL using conversation memory context,
        safeguards limits, executes it, and returns the dataframe alongside a narrative analysis.
        """
        print(f"\n🤔 Question Received: '{user_question}'")
        
        # 1. Compile sliding historical context logs
        chat_history_str = self.format_history_context()
        
        # 2. Ask LLM to generate the SQL string passing conversation memory tags
        generated_sql = self.llm.generate_sql(user_question, chat_history=chat_history_str)
        print(f"🤖 Generated SQL Query:\n   {generated_sql}\n")
        
        if generated_sql.startswith("⚠️"):
            return None, generated_sql, "Failed to compile translation matrix mapping."
            
        # SQL Injection Safeguard Block
        forbidden_keywords = ["DROP", "DELETE", "UPDATE", "INSERT", "ALTER", "CREATE", "TRUNCATE"]
        if any(keyword in generated_sql.upper() for keyword in forbidden_keywords):
            return None, "⚠️ Access Denied", "Security Violation: Modifying operations are strictly blocked on this portal."

        # 3. SUGGESTED CHANGE: Automatic Resource Exhaustion Limit Injection Guard
        if "LIMIT" not in generated_sql.upper() and "COUNT(" not in generated_sql.upper():
            print("🛡️ Safety Trigger: Appending strict resource isolation LIMIT threshold...")
            # Automatically split and strip out trailing semicolons if present to prevent parsing failure
            generated_sql = generated_sql.rstrip(';').strip() + " LIMIT 50"
            
        try:
            # 4. Fire query at database engine
            result_df = pd.read_sql_query(generated_sql, self.engine)
            
            # 5. PRODUCT DIFFERENTIATOR: Compute business logic rationale description text
            business_rationale = self.llm.explain_query_intent(user_question, generated_sql)
            
            # 6. Push successful turn variables to history cache queue (Keep last 3 turns)
            self.conversation_history.append({
                "question": user_question,
                "sql": generated_sql
            })
            if len(self.conversation_history) > 3:
                self.conversation_history.pop(0)
                
            return result_df, generated_sql, business_rationale
            
        except Exception as e:
            error_msg = f"❌ SQL Execution Error: {str(e)}"
            return None, generated_sql, f"Execution process interrupted. Error: {str(e)}"

if __name__ == "__main__":
    print("🧪 Executing full end-to-end Talk-to-Data Assistant workflow...")
    assistant = CreditDataAssistant()
    sample_question = "Show me the top 5 highest annual incomes among male applicants."
    df, sql, rationale = assistant.ask_database(sample_question)
    
    if df is not None:
        print("📊 Execution Results:")
        print(df)
        print(f"\n🔍 Business Rationale: {rationale}")
    else:
        print(sql)
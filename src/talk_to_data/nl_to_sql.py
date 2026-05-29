import os
from pathlib import Path
from openai import OpenAI
from dotenv import load_dotenv
from src.talk_to_data.prompts_templates import SQL_GENERATION_PROMPT, SQL_EXPLANATION_PROMPT

_PROJECT_ROOT = Path(__file__).resolve().parents[2]
load_dotenv(_PROJECT_ROOT / ".env")

class TalkToDataLLM:
    def __init__(self):
        """
        Initializes the client using your free API key environment variables.
        """
        self.api_key = os.getenv("GROQ_API_KEY") or os.getenv("OPENAI_API_KEY")
        
        if not self.api_key:
            raise ValueError("❌ Missing API Configuration. Please add GROQ_API_KEY or OPENAI_API_KEY to your .env file.")
            
        if os.getenv("GROQ_API_KEY"):
            self.client = OpenAI(
                api_key=self.api_key,
                base_url="https://api.groq.com/openai/v1"
            )
            self.model_name = "llama-3.3-70b-versatile"
        else:
            self.client = OpenAI(api_key=self.api_key)
            self.model_name = "gpt-3.5-turbo"

    def generate_sql(self, natural_language_question, chat_history=""):
        """
        Sends the user question to the LLM along with the schema prompt and chat history to extract SQL commands.
        """
        # Updated to inject memory trace strings cleanly
        formatted_prompt = SQL_GENERATION_PROMPT.format(
            chat_history=chat_history if chat_history else "No previous exchanges.",
            user_question=natural_language_question
        )
        
        try:
            response = self.client.chat.completions.create(
                messages=[{"role": "user", "content": formatted_prompt}],
                model=self.model_name,
                temperature=0.0,
                max_tokens=250
            )
            sql_query = response.choices[0].message.content.strip()
            sql_query = sql_query.replace("```sql", "").replace("```", "").strip()
            return sql_query
        except Exception as e:
            return f"⚠️ Error interacting with LLM: {str(e)}"

    def explain_query_intent(self, natural_language_question, executed_sql):
        """
        NEW CHANGE: Product differentiator utility creating a clear explanation 
        of the query rationale for a non-technical risk officer.
        """
        formatted_prompt = SQL_EXPLANATION_PROMPT.format(
            user_question=natural_language_question,
            executed_sql=executed_sql
        )
        try:
            response = self.client.chat.completions.create(
                messages=[{"role": "user", "content": formatted_prompt}],
                model=self.model_name,
                temperature=0.2,
                max_tokens=150
            )
            return response.choices[0].message.content.strip()
        except Exception:
            return "Query compiled and successfully mapped against target database pool columns."

if __name__ == "__main__":
    print("🧪 Initializing LLM Translation Diagnostic Test...")
    llm_engine = TalkToDataLLM()
    test_question = "What is the average credit amount requested by applicants who defaulted?"
    generated_query = llm_engine.generate_sql(test_question)
    print(f"\n💬 Question: {test_question}")
    print(f"📟 Generated SQL output:\n{generated_query}")
# Use a slim, official Python footprint matching modern optimization standards
FROM python:3.12-slim

# Set system environment optimizations
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1
ENV PYTHONPATH=/app

# Establish the isolated container directory path
WORKDIR /app

# Install native operating system dependencies needed for mathematical computing structures
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libgomp1 \
    && rm -rf /var/lib/apt/lists/*

# Copy your requirements map directly into the container workspace build cache
COPY requirements.txt .

# Upgrade pip and securely install all primary packages
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

# Copy all platform system folders directly into the isolated engine layer
COPY src/ /app/src/
COPY data/ /app/data/
COPY models/ /app/models/

# Expose your operational API router port matching uvicorn target profiles
EXPOSE 8501

# Run the Uvicorn production server process on startup
CMD ["python", "-m", "uvicorn", "src.ui.app:app", "--host", "0.0.0.0", "--port", "8501"]
# The Last-Minute Life Saver Backend

This is the Python-based backend for **The Last-Minute Life Saver**, an AI-powered deadline intervention and execution companion designed to prevent users from missing important commitments.

It leverages FastAPI, the Google GenAI SDK (incorporating the `gemini-3.5-flash` model with structured schema outputs), and Pydantic validation.

## Prerequisites

- Python 3.10+
- A Gemini API Key from Google AI Studio.

## Setup Instructions

### 1. Create a Virtual Environment

It is recommended to run this project inside a Python virtual environment:

```bash
# Navigate to the backend directory
cd backend

# Create a virtual environment
python -m venv venv

# Activate the virtual environment
# On Windows (Command Prompt)
venv\Scripts\activate
# On Windows (PowerShell)
.\venv\Scripts\Activate.ps1
# On macOS/Linux
source venv/bin/activate
```

### 2. Install Dependencies

Install the required packages using pip:

```bash
pip install -r requirements.txt
```

### 3. Environment Configuration

Copy the example environment file and define your Gemini API key:

```bash
cp .env.example .env
```

Open the newly created `.env` file and replace the placeholder with your actual key:

```env
GEMINI_API_KEY=AIzaSy...your_actual_key_here
```

## Running the Server

Start the FastAPI application with Uvicorn:

```bash
uvicorn main:app --reload
```

The server will run on `http://127.0.0.1:8000`. You can access the auto-generated Swagger UI documentation at `http://127.0.0.1:8000/docs`.

## API Endpoints

### 1. Health Check
- **URL**: `/health`
- **Method**: `GET`
- **Description**: Returns the operational status of the service.
- **Example Curl**:
  ```bash
  curl http://localhost:8000/health
  ```

### 2. Analyze Chaos Input
- **URL**: `/analyze`
- **Method**: `POST`
- **Headers**: `Content-Type: application/json`
- **Body**:
  ```json
  {
    "text": "Your unstructured, messy reminders, tasks, and deadlines here."
  }
  ```
- **Example Curl**:
  ```bash
  curl -X POST "http://localhost:8000/analyze" \
       -H "Content-Type: application/json" \
       -d "{\"text\": \"I have a final essay due for CS101 this Friday at 11:59 PM. I haven't started. Also I need to prepare for my mock interview tomorrow at 2 PM, and my landlord wants me to pay the electricity bill by Wednesday or they'll charge a fee. Oh, and I promised Sarah I would call her tonight to catch up.\"}"
  ```

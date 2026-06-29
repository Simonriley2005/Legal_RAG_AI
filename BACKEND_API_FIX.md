# Backend API Key Fix

Your backend is running successfully, but there's an **OpenAI API authentication error**.

## Current Issue

```
openai.AuthenticationError: Error code: 401 - {'error': {'message': 'User not found.', 'code': 401}}
```

This means the OpenAI API key in your `app.py` is invalid or expired.

## Solutions

### Option 1: Get a New OpenRouter API Key (Recommended)

1. **Visit OpenRouter**: https://openrouter.ai/
2. **Sign up/Login** to your account
3. **Go to Keys**: https://openrouter.ai/keys
4. **Create a new API key**
5. **Update your `app.py`**:

```python
llm = ChatOpenAI(
    model="deepseek/deepseek-chat",
    base_url="https://openrouter.ai/api/v1",
    api_key="YOUR_NEW_API_KEY_HERE",  # Replace with new key
    temperature=0
)
```

### Option 2: Use OpenAI Directly

If you have an OpenAI API key:

```python
llm = ChatOpenAI(
    model="gpt-3.5-turbo",  # or "gpt-4"
    api_key="YOUR_OPENAI_API_KEY",
    temperature=0
)
```

### Option 3: Use Local Model (No API Key Needed)

Install Ollama and use a local model:

```bash
# Install Ollama
# Download from: https://ollama.ai/

# Pull a model
ollama pull llama2
```

Update `app.py`:
```python
from langchain_community.llms import Ollama

llm = Ollama(model="llama2")
```

### Option 4: Use Mock Backend (Current Fallback)

The frontend automatically uses **Mock Mode** when the backend has issues:
- ✅ Realistic legal responses
- ✅ Full functionality
- ✅ No API key needed

## Current Status

🟡 **Frontend in Mock Mode** - Working perfectly with sample responses
🔴 **Backend API Error** - OpenAI authentication failed

## Quick Test

After fixing the API key, test your backend:

```bash
curl -X POST http://localhost:8000/ask \
  -H "Content-Type: application/json" \
  -d '{"question": "What is contract law?"}'
```

Should return:
```json
{
  "question": "What is contract law?",
  "answer": "Contract law is..."
}
```

## Frontend Integration

Once your backend is fixed:
- The status indicator will turn green 🟢
- Real RAG responses will replace mock responses
- Your FAISS index will be used for document retrieval

The frontend handles both scenarios seamlessly!
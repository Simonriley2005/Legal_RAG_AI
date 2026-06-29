# Backend Setup Instructions

The frontend is configured to work with your Python backend, but it also includes a **Mock Mode** when the backend is not available.

## Current Status

🟡 **Mock Mode Active** - The frontend will use mock legal responses when the backend is not running.

## Option 1: Use Mock Mode (Current)

✅ **No setup required** - The application works with realistic mock legal responses:
- Simulated API delays
- Sample legal content about contract law, precedent, etc.
- Full RAG visualization
- Source citations

## Option 2: Start Your Python Backend

To connect to your actual RAG backend:

### 1. Navigate to Backend Directory
```bash
cd ..  # Go back to Legal_AI root directory
```

### 2. Start Your Python Backend
```bash
python app.py
```

The backend should start on `http://localhost:8000`

### 3. Verify Backend is Running
Check that your backend has the `/ask` endpoint:
```bash
curl -X POST http://localhost:8000/ask \
  -H "Content-Type: application/json" \
  -d '{"question": "test"}'
```

### 4. Backend Requirements
Your `app.py` should have:
- Flask/FastAPI server running on port 8000
- POST endpoint `/ask` that accepts JSON: `{"question": "..."}`
- Returns JSON: `{"answer": "...", "sources": [...]}`

## Status Indicator

The frontend shows the backend status in the header:
- 🟢 **Backend Connected** - Using real RAG pipeline
- 🟡 **Mock Mode** - Using simulated responses
- 🔘 **Checking...** - Testing connection

## Mock vs Real Backend

| Feature | Mock Mode | Real Backend |
|---------|-----------|--------------|
| Legal Responses | ✅ Sample content | ✅ RAG-generated |
| Source Citations | ✅ Mock sources | ✅ Real documents |
| Response Time | ✅ 1.5s simulated | ⚡ Actual processing |
| Document Retrieval | ✅ Simulated | ✅ FAISS index |

## Troubleshooting

### Backend Won't Start
- Check if Python dependencies are installed
- Verify port 8000 is not in use
- Check `app.py` for errors

### CORS Issues
Add CORS headers to your Flask/FastAPI backend:
```python
# Flask
from flask_cors import CORS
CORS(app)

# FastAPI
from fastapi.middleware.cors import CORSMiddleware
app.add_middleware(CORSMiddleware, allow_origins=["*"])
```

The frontend will automatically detect when your backend comes online and switch from Mock Mode to real backend responses!
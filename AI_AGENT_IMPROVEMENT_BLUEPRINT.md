# 🤖 AI Agent Improvement Blueprint — Legal AI RAG Chat App

> **Instructions for any AI agent:** Read this entire file before making any changes.
> This document describes the current system, its gaps, and a prioritized list of improvements
> to implement across the **backend (`app.py`)** and **frontend (`legal_ai_frontend/src/`)**.
> Every improvement is self-contained with exact file locations, what to change, and why.

---

## 📐 Current System Summary

| Layer | Stack | Status |
|---|---|---|
| Backend | FastAPI + FAISS + HuggingFace Embeddings + OpenRouter LLMs | ✅ Working |
| Frontend | React 19 + TailwindCSS + Framer Motion + Firebase Auth | ✅ Working |
| RAG Pipeline | FAISS `faiss_index_supreme_court/` + `sentence-transformers/all-MiniLM-L6-v2` | ✅ Working |
| Auth | Firebase (Google + Email/Password + Demo Mode) | ✅ Working |

**Known gaps identified from code review:**
- No streaming — full LLM response waits before display
- No chat history persistence — refreshing the page wipes conversation
- No session/user-scoped memory — every query is stateless
- No advanced search/filtering (by court, date, section)
- Responses not exportable
- No admin/usage analytics
- No document upload (users can't query their own PDFs)
- UI feedback is minimal during long LLM responses
- No typing indicators, no token-by-token streaming UI
- No rate limiting or abuse protection on the API
- Sources panel exists but lacks deep citation linking

---

## 🔴 PRIORITY 1 — High Impact, Medium Effort

### 1.1 Streaming LLM Responses (Backend + Frontend)

**Why:** Currently the frontend waits 3–5 seconds for the full LLM response before displaying anything. Streaming makes the app feel dramatically more responsive.

**Backend changes — `app.py`:**
```python
# Add this import at the top
from fastapi.responses import StreamingResponse
import asyncio

# Replace or add alongside your existing /ask endpoint:
@app.post("/ask/stream")
async def ask_stream(request: QuestionRequest):
    """Streaming version of the /ask endpoint."""
    async def token_generator():
        # Retrieve documents first (same as existing logic)
        docs = vectorstore.similarity_search(request.question, k=6)
        context = "\n\n".join([doc.page_content for doc in docs])

        # Build prompt (same as existing)
        prompt = build_legal_prompt(request.question, context)

        # Stream from LLM
        async for chunk in llm.astream(prompt):
            if hasattr(chunk, 'content'):
                yield f"data: {chunk.content}\n\n"
            else:
                yield f"data: {str(chunk)}\n\n"
        yield "data: [DONE]\n\n"

    return StreamingResponse(
        token_generator(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"}
    )
```

**Frontend changes — `src/services/api.js` (or wherever your API calls live):**
```javascript
// Add a streaming fetch function
export async function askQuestionStream(question, onToken, onDone, onError) {
  try {
    const response = await fetch(`${process.env.REACT_APP_API_URL}/ask/stream`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question }),
    });

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      const text = decoder.decode(value);
      const lines = text.split('\n').filter(line => line.startsWith('data: '));
      for (const line of lines) {
        const data = line.replace('data: ', '');
        if (data === '[DONE]') { onDone(); return; }
        onToken(data);
      }
    }
  } catch (err) {
    onError(err);
  }
}
```

**Frontend chat component (wherever messages are rendered):**
- Add a `streamingContent` state string that accumulates tokens
- Call `onToken` to append each token: `setStreamingContent(prev => prev + token)`
- Once `[DONE]` fires, move `streamingContent` into the messages array and reset

---

### 1.2 Chat History Persistence (Frontend + Optional Backend)

**Why:** Every page refresh destroys the conversation. Users doing legal research need to revisit prior queries.

**Frontend — Simple approach (localStorage per user).**
Create `src/hooks/useChatHistory.js`:
```javascript
import { useState, useEffect } from 'react';

export function useChatHistory(userId) {
  const storageKey = `chat_history_${userId || 'demo'}`;

  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  useEffect(() => {
    try {
      // Keep last 50 messages to avoid storage bloat
      const trimmed = messages.slice(-50);
      localStorage.setItem(storageKey, JSON.stringify(trimmed));
    } catch (e) {
      console.warn('Storage quota exceeded, clearing history');
      localStorage.removeItem(storageKey);
    }
  }, [messages, storageKey]);

  const addMessage = (msg) => setMessages(prev => [...prev, {
    ...msg,
    id: Date.now(),
    timestamp: new Date().toISOString()
  }]);

  const clearHistory = () => {
    setMessages([]);
    localStorage.removeItem(storageKey);
  };

  return { messages, addMessage, clearHistory, setMessages };
}
```

Use this hook in your main Chat component instead of plain `useState` for messages.

**Backend — Optional server-side history (add to `app.py`):**
```python
from collections import defaultdict

# In-memory session store (replace with Redis/DB for production)
chat_sessions: dict[str, list] = defaultdict(list)

@app.get("/history/{session_id}")
async def get_history(session_id: str):
    return {"messages": chat_sessions.get(session_id, [])}

@app.delete("/history/{session_id}")
async def clear_history(session_id: str):
    chat_sessions.pop(session_id, None)
    return {"status": "cleared"}
```

---

### 1.3 Better Loading & Error States (Frontend)

**Why:** A blank spinner while waiting for LLM is a poor UX. Legal users expect a professional feel.

**Frontend — add to your chat component:**
```jsx
// Animated "Legal AI is analyzing..." indicator
const ThinkingIndicator = () => (
  <div className="flex items-center gap-2 text-gray-400 text-sm py-2">
    <div className="flex gap-1">
      <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{animationDelay: '0ms'}} />
      <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{animationDelay: '150ms'}} />
      <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{animationDelay: '300ms'}} />
    </div>
    <span>Legal AI is analyzing your query…</span>
  </div>
);
```

Add state:
```javascript
const [isThinking, setIsThinking] = useState(false);
const [error, setError] = useState(null);
```

Show `<ThinkingIndicator />` when `isThinking` is true.
Show an error banner (dismissible) when `error` is set.

---

## 🟡 PRIORITY 2 — High Value, Moderate Effort

### 2.1 Multi-turn Conversational Memory (Backend)

**Why:** Currently every question is answered in isolation. Legal conversations often build on prior context ("Now explain Section 302 from the previous case").

**Backend — `app.py`:**
```python
from langchain.memory import ConversationBufferWindowMemory
from langchain.chains import ConversationalRetrievalChain

@app.post("/ask/conversational")
async def ask_conversational(request: ConversationalRequest):
    """
    Request body: { question: str, history: [{role, content}] }
    """
    # Rebuild memory from history
    memory = ConversationBufferWindowMemory(
        memory_key="chat_history",
        return_messages=True,
        k=5  # last 5 turns
    )
    for msg in request.history[-10:]:
        if msg['role'] == 'user':
            memory.chat_memory.add_user_message(msg['content'])
        else:
            memory.chat_memory.add_ai_message(msg['content'])

    chain = ConversationalRetrievalChain.from_llm(
        llm=llm,
        retriever=vectorstore.as_retriever(search_kwargs={"k": 6}),
        memory=memory,
        return_source_documents=True
    )
    result = chain({"question": request.question})
    return {
        "answer": result["answer"],
        "sources": [doc.metadata for doc in result.get("source_documents", [])]
    }
```

**Frontend — send full history with each request:**
```javascript
export async function askWithHistory(question, history) {
  const response = await fetch(`${API_URL}/ask/conversational`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      question,
      history: history.map(m => ({ role: m.role, content: m.content }))
    })
  });
  return response.json();
}
```

---

### 2.2 Advanced Search & Filtering (Frontend + Backend)

**Why:** Legal researchers need to filter by court, case year, or specific sections (IPC, CrPC, Constitution).

**Backend — add filter parameters to `/ask`:**
```python
class QuestionRequest(BaseModel):
    question: str
    filters: dict = {}  # e.g., {"court": "Supreme Court", "year": "2020"}
    k: int = 6

@app.post("/ask")
async def ask(request: QuestionRequest):
    retriever = vectorstore.as_retriever(
        search_kwargs={
            "k": request.k,
            "filter": request.filters if request.filters else None
        }
    )
    docs = retriever.get_relevant_documents(request.question)
    # ... rest of existing logic
```

**Backend — add a metadata endpoint:**
```python
@app.get("/metadata/filters")
async def get_available_filters():
    return {
        "courts": ["Supreme Court", "High Court", "District Court"],
        "years": list(range(1950, 2025)),
        "categories": ["Constitutional", "Criminal", "Civil", "Corporate"]
    }
```

**Frontend — add a filter panel component `src/components/SearchFilters.jsx`:**
```jsx
import { useState } from 'react';

export default function SearchFilters({ onFiltersChange }) {
  const [court, setCourt] = useState('');
  const [category, setCategory] = useState('');

  const handleChange = (field, value) => {
    const newFilters = { court, category, [field]: value };
    const cleaned = Object.fromEntries(
      Object.entries(newFilters).filter(([_, v]) => v !== '')
    );
    onFiltersChange(cleaned);
  };

  return (
    <div className="flex gap-3 flex-wrap mb-4">
      <select
        className="bg-gray-800 text-white text-sm rounded px-3 py-1 border border-gray-600"
        onChange={e => { setCourt(e.target.value); handleChange('court', e.target.value); }}
      >
        <option value="">All Courts</option>
        <option value="Supreme Court">Supreme Court</option>
        <option value="High Court">High Court</option>
      </select>
      <select
        className="bg-gray-800 text-white text-sm rounded px-3 py-1 border border-gray-600"
        onChange={e => { setCategory(e.target.value); handleChange('category', e.target.value); }}
      >
        <option value="">All Categories</option>
        <option value="Constitutional">Constitutional</option>
        <option value="Criminal">Criminal</option>
        <option value="Civil">Civil</option>
        <option value="Corporate">Corporate</option>
      </select>
    </div>
  );
}
```

---

### 2.3 Export Chat as PDF / Text (Frontend)

**Why:** Lawyers and researchers need to export findings into reports.

**Install:**
```bash
npm install jspdf
```

**Create `src/utils/exportChat.js`:**
```javascript
import jsPDF from 'jspdf';

export function exportChatAsText(messages) {
  const lines = messages.map(m =>
    `[${m.role.toUpperCase()}] ${new Date(m.timestamp).toLocaleString()}\n${m.content}\n`
  ).join('\n---\n\n');

  const blob = new Blob([lines], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `legal-ai-chat-${Date.now()}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportChatAsPDF(messages, title = 'Legal AI Research Session') {
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text(title, 20, 20);
  doc.setFontSize(10);

  let y = 35;
  for (const msg of messages) {
    const label = msg.role === 'user' ? 'You' : 'Legal AI';
    const time = new Date(msg.timestamp).toLocaleString();
    doc.setFont(undefined, 'bold');
    doc.text(`${label} — ${time}`, 20, y);
    y += 6;
    doc.setFont(undefined, 'normal');
    const lines = doc.splitTextToSize(msg.content, 170);
    doc.text(lines, 20, y);
    y += lines.length * 5 + 8;
    if (y > 270) { doc.addPage(); y = 20; }
  }
  doc.save(`legal-ai-${Date.now()}.pdf`);
}
```

**Add export buttons to the chat header:**
```jsx
import { exportChatAsText, exportChatAsPDF } from '../utils/exportChat';

<button onClick={() => exportChatAsText(messages)} className="text-sm text-gray-400 hover:text-white px-2 py-1 rounded">
  Export .txt
</button>
<button onClick={() => exportChatAsPDF(messages)} className="text-sm text-gray-400 hover:text-white px-2 py-1 rounded">
  Export PDF
</button>
```

---

### 2.4 Rate Limiting & API Protection (Backend)

**Why:** Without rate limiting, anyone who finds your API can abuse it or drain your OpenRouter credits.

**Install:**
```bash
pip install slowapi
```

**Backend — add to `app.py`:**
```python
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# Apply to your /ask endpoint:
@app.post("/ask")
@limiter.limit("20/minute")  # 20 requests per minute per IP
async def ask(request: Request, body: QuestionRequest):
    # ... existing code
```

---

## 🟢 PRIORITY 3 — Nice to Have, Lower Effort

### 3.1 Expandable Source Citations (Frontend + Backend)

**Why:** The sources panel shows documents but doesn't let users inspect the full retrieved text.

**Backend — make sure `/ask` response includes `page_content` in sources:**
```python
return {
    "answer": answer,
    "sources": [
        {
            "page_content": doc.page_content[:500],  # first 500 chars
            "metadata": doc.metadata
        }
        for doc in docs
    ],
    "llm_available": llm is not None
}
```

**Frontend — expand the sources panel with collapsible excerpts:**
```jsx
const [expandedSource, setExpandedSource] = useState(null);

{sources.map((source, i) => (
  <div
    key={i}
    className="border border-gray-700 rounded p-3 cursor-pointer hover:border-blue-500 transition mb-2"
    onClick={() => setExpandedSource(expandedSource === i ? null : i)}
  >
    <div className="flex justify-between items-center">
      <span className="text-sm font-medium text-blue-300">
        {source.metadata?.source || `Source ${i + 1}`}
      </span>
      <span className="text-xs text-gray-500">
        {expandedSource === i ? '▲ Hide' : '▼ Show excerpt'}
      </span>
    </div>
    {expandedSource === i && (
      <p className="text-xs text-gray-400 mt-2 leading-relaxed whitespace-pre-wrap">
        {source.page_content}
      </p>
    )}
  </div>
))}
```

---

### 3.2 Suggested Follow-Up Questions (Backend + Frontend)

**Why:** Users often don't know what to ask next. Showing 3 follow-up suggestions reduces friction.

**Backend — add to response generation in `app.py`:**
```python
FOLLOWUP_PROMPT = """Based on this legal question and answer, suggest exactly 3 short follow-up questions
the user might want to ask next. Return ONLY a JSON array of strings, nothing else.
Question: {question}
Answer summary: {answer_summary}"""

async def generate_followups(question: str, answer: str) -> list:
    try:
        prompt = FOLLOWUP_PROMPT.format(question=question, answer_summary=answer[:300])
        result = await llm.ainvoke(prompt)
        import json, re
        match = re.search(r'\[.*?\]', result.content, re.DOTALL)
        if match:
            return json.loads(match.group())
    except:
        pass
    return []

# In /ask endpoint, add to response:
followups = await generate_followups(request.question, answer)
return { "answer": answer, "sources": sources, "followups": followups }
```

**Frontend — show chips below each AI response:**
```jsx
{message.followups && message.followups.length > 0 && (
  <div className="mt-3 flex flex-wrap gap-2">
    <span className="text-xs text-gray-500">Ask next:</span>
    {message.followups.map((q, i) => (
      <button
        key={i}
        onClick={() => handleSendMessage(q)}
        className="text-xs bg-gray-700 hover:bg-gray-600 text-blue-300 px-3 py-1 rounded-full border border-gray-600 transition"
      >
        {q}
      </button>
    ))}
  </div>
)}
```

---

### 3.3 User Document Upload (Backend + Frontend)

**Why:** Let users upload their own legal PDFs and query them alongside the corpus.

**Install:**
```bash
pip install pypdf
```

**Backend — `app.py`:**
```python
from fastapi import UploadFile, File
from langchain_community.document_loaders import PyPDFLoader
import tempfile, os

upload_stores = {}  # session-based user vectorstores

@app.post("/upload")
async def upload_document(file: UploadFile = File(...)):
    if not file.filename.endswith('.pdf'):
        raise HTTPException(400, "Only PDF files are supported")

    with tempfile.NamedTemporaryFile(delete=False, suffix='.pdf') as tmp:
        content = await file.read()
        tmp.write(content)
        tmp_path = tmp.name

    try:
        loader = PyPDFLoader(tmp_path)
        docs = loader.load_and_split()
        from langchain_community.vectorstores import FAISS
        user_store = FAISS.from_documents(docs, embeddings)
        upload_stores[file.filename] = user_store
        return {"status": "uploaded", "pages": len(docs), "filename": file.filename}
    finally:
        os.unlink(tmp_path)
```

**Frontend — add upload button near the chat input:**
```jsx
<label className="cursor-pointer text-gray-400 hover:text-white transition" title="Upload PDF">
  <input
    type="file"
    accept=".pdf"
    className="hidden"
    onChange={async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch(`${API_URL}/upload`, { method: 'POST', body: formData });
      const data = await res.json();
      // Show success toast: `Uploaded ${file.name} (${data.pages} pages)`
    }}
  />
  📎
</label>
```

---

### 3.4 Dark/Light Theme Toggle (Frontend)

**Create `src/context/ThemeContext.js`:**
```javascript
import { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(
    () => localStorage.getItem('theme') || 'dark'
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, toggle: () => setTheme(t => t === 'dark' ? 'light' : 'dark') }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
```

Wrap app in `<ThemeProvider>` in `index.js`. Add toggle button in navbar:
```jsx
import { useTheme } from '../context/ThemeContext';
const { theme, toggle } = useTheme();
<button onClick={toggle} className="text-lg">{theme === 'dark' ? '☀️' : '🌙'}</button>
```

---

### 3.5 System Status Page (Frontend)

**Create `src/pages/StatusPage.jsx`:**
```jsx
import { useEffect, useState } from 'react';

export default function StatusPage() {
  const [status, setStatus] = useState(null);

  useEffect(() => {
    fetch(`${process.env.REACT_APP_API_URL}/health`)
      .then(r => r.json())
      .then(setStatus)
      .catch(() => setStatus({ error: true }));
  }, []);

  if (!status) return <div className="p-6 text-gray-400">Checking system status…</div>;

  const checks = [
    { label: 'API Server', ok: !status.error },
    { label: 'LLM Available', ok: status.llm_available },
    { label: 'Vectorstore Loaded', ok: status.vectorstore_loaded },
    { label: 'API Key Configured', ok: status.api_key_configured },
  ];

  return (
    <div className="p-6 max-w-md mx-auto">
      <h2 className="text-xl font-bold mb-4 text-white">System Status</h2>
      {checks.map(c => (
        <div key={c.label} className="flex justify-between py-2 border-b border-gray-700">
          <span className="text-gray-300">{c.label}</span>
          <span className={c.ok ? 'text-green-400' : 'text-red-400'}>
            {c.ok ? '✅ Online' : '❌ Offline'}
          </span>
        </div>
      ))}
    </div>
  );
}
```

Add route in `App.js`: `<Route path="/status" element={<StatusPage />} />`

---

## 📋 Recommended Implementation Order

Execute changes in this exact order to avoid breaking the working system:

```
Step  1  [BACKEND]   Add /ask/stream streaming endpoint           → app.py
Step  2  [FRONTEND]  Implement streaming UI with token accumulation → Chat component
Step  3  [FRONTEND]  Add useChatHistory hook + localStorage         → src/hooks/useChatHistory.js
Step  4  [FRONTEND]  Better loading states + ThinkingIndicator      → Chat component
Step  5  [BACKEND]   Add page_content to /ask sources response      → app.py
Step  6  [FRONTEND]  Expandable sources panel with excerpts         → Sources component
Step  7  [BACKEND]   Add rate limiting with slowapi                 → app.py
Step  8  [BACKEND]   Add /ask/conversational endpoint               → app.py
Step  9  [FRONTEND]  Send history array with each API request       → src/services/api.js
Step 10  [FRONTEND]  Export PDF/Text buttons in chat header         → Chat header component
Step 11  [BACKEND]   Add generate_followups() to /ask              → app.py
Step 12  [FRONTEND]  Follow-up question chips under AI messages     → ChatMessage component
Step 13  [FRONTEND]  SearchFilters component                        → src/components/SearchFilters.jsx
Step 14  [BACKEND]   Add filter params to /ask endpoint             → app.py
Step 15  [FRONTEND]  ThemeContext + theme toggle button             → src/context/ThemeContext.js
Step 16  [BACKEND]   PDF upload endpoint                            → app.py
Step 17  [FRONTEND]  PDF upload UI button near chat input           → Chat input area
Step 18  [FRONTEND]  StatusPage + /status route                     → src/pages/StatusPage.jsx
```

---

## ⚠️ Critical Rules for Agent — DO NOT VIOLATE

1. **Never modify `Legal_Corpus.txt`** — it is the raw data source and must not be touched.
2. **Never rebuild the FAISS index** (`faiss_index_supreme_court/`) unless explicitly instructed.
3. **Preserve the existing Firebase auth flow** — do not break Google sign-in, email/password login, or demo mode.
4. **Keep existing CORS settings** in `app.py` — `allow_origins=["*"]` is intentional for local dev.
5. **All new API endpoints are additive** — the existing `/ask` endpoint must remain unchanged and functional.
6. **TailwindCSS only** for styling — do not install Chakra UI, MUI, Ant Design, or other CSS frameworks.
7. **No hardcoded API keys** — new keys and config go in `.env` files only.
8. **React component files** go in `legal_ai_frontend/src/components/` (reusable) or `legal_ai_frontend/src/pages/` (routes).
9. **Python dependency changes** — document all new `pip install` commands clearly.
10. **Test after each step** — run the backend health check (`http://localhost:8000/health`) and verify the frontend loads after each change before proceeding to the next step.

---

*Generated by Claude Sonnet 4.6 | Legal AI Blueprint v1.0 | March 17, 2026*

import sys, io
# Force UTF-8 stdout/stderr so emoji in print() don't crash on Windows cp1252
if sys.stdout.encoding and sys.stdout.encoding.lower() != 'utf-8':
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
if sys.stderr.encoding and sys.stderr.encoding.lower() != 'utf-8':
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')

from fastapi import FastAPI, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
from langchain_openai import ChatOpenAI
from langchain_anthropic import ChatAnthropic
from langchain_google_genai import ChatGoogleGenerativeAI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
import os
import json
import asyncio
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

embeddings = HuggingFaceEmbeddings(
    model_name="sentence-transformers/all-MiniLM-L6-v2"
)

try:
    vectorstore = FAISS.load_local(
        "faiss_index_supreme_court",
        embeddings,
        allow_dangerous_deserialization=True
    )
    print("✅ FAISS vectorstore loaded successfully")
except Exception as e:
    print(f"❌ Error loading FAISS vectorstore: {e}")
    vectorstore = None

# Initialize LLM with multiple providers and fallback
def get_llm():
    """Try multiple LLM providers in order of preference"""
    
    # List of LLM configurations to try (corrected models and endpoints)
    llm_configs = [
        {
            "name": "OpenRouter - Llama 3.1 8B",
            "provider": "openrouter",
            "model": "meta-llama/llama-3.1-8b-instruct",
            "api_key_env": "OPENROUTER_API_KEY",
            "base_url": "https://openrouter.ai/api/v1"
        },
        {
            "name": "OpenRouter - Mistral 7B",
            "provider": "openrouter",
            "model": "mistralai/mistral-7b-instruct",
            "api_key_env": "OPENROUTER_API_KEY",
            "base_url": "https://openrouter.ai/api/v1"
        },
        {
            "name": "OpenRouter - DeepSeek Chat",
            "provider": "openrouter",
            "model": "deepseek/deepseek-chat",
            "api_key_env": "OPENROUTER_API_KEY",
            "base_url": "https://openrouter.ai/api/v1"
        },
        {
            "name": "OpenRouter - Claude 3 Haiku",
            "provider": "openrouter",
            "model": "anthropic/claude-3-haiku",
            "api_key_env": "OPENROUTER_API_KEY",
            "base_url": "https://openrouter.ai/api/v1"
        },
        {
            "name": "OpenAI GPT-3.5 Turbo",
            "provider": "openai",
            "model": "gpt-3.5-turbo",
            "api_key_env": "OPENAI_API_KEY",
            "base_url": None
        },
        {
            "name": "OpenAI GPT-4",
            "provider": "openai", 
            "model": "gpt-4",
            "api_key_env": "OPENAI_API_KEY",
            "base_url": None
        }
    ]
    
    for config in llm_configs:
        try:
            api_key = os.getenv(config["api_key_env"])
            if not api_key:
                print(f"⚠️ No API key found for {config['name']} (env: {config['api_key_env']})")
                continue
                
            print(f"🧪 Testing {config['name']}...")
            
            # Create LLM instance with proper configuration
            llm_params = {
                "model": config["model"],
                "api_key": api_key,
                "temperature": 0.1,
                "max_tokens": 1500,
                "timeout": 60  # Increased timeout for stability
            }
            
            # Add base_url for OpenRouter
            if config["base_url"]:
                llm_params["base_url"] = config["base_url"]
            
            llm = ChatOpenAI(**llm_params)
            
            # Test the connection with a simple prompt
            test_response = llm.invoke("Test")
            print(f"✅ {config['name']} working! Response: {test_response.content[:50]}...")
            return llm, config["name"]
            
        except Exception as e:
            error_msg = str(e)
            print(f"❌ {config['name']} failed: {error_msg[:150]}...")
            
            # Log specific error types for debugging
            if "429" in error_msg:
                print(f"   → Rate limit reached for {config['name']}")
            elif "404" in error_msg:
                print(f"   → Model not found: {config['model']}")
            elif "401" in error_msg:
                print(f"   → Authentication failed for {config['name']}")
            
            continue
    
    print("❌ All LLM providers failed - falling back to document-only mode")
    return None, None

llm, llm_name = get_llm()

if llm:
    print(f"🎉 Successfully initialized: {llm_name}")
else:
    print("⚠️ No LLM available - will use document-only mode")

app = FastAPI()

# Initialize rate limiter
limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class QueryRequest(BaseModel):
    question: str

def rag_answer(question: str, k: int = 6) -> tuple:
    """Generate answer using proper RAG with LLM and retrieved documents"""
    
    try:
        # Get relevant documents from FAISS
        if not vectorstore:
            return "Legal document database is not available. Please ensure the FAISS index is properly loaded.", ["Database Error"]
        
        docs = vectorstore.similarity_search(question, k=k)
        retrieved_docs = [doc.page_content for doc in docs]
        
        if not retrieved_docs:
            return "No relevant documents found in the legal database for your question. Please try rephrasing your query.", ["No documents retrieved"]
        
        # Combine retrieved documents as context
        context = "\n\n".join(retrieved_docs)
        
        if llm:
            # Use LLM to generate response based on retrieved context
            prompt = f"""You are a legal research assistant. Answer the user's question based ONLY on the provided legal documents.

RESPONSE FORMAT RULES:
1. Start with either "Yes, I can answer this:" OR "Not provided in context"
2. If you can answer: Give a direct, concise answer with specific details from the context
3. If you cannot answer: Simply say "Not provided in context" - do NOT elaborate or speculate
4. Be direct and to the point - no verbose explanations about what's missing
5. Use bullet points for multiple facts, but keep it concise
6. Cite specific sections/cases only if they're clearly mentioned in the context

LEGAL CONTEXT:
{context[:2500]}

USER QUESTION: {question}

ANSWER:"""

            try:
                response = llm.invoke(prompt)
                answer = response.content
                
                # Generate source references with better formatting
                sources = []
                for i, doc in enumerate(retrieved_docs[:4]):
                    # Extract key information from document
                    preview = doc[:200].replace('\n', ' ').strip()
                    if len(preview) > 150:
                        preview = preview[:150] + "..."
                    sources.append({
                        "page_content": doc[:500],  # first 500 chars for expansion
                        "metadata": {"source": f"Legal Document {i+1}", "preview": preview},
                        "title": f"Legal Document {i+1}",
                        "content": preview
                    })
                
                return answer, sources
                
            except Exception as e:
                print(f"LLM error: {e}")
                # Fallback to structured document analysis
                return create_structured_response(question, retrieved_docs)
        
        else:
            # No LLM available, create structured response
            return create_structured_response(question, retrieved_docs)
        
    except Exception as e:
        print(f"Error in rag_answer: {e}")
        return f"An error occurred while searching the legal database: {str(e)}", ["Error"]

def create_structured_response(question: str, retrieved_docs: list) -> tuple:
    """Create a direct response from retrieved documents without LLM"""
    
    combined_content = "\n\n".join(retrieved_docs)
    
    # Check if the question can be answered from the content
    question_lower = question.lower()
    
    # Look for specific terms in the content
    found_relevant = False
    key_info = []
    
    # Extract sentences that contain relevant information
    for doc in retrieved_docs:
        sentences = doc.split('.')
        for sentence in sentences:
            sentence = sentence.strip()
            if len(sentence) > 20:  # Ignore very short fragments
                # Check if sentence contains relevant keywords from question
                words_in_question = [w for w in question_lower.split() if len(w) > 3]
                if any(word in sentence.lower() for word in words_in_question):
                    key_info.append(sentence)
                    found_relevant = True
    
    if found_relevant and key_info:
        # Create direct answer
        response = "Yes, I can answer this:\n\n"
        
        # Add the most relevant information
        unique_info = list(dict.fromkeys(key_info))  # Remove duplicates
        for info in unique_info[:3]:  # Limit to top 3 pieces of info
            response += f"• {info.strip()}\n"
        
    else:
        response = "Not provided in context"
    
    # Generate source references
    sources = []
    for i, doc in enumerate(retrieved_docs[:3]):
        preview = doc[:100].replace('\n', ' ').strip()
        sources.append({
            "page_content": doc[:500],  # first 500 chars for expansion
            "metadata": {"source": f"Document {i+1}", "preview": preview},
            "title": f"Document {i+1}",
            "content": preview + "..."
        })
    
    return response, sources

@app.get("/")
def root():
    return {
        "message": "Legal AI Backend with RAG", 
        "status": "operational",
        "vectorstore_loaded": vectorstore is not None,
        "llm_available": llm is not None,
        "mode": "llm_rag" if llm else "document_only"
    }

@app.get("/health")
def health_check():
    return {
        "status": "healthy", 
        "message": "Backend is running successfully",
        "vectorstore_loaded": vectorstore is not None,
        "llm_available": llm is not None,
        "api_key_configured": os.getenv("OPENROUTER_API_KEY") is not None
    }

@app.post("/ask/stream")
@limiter.limit("20/minute")  # 20 requests per minute per IP
async def ask_stream(request: Request, body: QueryRequest):
    """Streaming version of the /ask endpoint."""
    async def token_generator():
        try:
            # Retrieve documents first (same as existing logic)
            if not vectorstore:
                yield f"data: {json.dumps({'error': 'Legal document database is not available'})}\n\n"
                yield "data: [DONE]\n\n"
                return
            
            docs = vectorstore.similarity_search(request.question, k=6)
            retrieved_docs = [doc.page_content for doc in docs]
            
            if not retrieved_docs:
                yield f"data: {json.dumps({'error': 'No relevant documents found'})}\n\n"
                yield "data: [DONE]\n\n"
                return
            
            # Build prompt (same as existing)
            context = "\n\n".join(retrieved_docs)
            prompt = f"""You are a legal research assistant. Answer the user's question based ONLY on the provided legal documents.

RESPONSE FORMAT RULES:
1. Start with either "Yes, I can answer this:" OR "Not provided in context"
2. If you can answer: Give a direct, concise answer with specific details from the context
3. If you cannot answer: Simply say "Not provided in context" - do NOT elaborate or speculate
4. Be direct and to the point - no verbose explanations about what's missing
5. Use bullet points for multiple facts, but keep it concise
6. Cite specific sections/cases only if they're clearly mentioned in the context

LEGAL CONTEXT:
{context[:2500]}

USER QUESTION: {body.question}

ANSWER:"""

            if llm:
                # Stream from LLM
                try:
                    async for chunk in llm.astream(prompt):
                        if hasattr(chunk, 'content') and chunk.content:
                            yield f"data: {json.dumps({'content': chunk.content})}\n\n"
                        elif isinstance(chunk, str):
                            yield f"data: {json.dumps({'content': chunk})}\n\n"
                    
                    # Send sources after streaming is complete
                    sources = []
                    for i, doc in enumerate(retrieved_docs[:4]):
                        preview = doc[:200].replace('\n', ' ').strip()
                        if len(preview) > 150:
                            preview = preview[:150] + "..."
                        sources.append({
                            "page_content": doc[:500],
                            "metadata": {"source": f"Legal Document {i+1}", "preview": preview},
                            "title": f"Legal Document {i+1}",
                            "content": preview
                        })
                    
                    yield f"data: {json.dumps({'sources': sources})}\n\n"
                    
                except Exception as e:
                    print(f"Streaming error: {e}")
                    # Fallback to non-streaming response
                    answer, sources = rag_answer(body.question)
                    yield f"data: {json.dumps({'content': answer, 'sources': sources})}\n\n"
            else:
                # No LLM available, return structured response
                answer, sources = create_structured_response(body.question, retrieved_docs)
                yield f"data: {json.dumps({'content': answer, 'sources': sources})}\n\n"
            
            yield "data: [DONE]\n\n"
            
        except Exception as e:
            print(f"Stream error: {e}")
            yield f"data: {json.dumps({'error': str(e)})}\n\n"
            yield "data: [DONE]\n\n"

    return StreamingResponse(
        token_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )

@app.post("/ask")
@limiter.limit("30/minute")  # 30 requests per minute per IP
def ask_question(request: Request, body: QueryRequest):
    try:
        answer, sources = rag_answer(body.question)
        
        return {
            "question": body.question,
            "answer": answer,
            "sources": sources,
            "backend_mode": "llm_rag" if llm else "document_retrieval",
            "success": True,
            "timestamp": "2026-03-13"
        }
        
    except Exception as e:
        print(f"Error in ask_question: {e}")
        
        return {
            "question": body.question,
            "answer": f"I apologize, but I encountered an error processing your legal question: {str(e)}. Please try rephrasing your question or contact support if the issue persists.",
            "sources": ["System Error"],
            "backend_mode": "error",
            "success": False,
            "error": str(e),
            "timestamp": "2026-03-13"
        }
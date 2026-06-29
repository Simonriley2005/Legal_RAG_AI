import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useChat } from '../context/ChatContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { askQuestion, askQuestionStream } from '../services/api';
import { useChatHistory } from '../hooks/useChatHistory';
import { exportChatAsText, exportChatAsPDF } from '../utils/exportChat';
import Sidebar from '../components/Sidebar';
import ChatMessage from '../components/ChatMessage';
import ChatInput from '../components/ChatInput';
import RetrievalLoader from '../components/RetrievalLoader';
import SourcePanel from '../components/SourcePanel';
import TypingIndicator from '../components/TypingIndicator';
import ThinkingIndicator from '../components/ThinkingIndicator';
import SearchFilters from '../components/SearchFilters';

const MenuIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
  </svg>
);

const SourcesIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-4 h-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
  </svg>
);

const exampleQuestions = [
  'What are the key elements of a valid contract under Indian law?',
  'Explain the doctrine of precedent in the Indian judicial system',
  'What constitutes a cognizable offence under IPC?',
  'How does the Right to Information Act work?',
];

const ChatPage = () => {
  const [sidebarOpen, setSidebarOpen]         = useState(true);
  const [sourcePanelOpen, setSourcePanelOpen] = useState(false);
  const [loading, setLoading]                 = useState(false);
  const [isThinking, setIsThinking]           = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const [retrievalStage, setRetrievalStage]   = useState(1);
  const [currentSources, setCurrentSources]   = useState([]);
  const [backendStatus, setBackendStatus]     = useState('checking');
  const [error, setError]                     = useState(null);
  const [searchFilters, setSearchFilters]     = useState({});
  const [filtersVisible, setFiltersVisible]   = useState(false);
  const messagesEndRef = useRef(null);

  const { currentUser }  = useAuth();
  const { theme, toggle: toggleTheme } = useTheme();
  const { currentChatId, createNewChat, addMessage, getCurrentChat } = useChat();
  const { messages, addMessage: addHistoryMessage, clearHistory } = useChatHistory(currentUser?.uid);

  useEffect(() => { if (!currentChatId) createNewChat(); }, [currentChatId, createNewChat]);

  useEffect(() => {
    const check = async () => {
      try {
        const r = await fetch('http://localhost:8000/ask', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question: 'test connection' }),
        });
        setBackendStatus(r.ok ? 'connected' : 'disconnected');
      } catch {
        setBackendStatus('disconnected');
      }
    };
    check();
  }, []);

  const simulateRetrievalStages = () => {
    setRetrievalStage(1);
    setTimeout(() => setRetrievalStage(2), 500);
    setTimeout(() => setRetrievalStage(3), 1000);
    setTimeout(() => setRetrievalStage(4), 1500);
  };

  const handleSendMessage = async (content) => {
    const userMessage = { id: Date.now().toString(), content, isUser: true, timestamp: new Date().toISOString() };
    if (currentChatId) addMessage(currentChatId, userMessage);
    addHistoryMessage(userMessage);
    setLoading(true);
    setIsThinking(true);
    setStreamingContent('');
    setError(null);
    simulateRetrievalStages();

    try {
      await askQuestionStream(
        content,
        (token) => { setIsThinking(false); setStreamingContent(prev => prev + token); },
        () => {
          const srcs = window.streamingSources || [];
          if (srcs.length > 0) {
            setCurrentSources(srcs.map((s, i) => ({
              title: s.title || `Legal Document ${i + 1}`,
              content: s.page_content || s.content || 'No content',
              citation: s.metadata?.source || `Source ${i + 1}`,
              relevance: 0.85 - i * 0.1,
              summary: s.metadata?.preview || s.content || 'No summary available',
            })));
            setSourcePanelOpen(true);
            window.streamingSources = null;
          }
          const aiMsg = {
            id: (Date.now() + 1).toString(),
            content: streamingContent,
            isUser: false,
            timestamp: new Date().toISOString(),
            sources: srcs.map(s => typeof s === 'string' ? s : (s.title || s.metadata?.source || 'Source')),
          };
          if (currentChatId) addMessage(currentChatId, aiMsg);
          addHistoryMessage(aiMsg);
          setStreamingContent('');
          setLoading(false);
          setIsThinking(false);
        },
        async (streamError) => {
          setIsThinking(false);
          setStreamingContent('');
          try {
            const response = await askQuestion(content);
            const aiMsg = { id: (Date.now() + 1).toString(), content: response.answer, isUser: false, timestamp: new Date().toISOString(), sources: response.sources || [] };
            if (response.sources?.length > 0) {
              setCurrentSources(response.sources.map((s, i) => ({
                title: s.title || `Legal Document ${i + 1}`,
                content: s.page_content || s.content || 'No content',
                citation: s.metadata?.source || `Source ${i + 1}`,
                relevance: 0.85 - i * 0.1,
                summary: s.metadata?.preview || s.content || 'No summary available',
              })));
              setSourcePanelOpen(true);
            }
            if (currentChatId) addMessage(currentChatId, aiMsg);
            addHistoryMessage(aiMsg);
          } catch (fallbackError) {
            const errMsg = {
              id: (Date.now() + 1).toString(),
              content: `**Connection Error**\n\n${fallbackError.message}\n\nMake sure the backend is running:\n\`\`\`\npython -m uvicorn app:app --reload\n\`\`\``,
              isUser: false,
              timestamp: new Date().toISOString(),
              sources: [],
            };
            if (currentChatId) addMessage(currentChatId, errMsg);
            addHistoryMessage(errMsg);
            setError(fallbackError.message);
          } finally {
            setLoading(false);
            setIsThinking(false);
          }
        }
      );
    } catch (err) {
      setError(err.message);
      setLoading(false);
      setIsThinking(false);
    }
  };

  const currentChat    = getCurrentChat();
  const displayMessages = messages.length > 0 ? messages : (currentChat?.messages || []);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [displayMessages.length, streamingContent]);

  return (
    <div className="h-screen bg-legal-surface text-legal-text flex overflow-hidden">
      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

      <div className={`flex-1 flex flex-col transition-all duration-300 min-w-0 ${sidebarOpen ? 'lg:ml-64' : ''} ${sourcePanelOpen ? 'lg:mr-80' : ''}`}>
        {/* ── Header ── */}
        <header className="flex-shrink-0 h-14 border-b border-legal-border bg-legal-bg flex items-center px-4 gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-lg hover:bg-legal-elevated text-legal-muted hover:text-legal-text transition-all"
          >
            <MenuIcon />
          </button>

          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-legal-gold flex items-center justify-center flex-shrink-0">
              <svg viewBox="0 0 24 24" fill="none" stroke="#0C1018" strokeWidth="1.5" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18M3 7l4 8H3m14-8l4 8h-4M7 7h10M5 21h14" />
              </svg>
            </div>
            <span className="font-semibold text-sm text-legal-text">Legal AI</span>
          </div>

          {/* Status */}
          <div className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
            backendStatus === 'connected'    ? 'bg-legal-success/10 text-legal-success border border-legal-success/20' :
            backendStatus === 'disconnected' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                                              'bg-legal-muted/10 text-legal-dim border border-legal-border'
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${
              backendStatus === 'connected' ? 'bg-legal-success animate-pulse' :
              backendStatus === 'disconnected' ? 'bg-amber-400' : 'bg-legal-dim'
            }`} />
            {backendStatus === 'connected' ? 'Connected' : backendStatus === 'disconnected' ? 'Mock Mode' : 'Checking…'}
          </div>

          <div className="flex-1" />

          {/* Controls */}
          <div className="flex items-center gap-1">
            <button
              onClick={toggleTheme}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              className="p-2 rounded-lg hover:bg-legal-elevated text-legal-muted hover:text-legal-text transition-all text-base"
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>

            {displayMessages.length > 0 && (
              <>
                <button onClick={() => exportChatAsText(displayMessages)} className="hidden sm:block px-2.5 py-1.5 text-xs text-legal-muted hover:text-legal-text hover:bg-legal-elevated rounded-lg transition-all">
                  .txt
                </button>
                <button onClick={() => exportChatAsPDF(displayMessages)} className="hidden sm:block px-2.5 py-1.5 text-xs text-legal-muted hover:text-legal-text hover:bg-legal-elevated rounded-lg transition-all">
                  PDF
                </button>
                <button onClick={clearHistory} className="hidden sm:block px-2.5 py-1.5 text-xs text-legal-muted hover:text-legal-text hover:bg-legal-elevated rounded-lg transition-all">
                  Clear
                </button>
              </>
            )}

            <button
              onClick={() => setSourcePanelOpen(!sourcePanelOpen)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-all ${
                sourcePanelOpen ? 'bg-legal-gold/20 text-legal-gold border border-legal-gold/30' : 'bg-legal-elevated hover:bg-legal-highlight text-legal-muted hover:text-legal-text border border-legal-border'
              }`}
            >
              <SourcesIcon />
              <span className="hidden sm:inline text-xs font-medium">Sources</span>
              {currentSources.length > 0 && (
                <span className="w-5 h-5 rounded-full bg-legal-gold text-legal-bg text-xs font-bold flex items-center justify-center">
                  {currentSources.length}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* ── Messages Area ── */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto px-4 py-6">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 px-4 py-3 bg-legal-error/10 border border-legal-error/20 rounded-xl flex items-center justify-between text-sm"
              >
                <span className="text-legal-error">{error}</span>
                <button onClick={() => setError(null)} className="text-legal-error/60 hover:text-legal-error ml-3 transition-colors">✕</button>
              </motion.div>
            )}

            {displayMessages.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center py-24 text-center"
              >
                <div className="w-16 h-16 rounded-2xl bg-legal-card border border-legal-border flex items-center justify-center mb-6">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" className="w-8 h-8 text-legal-gold">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18M3 7l4 8H3m14-8l4 8h-4M7 7h10M5 21h14" />
                  </svg>
                </div>
                <h2 className="text-xl font-semibold text-legal-text mb-2">What can I help you with?</h2>
                <p className="text-legal-muted text-sm mb-8 max-w-sm">Ask any question about Indian law — I'll search through thousands of legal documents to find the answer.</p>

                <div className="grid sm:grid-cols-2 gap-3 w-full max-w-xl">
                  {exampleQuestions.map((q, i) => (
                    <motion.button
                      key={i}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.08 }}
                      whileHover={{ borderColor: '#C9A84C', scale: 1.01 }}
                      onClick={() => handleSendMessage(q)}
                      className="p-4 bg-legal-card border border-legal-border rounded-xl text-left text-sm text-legal-muted hover:text-legal-text transition-all duration-200"
                    >
                      {q}
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            ) : (
              <>
                {displayMessages.map(msg => (
                  <ChatMessage key={msg.id} message={msg} isUser={msg.isUser} />
                ))}

                {streamingContent && (
                  <div className="mb-5 flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl bg-legal-card border border-legal-border flex items-center justify-center flex-shrink-0 mt-0.5">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-4 h-4 text-legal-gold">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18M3 7l4 8H3m14-8l4 8h-4M7 7h10M5 21h14" />
                      </svg>
                    </div>
                    <div className="flex-1 bg-legal-card border border-legal-border rounded-2xl rounded-tl-sm px-5 py-4">
                      <div className="prose max-w-none text-legal-text whitespace-pre-wrap text-sm leading-relaxed">
                        {streamingContent}
                        <span className="inline-block w-0.5 h-4 bg-legal-gold animate-pulse ml-0.5 align-middle" />
                      </div>
                    </div>
                  </div>
                )}

                {isThinking && <ThinkingIndicator />}
                {loading && !isThinking && (
                  <>
                    <RetrievalLoader stage={retrievalStage} />
                    <TypingIndicator />
                  </>
                )}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>
        </div>

        {/* ── Input Area ── */}
        <div className="flex-shrink-0 border-t border-legal-border bg-legal-bg">
          <div className="max-w-3xl mx-auto px-4 pt-3 pb-4">
            <SearchFilters
              onFiltersChange={setSearchFilters}
              isVisible={filtersVisible}
              onToggle={() => setFiltersVisible(!filtersVisible)}
            />
            <ChatInput onSend={handleSendMessage} disabled={loading} />
          </div>
        </div>
      </div>

      <SourcePanel sources={currentSources} isOpen={sourcePanelOpen} setIsOpen={setSourcePanelOpen} />
    </div>
  );
};

export default ChatPage;

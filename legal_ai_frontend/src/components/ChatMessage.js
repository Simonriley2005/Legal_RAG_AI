import React, { useState } from 'react';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

const CopyIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-3.5 h-3.5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 01-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 011.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 00-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 01-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 00-3.375-3.375h-1.5a1.125 1.125 0 01-1.125-1.125v-1.5a3.375 3.375 0 00-3.375-3.375H9.75" />
  </svg>
);

const AIAvatar = () => (
  <div className="w-8 h-8 rounded-xl bg-legal-card border border-legal-border flex items-center justify-center flex-shrink-0">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-4 h-4 text-legal-gold">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18M3 7l4 8H3m14-8l4 8h-4M7 7h10M5 21h14" />
    </svg>
  </div>
);

const ChatMessage = ({ message, isUser }) => {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isUser) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="mb-5 flex justify-end"
      >
        <div className="max-w-[78%]">
          <div className="bg-legal-gold/15 border border-legal-gold/25 text-legal-text rounded-2xl rounded-tr-sm px-5 py-3.5 text-sm leading-relaxed whitespace-pre-wrap">
            {message.content}
          </div>
          <div className="text-right mt-1.5">
            <span className="text-xs text-legal-dim">{new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="mb-5 flex items-start gap-3"
    >
      <AIAvatar />

      <div className="flex-1 min-w-0">
        <div className="bg-legal-card border border-legal-border rounded-2xl rounded-tl-sm px-5 py-4">
          <div className="prose max-w-none">
            <ReactMarkdown
              components={{
                code({ node, inline, className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || '');
                  return !inline && match ? (
                    <div className="relative mt-3 mb-3 rounded-xl overflow-hidden border border-legal-border">
                      <div className="flex items-center justify-between px-4 py-2 bg-legal-bg border-b border-legal-border">
                        <span className="text-xs text-legal-muted font-mono">{match[1]}</span>
                        <button
                          onClick={() => copyToClipboard(String(children))}
                          className="flex items-center gap-1.5 text-xs text-legal-muted hover:text-legal-text transition-colors px-2 py-1 rounded-md hover:bg-legal-elevated"
                        >
                          <CopyIcon />
                          {copied ? 'Copied!' : 'Copy'}
                        </button>
                      </div>
                      <SyntaxHighlighter
                        style={vscDarkPlus}
                        language={match[1]}
                        PreTag="div"
                        customStyle={{ margin: 0, background: '#0C1018', fontSize: '0.8125rem' }}
                        {...props}
                      >
                        {String(children).replace(/\n$/, '')}
                      </SyntaxHighlighter>
                    </div>
                  ) : (
                    <code className="bg-legal-elevated px-1.5 py-0.5 rounded text-sm text-legal-gold font-mono" {...props}>
                      {children}
                    </code>
                  );
                }
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>
        </div>

        {/* Sources */}
        {message.sources && message.sources.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mt-2 flex flex-wrap gap-2"
          >
            {message.sources.slice(0, 4).map((source, idx) => (
              <div key={idx} className="flex items-center gap-1.5 px-2.5 py-1 bg-legal-elevated border border-legal-border rounded-lg text-xs text-legal-muted">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-3 h-3 text-legal-gold flex-shrink-0">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                </svg>
                <span className="truncate max-w-[140px]">{typeof source === 'string' ? source : (source.title || source.metadata?.source || `Source ${idx + 1}`)}</span>
              </div>
            ))}
          </motion.div>
        )}

        <div className="mt-1.5">
          <span className="text-xs text-legal-dim">{new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      </div>
    </motion.div>
  );
};

export default ChatMessage;

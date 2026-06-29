import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';

const SendIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
    <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
  </svg>
);

const ChatInput = ({ onSend, disabled }) => {
  const [input, setInput] = useState('');
  const textareaRef = useRef(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 192) + 'px';
    }
  }, [input]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim() && !disabled) {
      onSend(input.trim());
      setInput('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const canSend = input.trim() && !disabled;

  return (
    <form onSubmit={handleSubmit}>
      <div className={`flex items-end gap-2 bg-legal-card border rounded-2xl px-4 py-3 transition-all duration-200 ${
        canSend ? 'border-legal-gold/40 shadow-lg shadow-legal-gold/5' : 'border-legal-border'
      }`}>
        <textarea
          ref={textareaRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder="Ask a legal question…"
          rows={1}
          className="flex-1 bg-transparent text-legal-text placeholder-legal-dim text-sm resize-none focus:outline-none disabled:opacity-40 disabled:cursor-not-allowed leading-relaxed"
          style={{ maxHeight: '192px' }}
        />
        <motion.button
          whileHover={{ scale: canSend ? 1.05 : 1 }}
          whileTap={{ scale: canSend ? 0.95 : 1 }}
          type="submit"
          disabled={!canSend}
          className={`flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
            canSend
              ? 'bg-legal-gold hover:bg-legal-gold-light text-legal-bg shadow-md shadow-legal-gold/20'
              : 'bg-legal-elevated text-legal-dim cursor-not-allowed'
          }`}
        >
          {disabled ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-4 h-4 animate-spin">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
            </svg>
          ) : (
            <SendIcon />
          )}
        </motion.button>
      </div>
      <p className="text-xs text-legal-dim mt-2 text-center">
        Enter to send · Shift + Enter for new line
      </p>
    </form>
  );
};

export default ChatInput;

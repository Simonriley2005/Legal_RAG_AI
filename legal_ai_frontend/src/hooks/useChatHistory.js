import { useState, useEffect } from 'react';

export function useChatHistory(userId) {
  const storageKey = `chat_history_${userId || 'demo'}`;

  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : [];
    } catch { 
      return []; 
    }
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
    id: msg.id || Date.now(),
    timestamp: msg.timestamp || new Date().toISOString()
  }]);

  const clearHistory = () => {
    setMessages([]);
    localStorage.removeItem(storageKey);
  };

  return { messages, addMessage, clearHistory, setMessages };
}
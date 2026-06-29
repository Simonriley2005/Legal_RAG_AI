import React, { createContext, useContext, useState } from 'react';

const ChatContext = createContext();

export const useChat = () => {
  return useContext(ChatContext);
};

export const ChatProvider = ({ children }) => {
  const [chatHistory, setChatHistory] = useState([]);
  const [currentChatId, setCurrentChatId] = useState(null);
  const [theme, setTheme] = useState('dark');

  const createNewChat = () => {
    const newChatId = Date.now().toString();
    const newChat = {
      id: newChatId,
      title: 'New Legal Query',
      messages: [],
      createdAt: new Date().toISOString()
    };
    setChatHistory([newChat, ...chatHistory]);
    setCurrentChatId(newChatId);
    return newChatId;
  };

  const addMessage = (chatId, message) => {
    setChatHistory(prev => 
      prev.map(chat => 
        chat.id === chatId 
          ? { ...chat, messages: [...chat.messages, message] }
          : chat
      )
    );
  };

  const getCurrentChat = () => {
    return chatHistory.find(chat => chat.id === currentChatId);
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const value = {
    chatHistory,
    currentChatId,
    setCurrentChatId,
    createNewChat,
    addMessage,
    getCurrentChat,
    theme,
    toggleTheme
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
};

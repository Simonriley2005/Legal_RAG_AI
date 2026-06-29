import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useChat } from '../context/ChatContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const NewChatIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-4 h-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
  </svg>
);

const ChatIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-4 h-4 flex-shrink-0">
    <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
  </svg>
);

const LogoutIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-4 h-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
  </svg>
);

const Sidebar = ({ isOpen, setIsOpen }) => {
  const { chatHistory, currentChatId, setCurrentChatId, createNewChat } = useChat();
  const { currentUser, logout } = useAuth();
  const [showLogout, setShowLogout] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  const userInitial = currentUser?.email?.[0]?.toUpperCase() || 'U';

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
            className="fixed left-0 top-0 h-full w-64 bg-legal-bg border-r border-legal-border z-50 flex flex-col"
          >
            {/* Logo */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-legal-border">
              <div className="w-8 h-8 rounded-xl bg-legal-gold flex items-center justify-center flex-shrink-0">
                <svg viewBox="0 0 24 24" fill="none" stroke="#0C1018" strokeWidth="1.5" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18M3 7l4 8H3m14-8l4 8h-4M7 7h10M5 21h14" />
                </svg>
              </div>
              <span className="font-bold text-legal-text">Legal AI</span>
            </div>

            {/* New Chat */}
            <div className="px-3 py-3 border-b border-legal-border">
              <button
                onClick={createNewChat}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-legal-gold hover:bg-legal-gold-light text-legal-bg font-semibold rounded-xl transition-colors text-sm"
              >
                <NewChatIcon />
                New Chat
              </button>
            </div>

            {/* Chat History */}
            <div className="flex-1 overflow-y-auto py-3 px-2">
              {chatHistory.length > 0 && (
                <p className="text-xs font-medium text-legal-dim uppercase tracking-wider px-3 mb-2">Recent</p>
              )}
              <div className="space-y-0.5">
                {chatHistory.map(chat => (
                  <motion.button
                    key={chat.id}
                    whileHover={{ x: 2 }}
                    onClick={() => setCurrentChatId(chat.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all text-sm ${
                      currentChatId === chat.id
                        ? 'bg-legal-gold/15 text-legal-gold border border-legal-gold/20'
                        : 'text-legal-muted hover:bg-legal-elevated hover:text-legal-text'
                    }`}
                  >
                    <ChatIcon />
                    <div className="flex-1 min-w-0">
                      <div className="truncate font-medium text-xs leading-5">{chat.title}</div>
                      <div className="text-legal-dim text-xs">{new Date(chat.createdAt).toLocaleDateString()}</div>
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* User Profile */}
            <div className="border-t border-legal-border p-3">
              {currentUser?.uid === 'demo-user' && (
                <div className="mb-2 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/20">
                  <div className="flex items-center gap-2 text-xs text-amber-400 font-medium">
                    <span>Demo Mode</span>
                  </div>
                </div>
              )}

              <div className="relative">
                <button
                  onClick={() => setShowLogout(!showLogout)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-legal-elevated transition-all"
                >
                  <div className="w-8 h-8 rounded-full bg-legal-gold/20 border border-legal-gold/30 flex items-center justify-center text-legal-gold font-semibold text-sm flex-shrink-0">
                    {userInitial}
                  </div>
                  <div className="flex-1 text-left min-w-0">
                    <div className="text-xs font-medium text-legal-text truncate">{currentUser?.email}</div>
                    <div className="text-xs text-legal-dim">Account</div>
                  </div>
                  <svg viewBox="0 0 20 20" fill="currentColor" className={`w-4 h-4 text-legal-dim transition-transform ${showLogout ? 'rotate-180' : ''}`}>
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>

                <AnimatePresence>
                  {showLogout && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      className="absolute bottom-full left-0 right-0 mb-1 bg-legal-card border border-legal-border rounded-xl overflow-hidden shadow-xl"
                    >
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 text-sm text-legal-error hover:bg-legal-error/10 transition-colors"
                      >
                        <LogoutIcon />
                        Sign out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Mobile overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm"
          />
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;

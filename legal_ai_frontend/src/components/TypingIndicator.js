import React from 'react';
import { motion } from 'framer-motion';

const TypingIndicator = () => (
  <div className="mb-5 flex items-start gap-3">
    <div className="w-8 h-8 rounded-xl bg-legal-card border border-legal-border flex items-center justify-center flex-shrink-0">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-4 h-4 text-legal-gold">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18M3 7l4 8H3m14-8l4 8h-4M7 7h10M5 21h14" />
      </svg>
    </div>
    <div className="bg-legal-card border border-legal-border rounded-2xl rounded-tl-sm px-5 py-4 flex items-center gap-1.5">
      {[0, 1, 2].map(i => (
        <motion.span
          key={i}
          className="w-2 h-2 rounded-full bg-legal-gold"
          animate={{ y: [0, -6, 0], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.18, ease: 'easeInOut' }}
        />
      ))}
    </div>
  </div>
);

export default TypingIndicator;

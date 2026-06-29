import React from 'react';
import { motion } from 'framer-motion';

const ThinkingIndicator = () => (
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    className="mb-4 flex items-center gap-3 px-1"
  >
    <div className="flex items-center gap-1.5">
      {[0, 1, 2].map(i => (
        <motion.span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-legal-gold"
          animate={{ scale: [1, 1.4, 1], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1, repeat: Infinity, delay: i * 0.2, ease: 'easeInOut' }}
        />
      ))}
    </div>
    <span className="text-xs text-legal-muted">Searching legal database…</span>
  </motion.div>
);

export default ThinkingIndicator;

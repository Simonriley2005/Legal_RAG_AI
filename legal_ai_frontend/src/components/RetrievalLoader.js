import React from 'react';
import { motion } from 'framer-motion';

const stages = [
  { id: 1, text: 'Searching legal database',     icon: '🔍' },
  { id: 2, text: 'Retrieving relevant cases',    icon: '📚' },
  { id: 3, text: 'Ranking by relevance',         icon: '📊' },
  { id: 4, text: 'Generating legal reasoning',   icon: '🧠' },
];

const RetrievalLoader = ({ stage = 1 }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    className="mb-5 flex items-start gap-3"
  >
    <div className="w-8 h-8 rounded-xl bg-legal-card border border-legal-border flex items-center justify-center flex-shrink-0 mt-0.5">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-4 h-4 text-legal-gold">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18M3 7l4 8H3m14-8l4 8h-4M7 7h10M5 21h14" />
      </svg>
    </div>

    <div className="flex-1 bg-legal-card border border-legal-border rounded-2xl rounded-tl-sm p-4">
      <p className="text-xs font-medium text-legal-muted mb-3 uppercase tracking-wide">Processing your query</p>
      <div className="space-y-2.5">
        {stages.map(s => {
          const done    = stage > s.id;
          const active  = stage === s.id;
          const pending = stage < s.id;

          return (
            <div key={s.id} className="flex items-center gap-3">
              <span className={`text-base transition-all duration-300 ${pending ? 'opacity-25' : ''}`}>
                {s.icon}
              </span>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-xs font-medium transition-colors duration-300 ${
                    done ? 'text-legal-success' : active ? 'text-legal-text' : 'text-legal-dim'
                  }`}>
                    {s.text}
                  </span>
                  {done && (
                    <motion.svg
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 text-legal-success flex-shrink-0"
                    >
                      <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
                    </motion.svg>
                  )}
                </div>
                <div className="h-0.5 bg-legal-elevated rounded-full overflow-hidden">
                  {done && <div className="h-full bg-legal-success rounded-full" />}
                  {active && (
                    <motion.div
                      initial={{ x: '-100%' }}
                      animate={{ x: '100%' }}
                      transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
                      className="h-full w-1/2 bg-gradient-to-r from-transparent via-legal-gold to-transparent rounded-full"
                    />
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  </motion.div>
);

export default RetrievalLoader;

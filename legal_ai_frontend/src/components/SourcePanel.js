import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const CloseIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-4 h-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const DocIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-4 h-4 text-legal-gold flex-shrink-0">
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
  </svg>
);

const ChevronIcon = ({ open }) => (
  <motion.svg
    animate={{ rotate: open ? 180 : 0 }}
    transition={{ duration: 0.2 }}
    viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-4 h-4 text-legal-dim flex-shrink-0"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
  </motion.svg>
);

const SourcePanel = ({ sources, isOpen, setIsOpen }) => {
  const [expandedSource, setExpandedSource] = useState(null);

  return (
    <AnimatePresence>
      {isOpen && sources && sources.length > 0 && (
        <motion.aside
          initial={{ x: 320 }}
          animate={{ x: 0 }}
          exit={{ x: 320 }}
          transition={{ type: 'spring', damping: 28, stiffness: 260 }}
          className="fixed right-0 top-0 h-full w-80 bg-legal-bg border-l border-legal-border z-40 flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-legal-border">
            <div>
              <h3 className="text-sm font-semibold text-legal-text">Retrieved Sources</h3>
              <p className="text-xs text-legal-muted mt-0.5">{sources.length} document{sources.length !== 1 ? 's' : ''} found</p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-lg hover:bg-legal-elevated text-legal-muted hover:text-legal-text transition-all"
            >
              <CloseIcon />
            </button>
          </div>

          {/* Sources list */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {sources.map((source, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.06 }}
                className="bg-legal-card border border-legal-border rounded-xl overflow-hidden"
              >
                <button
                  onClick={() => setExpandedSource(expandedSource === idx ? null : idx)}
                  className="w-full px-4 py-3.5 text-left hover:bg-legal-elevated/50 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <DocIcon />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-xs font-semibold text-legal-gold">Source {idx + 1}</span>
                        {source.relevance && (
                          <span className="text-xs text-legal-dim">{(source.relevance * 100).toFixed(0)}% match</span>
                        )}
                      </div>
                      <p className="text-sm text-legal-text font-medium line-clamp-2 leading-snug">
                        {source.title || `Legal Document ${idx + 1}`}
                      </p>
                      {source.citation && (
                        <p className="text-xs text-legal-muted mt-1 truncate">{source.citation}</p>
                      )}
                    </div>
                    <ChevronIcon open={expandedSource === idx} />
                  </div>

                  {/* Relevance bar */}
                  {source.relevance && (
                    <div className="mt-3 h-1 bg-legal-elevated rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${source.relevance * 100}%` }}
                        transition={{ delay: idx * 0.06 + 0.2, duration: 0.6, ease: 'easeOut' }}
                        className="h-full bg-gradient-to-r from-legal-gold to-legal-gold-light rounded-full"
                      />
                    </div>
                  )}
                </button>

                <AnimatePresence>
                  {expandedSource === idx && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="border-t border-legal-border overflow-hidden"
                    >
                      <div className="px-4 py-3">
                        <p className="text-xs font-medium text-legal-muted uppercase tracking-wide mb-2">Summary</p>
                        <p className="text-sm text-legal-muted leading-relaxed line-clamp-3">
                          {source.summary || source.content || 'No summary available.'}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};

export default SourcePanel;

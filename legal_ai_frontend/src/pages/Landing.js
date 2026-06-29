import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ScalesSVG = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18M3 7l4 8H3m14-8l4 8h-4M7 7h10M5 21h14" />
  </svg>
);

const features = [
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
      </svg>
    ),
    title: 'Semantic Document Search',
    description: 'Search through thousands of legal documents using natural language — no keywords needed.',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
      </svg>
    ),
    title: 'Case Law Retrieval',
    description: 'Instantly surface relevant precedents from the Supreme Court, High Courts, and more.',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z" />
      </svg>
    ),
    title: 'AI Legal Reasoning',
    description: 'Get intelligent analysis powered by RAG — grounded in real documents, not hallucinations.',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
      </svg>
    ),
    title: 'Auto Citations',
    description: 'Every answer includes source references so you can verify and cite with confidence.',
  },
];

const stats = [
  { value: '10k+', label: 'Legal Documents' },
  { value: '5k+',  label: 'Case Precedents' },
  { value: '< 3s', label: 'Response Time' },
];

const Landing = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  React.useEffect(() => {
    if (currentUser) navigate('/chat');
  }, [currentUser, navigate]);

  return (
    <div className="min-h-screen bg-legal-surface text-legal-text overflow-hidden relative">
      {/* Background elements */}
      <div className="absolute inset-0 bg-grid pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-legal-gold/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-700/5 rounded-full blur-[100px] pointer-events-none" />

      {/* ── Navbar ── */}
      <nav className="relative z-10 border-b border-legal-border/60">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <div className="w-9 h-9 rounded-xl bg-legal-gold flex items-center justify-center text-legal-bg">
              <ScalesSVG />
            </div>
            <span className="text-xl font-bold tracking-tight">Legal AI</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <button
              onClick={() => navigate('/login')}
              className="px-4 py-2 text-sm font-medium text-legal-muted hover:text-legal-text transition-colors rounded-lg hover:bg-legal-card"
            >
              Sign in
            </button>
            <button
              onClick={() => navigate('/signup')}
              className="px-5 py-2 text-sm font-semibold bg-legal-gold hover:bg-legal-gold-light text-legal-bg rounded-lg transition-colors"
            >
              Get Started
            </button>
          </motion.div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 pt-24 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl"
        >
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-legal-gold/40 bg-legal-gold/10 text-legal-gold text-xs font-semibold mb-8 uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-legal-gold animate-pulse" />
            Powered by RAG Technology
          </div>

          <h1 className="text-5xl lg:text-6xl font-bold leading-tight mb-6">
            AI-Powered Legal Research
            <br />
            <span className="text-legal-gold">Built for India</span>
          </h1>

          <p className="text-lg text-legal-muted max-w-2xl mb-10 leading-relaxed">
            Search through statutes, case law, and legal documents using natural language.
            Get accurate, cited answers in seconds — backed by real sources.
          </p>

          <div className="flex flex-wrap gap-4 mb-20">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/signup')}
              className="px-7 py-3.5 bg-legal-gold hover:bg-legal-gold-light text-legal-bg font-semibold rounded-xl transition-colors text-sm shadow-lg shadow-legal-gold/20"
            >
              Start Free Research →
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/login')}
              className="px-7 py-3.5 bg-legal-card hover:bg-legal-elevated border border-legal-border text-legal-text font-semibold rounded-xl transition-colors text-sm"
            >
              Sign In
            </motion.button>
          </div>

          {/* Stats */}
          <div className="flex flex-wrap gap-10 pt-8 border-t border-legal-border">
            {stats.map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.1 }}
              >
                <div className="text-3xl font-bold text-legal-gold">{s.value}</div>
                <div className="text-sm text-legal-muted mt-0.5">{s.label}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* ── Features ── */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 pb-28">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-12"
        >
          <h2 className="text-2xl font-bold mb-2">Everything you need for legal research</h2>
          <p className="text-legal-muted">One platform. Thousands of documents. Instant answers.</p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + i * 0.08 }}
              whileHover={{ y: -4, borderColor: 'rgba(201,168,76,0.6)' }}
              className="bg-legal-card border border-legal-border rounded-2xl p-6 transition-all duration-200 cursor-default group"
            >
              <div className="w-11 h-11 rounded-xl bg-legal-gold/10 group-hover:bg-legal-gold/20 flex items-center justify-center text-legal-gold mb-5 transition-colors">
                {f.icon}
              </div>
              <h3 className="text-base font-semibold text-legal-text mb-2">{f.title}</h3>
              <p className="text-sm text-legal-muted leading-relaxed">{f.description}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ── CTA Footer Band ── */}
      <div className="relative z-10 border-t border-legal-border bg-legal-bg">
        <div className="max-w-7xl mx-auto px-6 py-16 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-2xl font-bold mb-1">Ready to research smarter?</h3>
            <p className="text-legal-muted text-sm">Join thousands of legal professionals using Legal AI.</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => navigate('/signup')}
            className="flex-shrink-0 px-8 py-3.5 bg-legal-gold hover:bg-legal-gold-light text-legal-bg font-semibold rounded-xl transition-colors text-sm shadow-lg shadow-legal-gold/20"
          >
            Try it free — no credit card needed
          </motion.button>
        </div>
      </div>
    </div>
  );
};

export default Landing;

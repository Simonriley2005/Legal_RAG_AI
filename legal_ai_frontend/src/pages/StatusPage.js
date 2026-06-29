import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export default function StatusPage() {
  const [status, setStatus]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const check = async () => {
      try {
        const r = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/health`);
        setStatus(await r.json());
      } catch (err) {
        setStatus({ error: true, message: err.message });
      } finally {
        setLoading(false);
      }
    };
    check();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-legal-surface text-legal-text flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-legal-gold border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-legal-muted text-sm">Checking system status…</p>
        </div>
      </div>
    );
  }

  const checks = [
    { label: 'API Server',          ok: !status?.error,                detail: status?.error ? 'Connection failed' : 'Online' },
    { label: 'LLM Available',       ok: status?.llm_available,         detail: status?.llm_available ? 'Connected' : 'Offline' },
    { label: 'Vectorstore Loaded',  ok: status?.vectorstore_loaded,    detail: status?.vectorstore_loaded ? 'Loaded' : 'Not loaded' },
    { label: 'API Key Configured',  ok: status?.api_key_configured,    detail: status?.api_key_configured ? 'Configured' : 'Missing' },
  ];

  const allGood = checks.every(c => c.ok);

  return (
    <div className="min-h-screen bg-legal-surface text-legal-text">
      <div className="max-w-2xl mx-auto px-4 py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          {/* Header */}
          <div className="text-center mb-10">
            <div className={`w-16 h-16 rounded-2xl mx-auto mb-5 flex items-center justify-center border ${
              allGood ? 'bg-legal-success/10 border-legal-success/30' : 'bg-legal-error/10 border-legal-error/30'
            }`}>
              {allGood ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-8 h-8 text-legal-success">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-8 h-8 text-legal-error">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                </svg>
              )}
            </div>
            <h1 className="text-2xl font-bold mb-1">System Status</h1>
            <p className={`text-sm font-medium ${allGood ? 'text-legal-success' : 'text-legal-error'}`}>
              {allGood ? 'All systems operational' : 'Issues detected'}
            </p>
          </div>

          {/* Checks */}
          <div className="bg-legal-card border border-legal-border rounded-2xl overflow-hidden mb-6">
            {checks.map((c, i) => (
              <motion.div
                key={c.label}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                className={`flex items-center justify-between px-5 py-4 ${i < checks.length - 1 ? 'border-b border-legal-border' : ''}`}
              >
                <div>
                  <p className="text-sm font-medium text-legal-text">{c.label}</p>
                  <p className="text-xs text-legal-muted mt-0.5">{c.detail}</p>
                </div>
                <span className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                  c.ok ? 'bg-legal-success/10 text-legal-success border border-legal-success/20'
                       : 'bg-legal-error/10 text-legal-error border border-legal-error/20'
                }`}>
                  {c.ok ? 'Online' : 'Offline'}
                </span>
              </motion.div>
            ))}
          </div>

          {/* System Info */}
          {status && !status.error && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-legal-card border border-legal-border rounded-2xl p-5 mb-6"
            >
              <h3 className="text-sm font-semibold text-legal-text mb-4">System Information</h3>
              <div className="grid grid-cols-2 gap-3 text-xs">
                {[['Status', status.status], ['Mode', status.mode || 'Unknown'], ['Message', status.message]].map(([k, v]) => (
                  <div key={k}>
                    <span className="text-legal-muted">{k}</span>
                    <p className="text-legal-text font-medium mt-0.5">{v}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          <div className="text-center">
            <a
              href="/chat"
              className="inline-flex items-center gap-2 px-6 py-3 bg-legal-gold hover:bg-legal-gold-light text-legal-bg font-semibold rounded-xl transition-colors text-sm"
            >
              ← Back to Chat
            </a>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

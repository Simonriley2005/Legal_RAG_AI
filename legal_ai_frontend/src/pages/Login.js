import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Check = () => (
  <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-legal-gold flex-shrink-0 mt-0.5">
    <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
  </svg>
);

const brandFeatures = [
  'Search 10,000+ Indian legal documents',
  'AI-powered case law retrieval',
  'Cited answers from real sources',
];

const Login = () => {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const { login, googleSignIn } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      setLoading(true);
      await login(email, password);
      navigate('/chat');
    } catch {
      setError('Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setError('');
      setLoading(true);
      await googleSignIn();
      navigate('/chat');
    } catch {
      setError('Google sign-in unavailable. Use email/password or demo mode.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    setError('');
    setLoading(true);
    setTimeout(() => {
      localStorage.setItem('demoUser', JSON.stringify({ uid: 'demo-user', email: 'demo@legalai.com', displayName: 'Demo User' }));
      setLoading(false);
      navigate('/chat');
    }, 800);
  };

  return (
    <div className="min-h-screen flex bg-legal-surface">
      {/* ── Left branding panel ── */}
      <div className="hidden lg:flex lg:w-5/12 bg-legal-bg flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid pointer-events-none opacity-60" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-legal-gold/8 rounded-full blur-3xl pointer-events-none" />

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-legal-gold flex items-center justify-center">
            <svg viewBox="0 0 24 24" fill="none" stroke="#0C1018" strokeWidth="1.5" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18M3 7l4 8H3m14-8l4 8h-4M7 7h10M5 21h14" />
            </svg>
          </div>
          <span className="text-xl font-bold text-legal-text">Legal AI</span>
        </div>

        {/* Brand copy */}
        <div className="relative z-10 space-y-6">
          <h2 className="text-3xl font-bold text-legal-text leading-tight">
            Intelligent legal research,{' '}
            <span className="text-legal-gold">powered by AI</span>
          </h2>
          <p className="text-legal-muted leading-relaxed">
            Search statutes, case law, and legal documents instantly. Get cited answers grounded in real sources.
          </p>
          <ul className="space-y-3">
            {brandFeatures.map((f, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-legal-muted">
                <Check />
                {f}
              </li>
            ))}
          </ul>
        </div>

        {/* Bottom quote */}
        <div className="relative z-10 border-t border-legal-border pt-6">
          <p className="text-xs text-legal-dim italic">
            "The most powerful tool for legal professionals in India."
          </p>
        </div>
      </div>

      {/* ── Right form panel ── */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-10 lg:hidden">
            <div className="w-8 h-8 rounded-lg bg-legal-gold flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="none" stroke="#0C1018" strokeWidth="1.5" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18M3 7l4 8H3m14-8l4 8h-4M7 7h10M5 21h14" />
              </svg>
            </div>
            <span className="text-lg font-bold">Legal AI</span>
          </div>

          <h1 className="text-2xl font-bold text-legal-text mb-1">Welcome back</h1>
          <p className="text-legal-muted text-sm mb-8">Sign in to continue your legal research</p>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-5 px-4 py-3 rounded-xl bg-legal-error/10 border border-legal-error/30 text-legal-error text-sm"
            >
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-legal-muted mb-2 uppercase tracking-wide">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                className="w-full px-4 py-3 bg-legal-card border border-legal-border rounded-xl text-legal-text placeholder-legal-dim focus:outline-none focus:border-legal-gold focus:ring-1 focus:ring-legal-gold/30 transition-all text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-legal-muted mb-2 uppercase tracking-wide">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full px-4 py-3 bg-legal-card border border-legal-border rounded-xl text-legal-text placeholder-legal-dim focus:outline-none focus:border-legal-gold focus:ring-1 focus:ring-legal-gold/30 transition-all text-sm"
              />
            </div>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-legal-gold hover:bg-legal-gold-light text-legal-bg font-semibold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm mt-2"
            >
              {loading ? 'Signing in…' : 'Sign In'}
            </motion.button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <div className="flex-1 h-px bg-legal-border" />
            <span className="text-xs text-legal-dim">OR</span>
            <div className="flex-1 h-px bg-legal-border" />
          </div>

          <div className="space-y-3">
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full py-3 bg-legal-card border border-legal-border hover:border-legal-highlight text-legal-text rounded-xl font-medium flex items-center justify-center gap-3 disabled:opacity-50 transition-all text-sm"
            >
              <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={handleDemoLogin}
              disabled={loading}
              className="w-full py-3 bg-legal-elevated border border-legal-border hover:border-legal-highlight text-legal-text rounded-xl font-medium flex items-center justify-center gap-2 disabled:opacity-50 transition-all text-sm"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 010 1.972l-11.54 6.347a1.125 1.125 0 01-1.667-.986V5.653z" />
              </svg>
              Try Demo Mode
            </motion.button>
          </div>

          <p className="text-center text-sm text-legal-dim mt-8">
            Don't have an account?{' '}
            <Link to="/signup" className="text-legal-gold hover:text-legal-gold-light font-medium transition-colors">
              Sign up free
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;

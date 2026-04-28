import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sparkles, Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const ok = await login(email, password);
    setLoading(false);
    if (ok) navigate('/dashboard');
  };

  return (
    <div className="auth-bg">
      {/* Floating orbs */}
      <div className="orb" style={{ width: 400, height: 400, background: 'oklch(62% 0.22 264 / 0.12)', top: -80, left: -80 }} />
      <div className="orb" style={{ width: 350, height: 350, background: 'oklch(60% 0.22 290 / 0.10)', bottom: -60, right: -80, animationDelay: '2s' }} />

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-8 fade-in">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
              <Sparkles size={20} className="text-white" />
            </div>
            <span className="text-lg font-black text-base-content">StudyAI</span>
          </Link>
          <h1 className="text-2xl font-black text-base-content">Welcome back</h1>
          <p className="text-sm text-base-content/45 mt-1">Sign in to continue your study journey</p>
        </div>

        <div className="glass-card p-8 fade-in" style={{ animationDelay: '0.1s' }}>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-base-content/50 uppercase tracking-wider mb-2">Email</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/30" />
                <input
                  id="login-email"
                  type="email"
                  placeholder="you@example.com"
                  className="input input-bordered w-full pl-10 text-sm bg-base-200/50"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-base-content/50 uppercase tracking-wider mb-2">Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/30" />
                <input
                  id="login-password"
                  type={showPw ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="input input-bordered w-full pl-10 pr-10 text-sm bg-base-200/50"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-base-content/30 hover:text-base-content/60">
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button
              id="login-submit"
              type="submit"
              className="btn btn-gradient w-full h-11 rounded-xl text-sm font-bold text-white gap-2 group"
              disabled={loading}
            >
              {loading ? <span className="loading loading-spinner loading-sm" /> : (
                <>Sign In <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" /></>
              )}
            </button>
          </form>

          {/* Demo credentials */}
          <div className="mt-5 p-3 rounded-xl bg-primary/8 border border-primary/15">
            <p className="text-xs text-base-content/50 text-center">
              Demo: <span className="text-primary font-semibold">demo@example.com</span> / <span className="text-primary font-semibold">password123</span>
            </p>
          </div>

          <p className="text-center text-sm text-base-content/45 mt-5">
            New here?{' '}
            <Link to="/register" className="text-primary font-semibold hover:underline">Create account</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

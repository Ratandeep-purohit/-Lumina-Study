import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sparkles, Mail, Lock, User, Eye, EyeOff, ArrowRight } from 'lucide-react';

export const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const ok = await register(name, email, password);
    setLoading(false);
    if (ok) navigate('/dashboard');
  };

  const strength = password.length >= 8 ? 4 : password.length >= 6 ? 3 : password.length >= 4 ? 2 : password.length >= 2 ? 1 : 0;
  const strengthColor = ['bg-base-200', 'bg-error', 'bg-warning', 'bg-info', 'bg-success'];

  return (
    <div className="auth-bg">
      <div className="orb" style={{ width: 450, height: 450, background: 'oklch(62% 0.22 264 / 0.12)', top: -100, right: -100 }} />
      <div className="orb" style={{ width: 350, height: 350, background: 'oklch(60% 0.22 290 / 0.10)', bottom: -60, left: -80, animationDelay: '2s' }} />

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8 fade-in">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
              <Sparkles size={20} className="text-white" />
            </div>
            <span className="text-lg font-black text-base-content">StudyAI</span>
          </Link>
          <h1 className="text-2xl font-black text-base-content">Create your account</h1>
          <p className="text-sm text-base-content/45 mt-1">Start your AI-powered study journey today</p>
        </div>

        <div className="glass-card p-8 fade-in" style={{ animationDelay: '0.1s' }}>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-base-content/50 uppercase tracking-wider mb-2">Full Name</label>
              <div className="relative">
                <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/30" />
                <input id="register-name" type="text" placeholder="John Doe"
                  className="input input-bordered w-full pl-10 text-sm bg-base-200/50"
                  value={name} onChange={e => setName(e.target.value)} required minLength={2} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-base-content/50 uppercase tracking-wider mb-2">Email</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/30" />
                <input id="register-email" type="email" placeholder="you@example.com"
                  className="input input-bordered w-full pl-10 text-sm bg-base-200/50"
                  value={email} onChange={e => setEmail(e.target.value)} required />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-base-content/50 uppercase tracking-wider mb-2">Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/30" />
                <input id="register-password" type={showPw ? 'text' : 'password'} placeholder="Min. 6 characters"
                  className="input input-bordered w-full pl-10 pr-10 text-sm bg-base-200/50"
                  value={password} onChange={e => setPassword(e.target.value)} required minLength={6} />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-base-content/30 hover:text-base-content/60">
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {/* Strength Bar */}
              <div className="flex gap-1.5 mt-2.5">
                {[1,2,3,4].map(n => (
                  <div key={n}
                    className={`h-1 flex-1 rounded-full transition-all duration-300 ${strength >= n ? strengthColor[strength] : 'bg-base-200'}`}
                  />
                ))}
              </div>
            </div>

            <button id="register-submit" type="submit"
              className="btn btn-gradient w-full h-11 rounded-xl text-sm font-bold text-white gap-2 group"
              disabled={loading}>
              {loading ? <span className="loading loading-spinner loading-sm" /> : (
                <>Create Account <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" /></>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-base-content/45 mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-primary font-semibold hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

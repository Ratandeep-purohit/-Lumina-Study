import { Link } from 'react-router-dom';
import { Home, ArrowLeft, Sparkles } from 'lucide-react';

export const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center p-6" style={{ background: 'oklch(10% 0.018 264)' }}>
    {/* Orbs */}
    <div className="orb" style={{ width: 500, height: 500, background: 'oklch(62% 0.22 264 / 0.10)', top: -100, left: -100 }} />
    <div className="orb" style={{ width: 400, height: 400, background: 'oklch(60% 0.22 290 / 0.08)', bottom: -100, right: -100, animationDelay: '2s' }} />

    <div className="relative z-10 text-center max-w-lg fade-in">
      <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center mx-auto mb-8 shadow-2xl glow-primary float-slow">
        <Sparkles size={36} className="text-white" />
      </div>

      <h1 className="text-8xl font-black text-gradient mb-4">404</h1>
      <h2 className="text-2xl font-black text-base-content mb-3">Page Not Found</h2>
      <p className="text-base text-base-content/50 mb-10 leading-relaxed">
        The page you're looking for doesn't exist or has been moved.
        Let's get you back on track!
      </p>

      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link to="/" className="btn btn-gradient px-8 h-12 rounded-2xl text-white gap-2 group font-bold">
          <Home size={18} />
          Go to Home
        </Link>
        <button
          onClick={() => window.history.back()}
          className="btn h-12 px-8 rounded-2xl border border-white/10 bg-transparent text-base-content/60 hover:bg-white/5 hover:text-base-content gap-2 font-semibold"
        >
          <ArrowLeft size={18} />
          Go Back
        </button>
      </div>
    </div>
  </div>
);

import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Sparkles, BookOpen, CheckCircle, Clock, Brain, Zap,
  ArrowRight, Star, Play, ChevronDown, Target, TrendingUp,
  Users, Award, Menu, X, Shield, BarChart3, Cpu
} from 'lucide-react';

// ─── Hook: Scroll Reveal ───────────────────────────────────
function useScrollReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
    const observer = new IntersectionObserver(
      (entries) => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); }),
      { threshold: 0.12 }
    );
    els.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

// ─── Hook: Counter Animate ─────────────────────────────────
function useCounter(end, duration = 2000, trigger) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!trigger) return;
    let start = 0;
    const step = Math.ceil(end / (duration / 16));
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setCount(end); clearInterval(timer); }
      else setCount(start);
    }, 16);
    return () => clearInterval(timer);
  }, [end, duration, trigger]);
  return count;
}

// ─── Animated Counter Component ────────────────────────────
const AnimatedStat = ({ value, suffix, label, delay = 0 }) => {
  const ref = useRef(null);
  const [triggered, setTriggered] = useState(false);
  const count = useCounter(parseInt(value), 2000, triggered);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setTriggered(true); }, { threshold: 0.5 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return (
    <div ref={ref} className="text-center" style={{ animationDelay: `${delay}ms` }}>
      <div className="text-4xl md:text-5xl font-black text-gradient mb-2">
        {count.toLocaleString()}{suffix}
      </div>
      <div className="text-sm text-base-content/50 font-medium">{label}</div>
    </div>
  );
};

// ─── Floating Orb Component ────────────────────────────────
const Orb = ({ size, color, style }) => (
  <div
    className="orb"
    style={{ width: size, height: size, background: color, ...style }}
  />
);

// ─── Particle Dots ─────────────────────────────────────────
const ParticleDot = ({ style }) => (
  <div
    className="absolute rounded-full bg-primary/30"
    style={{ width: 4, height: 4, ...style, animation: `floatY ${5 + Math.random() * 4}s ease-in-out infinite` }}
  />
);

// ─── Feature Card ──────────────────────────────────────────
const FeatureCard = ({ icon: Icon, title, desc, color, delay = 0 }) => (
  <div className="feature-card reveal" style={{ animationDelay: `${delay}ms` }}>
    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-5 ${color}`}>
      <Icon size={24} />
    </div>
    <h3 className="text-lg font-bold text-base-content mb-2">{title}</h3>
    <p className="text-sm text-base-content/55 leading-relaxed">{desc}</p>
  </div>
);

// ─── Testimonial Card ──────────────────────────────────────
const TestimonialCard = ({ name, role, avatar, text, stars, delay = 0 }) => (
  <div className="glass-card p-6 reveal" style={{ animationDelay: `${delay}ms` }}>
    <div className="flex gap-1 mb-4">
      {Array.from({ length: stars }).map((_, i) => (
        <Star key={i} size={14} className="text-warning fill-warning" />
      ))}
    </div>
    <p className="text-sm text-base-content/70 leading-relaxed mb-5 italic">"{text}"</p>
    <div className="flex items-center gap-3">
      <div className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
        style={{ background: `hsl(${avatar * 40}, 70%, 55%)` }}>
        {name.charAt(0)}
      </div>
      <div>
        <p className="text-sm font-semibold text-base-content">{name}</p>
        <p className="text-xs text-base-content/40">{role}</p>
      </div>
    </div>
  </div>
);

// ─── Step Card ─────────────────────────────────────────────
const StepCard = ({ num, title, desc, delay = 0 }) => (
  <div className="flex flex-col items-center text-center reveal" style={{ animationDelay: `${delay}ms` }}>
    <div className="w-14 h-14 rounded-2xl bg-primary/15 border border-primary/25 flex items-center justify-center mb-4 relative z-10">
      <span className="text-xl font-black text-primary">{num}</span>
    </div>
    <h3 className="text-base font-bold text-base-content mb-2">{title}</h3>
    <p className="text-sm text-base-content/50 leading-relaxed max-w-[200px]">{desc}</p>
  </div>
);

// ─── Main Landing Component ────────────────────────────────
export const Landing = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [navScrolled, setNavScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  useScrollReveal();

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard');
  }, [isAuthenticated]);

  useEffect(() => {
    const onScroll = () => setNavScrolled(window.scrollY > 30);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const features = [
    {
      icon: Brain,
      title: 'AI-Powered Study Plans',
      desc: 'Our advanced AI generates personalized day-by-day study plans tailored to your goals and schedule.',
      color: 'bg-primary/15 text-primary',
    },
    {
      icon: CheckCircle,
      title: 'Smart Task Manager',
      desc: 'Organize assignments with priorities, deadlines, and AI task breakdowns. Never miss a deadline again.',
      color: 'bg-secondary/15 text-secondary',
    },
    {
      icon: Clock,
      title: 'Pomodoro Focus Timer',
      desc: 'Integrated timer with automatic session logging. Track every minute of productive study time.',
      color: 'bg-accent/15 text-accent',
    },
    {
      icon: BarChart3,
      title: 'Progress Analytics',
      desc: 'Visualize your study habits with real-time charts and weekly progress tracking.',
      color: 'bg-success/15 text-success',
    },
    {
      icon: Shield,
      title: 'Secure & Private',
      desc: 'Enterprise-grade JWT authentication and bcrypt encryption keep your data safe.',
      color: 'bg-warning/15 text-warning',
    },
    {
      icon: Cpu,
      title: 'Real-time Insights',
      desc: 'Get AI motivational messages, task analysis and performance trends at a glance.',
      color: 'bg-error/15 text-error',
    },
  ];

  const testimonials = [
    {
      name: 'Priya Sharma',
      role: 'Engineering Student, IIT Delhi',
      avatar: 1,
      text: 'StudyAI completely transformed how I prepare for exams. The AI study plans are spot-on and the Pomodoro timer keeps me laser-focused.',
      stars: 5,
    },
    {
      name: 'Arjun Mehta',
      role: 'MBA Candidate, IIM Bangalore',
      avatar: 3,
      text: 'The AI task breakdown feature is incredible. It takes my massive assignments and turns them into manageable daily goals.',
      stars: 5,
    },
    {
      name: 'Sneha Gupta',
      role: 'UPSC Aspirant',
      avatar: 5,
      text: 'Finally an app that understands students. The dashboard gives me a complete picture of my study progress every single day.',
      stars: 5,
    },
  ];

  return (
    <div className="min-h-screen bg-base-100">

      {/* ── Landing Navbar ──────────────────────────────── */}
      <nav className={`landing-nav ${navScrolled ? 'scrolled' : ''}`}>
        <div className="container-wide flex items-center">
          {/* Logo */}
          <div className="flex items-center gap-2.5 mr-auto">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
              <Sparkles size={16} className="text-white" />
            </div>
            <span className="text-base font-black text-base-content tracking-tight">Lumina Study</span>
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-1 mx-auto">
            {['Features', 'How It Works', 'Testimonials'].map(item => (
              <a
                key={item}
                href={`#${item.toLowerCase().replace(/\s+/g, '-')}`}
                className="hover-underline px-4 py-2 text-sm font-medium text-base-content/55 hover:text-base-content transition-colors"
              >
                {item}
              </a>
            ))}
          </div>

          {/* CTA Buttons */}
          <div className="hidden md:flex items-center gap-3 ml-auto">
            <Link to="/login" className="text-sm font-semibold text-base-content/60 hover:text-base-content transition-colors px-4 py-2">
              Sign In
            </Link>
            <Link to="/register" className="btn btn-gradient btn-sm px-5 h-9 min-h-0 rounded-xl text-sm">
              Get Started Free <ArrowRight size={14} />
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button className="md:hidden icon-btn ml-auto w-10 h-10" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 bg-base-100/95 backdrop-blur-xl border-b border-black/5 py-4 px-6 space-y-3">
            {['Features', 'How It Works', 'Testimonials'].map(item => (
              <a key={item} href={`#${item.toLowerCase().replace(/\s+/g, '-')}`}
                className="block text-sm font-medium text-base-content/60 hover:text-base-content py-1"
                onClick={() => setMobileMenuOpen(false)}>
                {item}
              </a>
            ))}
            <div className="flex gap-3 pt-2">
              <Link to="/login" className="btn btn-sm btn-ghost flex-1">Sign In</Link>
              <Link to="/register" className="btn btn-gradient btn-sm flex-1 text-white">Get Started</Link>
            </div>
          </div>
        )}
      </nav>

      {/* ── Hero Section ────────────────────────────────── */}
      <section className="hero-section" style={{ paddingTop: '70px' }}>
        {/* Background Grid */}
        <div className="hero-grid" />

        {/* Orbs */}
        <Orb size="600px" color="oklch(62% 0.22 264 / 0.05)" style={{ top: '-100px', left: '-100px' }} />
        <Orb size="500px" color="oklch(60% 0.22 290 / 0.04)" style={{ bottom: '-50px', right: '-100px', animationDelay: '2s' }} />
        <Orb size="300px" color="oklch(72% 0.18 195 / 0.03)" style={{ top: '40%', left: '40%', animationDelay: '1s' }} />

        {/* Floating Particles */}
        {[...Array(8)].map((_, i) => (
          <ParticleDot key={i} style={{ top: `${15 + i * 10}%`, left: `${10 + i * 12}%`, animationDelay: `${i * 0.5}s` }} />
        ))}

        <div className="container-wide relative z-10 py-24 md:py-32">
          <div className="max-w-4xl mx-auto text-center">
            {/* Badge */}
            <div className="fade-in inline-flex items-center gap-2 badge-pill mb-6">
              <Sparkles size={12} />
              <span>Powered by Advanced AI</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-black leading-tight tracking-tight mb-6 fade-in" style={{ animationDelay: '0.1s' }}>
              Study Smarter with
              <br />
              <span className="text-gradient text-glow">Lumina Study</span>
            </h1>

            {/* Subheadline */}
            <p className="text-base md:text-xl text-base-content/55 max-w-2xl mx-auto mb-10 leading-relaxed fade-in" style={{ animationDelay: '0.2s' }}>
              The all-in-one study ecosystem that combines intelligent task management,
              a Pomodoro timer, and personalized AI study plans to maximize your academic performance.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16 fade-in" style={{ animationDelay: '0.3s' }}>
              <Link
                to="/register"
                className="btn btn-gradient px-8 h-12 rounded-2xl text-base font-bold text-white gap-2 group"
              >
                Start For Free
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <a
                href="#features"
                className="flex items-center gap-2 px-8 h-12 rounded-2xl text-base font-semibold text-base-content/60 border border-black/10 hover:bg-black/5 hover:text-base-content transition-all"
              >
                <Play size={16} className="text-primary" />
                See How It Works
              </a>
            </div>

            {/* Hero Image Preview */}
            <div className="relative max-w-5xl mx-auto fade-in" style={{ animationDelay: '0.4s' }}>
              <div className="relative rounded-2xl overflow-hidden border border-black/10 shadow-2xl float-slow bg-white">
                <div className="w-full aspect-[16/9] bg-gradient-to-br from-primary/5 to-secondary/5 flex items-center justify-center">
                   <div className="text-center p-12">
                      <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center mx-auto mb-6 shadow-xl">
                        <Sparkles size={40} className="text-white" />
                      </div>
                      <h2 className="text-3xl font-black text-base-content">Lumina Dashboard</h2>
                      <p className="text-base-content/40 mt-2 font-medium">Your complete study Command Center</p>
                   </div>
                </div>
                {/* Overlay gradient at bottom */}
                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white to-transparent" />
              </div>
              {/* Floating badge cards around image */}
              <div className="absolute -left-4 top-1/4 glass-card p-3 hidden md:flex items-center gap-2 text-sm font-semibold text-base-content float-anim" style={{ animationDelay: '1s' }}>
                <div className="w-7 h-7 rounded-lg bg-success/20 flex items-center justify-center"><CheckCircle size={14} className="text-success" /></div>
                Task Completed!
              </div>
              <div className="absolute -right-4 top-1/3 glass-card p-3 hidden md:flex items-center gap-2 text-sm font-semibold text-base-content float-anim" style={{ animationDelay: '2s' }}>
                <div className="w-7 h-7 rounded-lg bg-primary/20 flex items-center justify-center"><Brain size={14} className="text-primary" /></div>
                AI Plan Generated
              </div>
              <div className="absolute -right-4 bottom-12 glass-card p-3 hidden md:flex items-center gap-2 text-sm font-semibold text-base-content float-anim" style={{ animationDelay: '0.5s' }}>
                <div className="w-7 h-7 rounded-lg bg-accent/20 flex items-center justify-center"><TrendingUp size={14} className="text-accent" /></div>
                +32% productivity
              </div>
            </div>
          </div>
        </div>

        {/* Scroll cue */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-base-content/30 text-xs animate-bounce">
          <ChevronDown size={20} />
        </div>
      </section>

      {/* ── Stats Section ────────────────────────────────── */}
      <section className="py-20 border-y border-black/5 bg-base-200/50">
        <div className="container-wide">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-4">
            <AnimatedStat value="25000" suffix="+" label="Active Students" delay={0} />
            <AnimatedStat value="98" suffix="%" label="Satisfaction Rate" delay={100} />
            <AnimatedStat value="1200000" suffix="+" label="Study Hours Logged" delay={200} />
            <AnimatedStat value="4.9" suffix="★" label="Average Rating" delay={300} />
          </div>
        </div>
      </section>

      {/* ── Features Section ─────────────────────────────── */}
      <section id="features" className="py-28 relative overflow-hidden">
        <Orb size="400px" color="oklch(62% 0.22 264 / 0.03)" style={{ top: '10%', right: '-100px' }} />
        <div className="container-wide relative z-10">
          <div className="text-center mb-16">
            <div className="section-tag reveal">Everything You Need</div>
            <h2 className="text-3xl md:text-5xl font-black text-base-content mb-4 reveal" style={{ transitionDelay: '0.1s' }}>
              Built for <span className="text-gradient">Academic Excellence</span>
            </h2>
            <p className="text-base text-base-content/50 max-w-xl mx-auto reveal" style={{ transitionDelay: '0.2s' }}>
              Every feature is designed to help students study more efficiently and achieve better results.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <FeatureCard key={i} {...f} delay={i * 80} />
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ─────────────────────────────────── */}
      <section id="how-it-works" className="py-28 relative bg-base-200/50">
        <div className="container-wide relative z-10">
          <div className="text-center mb-16">
            <div className="section-tag reveal">Simple Process</div>
            <h2 className="text-3xl md:text-5xl font-black text-base-content mb-4 reveal" style={{ transitionDelay: '0.1s' }}>
              Up and Running in <span className="text-gradient">3 Steps</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-6 relative">
            <div className="hidden md:block step-connector" />
            <StepCard num="01" title="Create Your Account" desc="Sign up in 30 seconds — no credit card required." delay={0} />
            <StepCard num="02" title="Tell the AI Your Goals" desc="Enter your subject, timeline and the AI builds your plan instantly." delay={100} />
            <StepCard num="03" title="Study & Track Progress" desc="Use the timer, log sessions and watch your analytics grow." delay={200} />
          </div>
        </div>
      </section>

      {/* ── Testimonials ─────────────────────────────────── */}
      <section id="testimonials" className="py-28 relative overflow-hidden">
        <Orb size="500px" color="oklch(60% 0.22 290 / 0.03)" style={{ bottom: '-100px', left: '-100px' }} />
        <div className="container-wide relative z-10">
          <div className="text-center mb-16">
            <div className="section-tag reveal">Student Reviews</div>
            <h2 className="text-3xl md:text-5xl font-black text-base-content mb-4 reveal" style={{ transitionDelay: '0.1s' }}>
              Loved by <span className="text-gradient">25,000+ Students</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <TestimonialCard key={i} {...t} delay={i * 100} />
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Section ──────────────────────────────────── */}
      <section className="py-28 relative overflow-hidden bg-base-200/80">
        <Orb size="600px" color="oklch(62% 0.22 264 / 0.06)" style={{ top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }} />
        <div className="container-narrow relative z-10 text-center">
          <div className="section-tag reveal">Start Today</div>
          <h2 className="text-3xl md:text-5xl font-black text-base-content mb-6 reveal" style={{ transitionDelay: '0.1s' }}>
            Ready to Transform<br /><span className="text-gradient">Your Study Life?</span>
          </h2>
          <p className="text-base text-base-content/50 max-w-lg mx-auto mb-10 reveal" style={{ transitionDelay: '0.2s' }}>
            Join thousands of students who are already studying smarter with Lumina Study.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center reveal" style={{ transitionDelay: '0.3s' }}>
            <Link to="/register" className="btn btn-gradient px-10 h-13 rounded-2xl text-base font-bold text-white gap-2 group">
              Get Started — It's Free
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/login" className="btn px-8 h-13 rounded-2xl text-base font-semibold border border-black/10 bg-transparent text-base-content/70 hover:bg-black/5 hover:text-base-content">
              Sign In
            </Link>
          </div>
          <p className="text-xs text-base-content/30 mt-5 reveal" style={{ transitionDelay: '0.4s' }}>
            No credit card required. Free forever for students.
          </p>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────── */}
      <footer className="py-10 border-t border-black/5 bg-white">
        <div className="container-wide flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
              <Sparkles size={13} className="text-white" />
            </div>
            <span className="font-bold text-base-content/80 text-sm">Lumina Study</span>
          </div>
          <p className="text-xs text-base-content/30">
            © 2026 Lumina Study. Built with ❤️ for students everywhere.
          </p>
          <div className="flex items-center gap-5">
            <Link to="/login" className="text-xs text-base-content/40 hover:text-base-content transition-colors">Sign In</Link>
            <Link to="/register" className="text-xs text-base-content/40 hover:text-base-content transition-colors">Register</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

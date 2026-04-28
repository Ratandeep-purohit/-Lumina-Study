import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, CheckSquare, Clock, Sparkles,
  LogOut, Menu, X, ChevronDown, Bell, BookOpen, Brain
} from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

const navLinks = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Subjects', path: '/subjects', icon: BookOpen },
  { name: 'Tasks', path: '/tasks', icon: CheckSquare },
  { name: 'Flashcards', path: '/flashcards', icon: Brain },
  { name: 'Study Timer', path: '/study', icon: Clock },
  { name: 'AI Advisor', path: '/ai', icon: Sparkles },
];

export const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Close user menu on outside click
  useEffect(() => {
    const handler = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="min-h-screen flex flex-col">

      {/* ── Horizontal Top Navbar ──────────────────────── */}
      <header className="topnav">
        {/* Logo */}
        <NavLink to="/dashboard" className="flex items-center gap-2.5 flex-shrink-0 mr-6">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
            <Sparkles size={15} className="text-white" />
          </div>
          <span className="text-sm font-black text-base-content tracking-tight hidden sm:block">StudyAI</span>
        </NavLink>

        {/* Desktop Nav Links — centered */}
        <nav className="hidden md:flex items-center gap-1 flex-1 justify-center">
          {navLinks.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                `topnav-link ${isActive ? 'active' : ''}`
              }
            >
              <Icon size={16} />
              <span>{name}</span>
            </NavLink>
          ))}
        </nav>

        {/* Right Side: User Menu */}
        <div className="flex items-center gap-2 ml-auto">
          {/* Notification Bell */}
          <button className="icon-btn w-9 h-9 relative">
            <Bell size={17} />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-primary" />
          </button>

          {/* User Avatar Dropdown */}
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-black/5 transition-colors"
            >
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center flex-shrink-0">
                <span className="text-[11px] font-bold text-white">
                  {user?.name?.charAt(0).toUpperCase() || 'U'}
                </span>
              </div>
              <div className="hidden sm:flex flex-col items-start">
                <span className="text-xs font-semibold text-base-content leading-none">{user?.name?.split(' ')[0] || 'User'}</span>
              </div>
              <ChevronDown size={13} className={`text-base-content/40 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown */}
            {userMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-52 solid-card py-2 z-50 fade-in">
                {/* User Info */}
                <div className="px-4 py-2 border-b border-black/5 mb-1">
                  <p className="text-sm font-semibold text-base-content truncate">{user?.name || 'User'}</p>
                  <p className="text-xs text-base-content/40 truncate">{user?.email}</p>
                </div>
                {/* Nav Links in dropdown (mobile) */}
                {navLinks.map(({ name, path, icon: Icon }) => (
                  <NavLink
                    key={path}
                    to={path}
                    onClick={() => setUserMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-4 py-2 text-sm transition-colors ${
                        isActive
                          ? 'text-primary bg-primary/10'
                          : 'text-base-content/60 hover:text-base-content hover:bg-white/5'
                      }`
                    }
                  >
                    <Icon size={15} />
                    {name}
                  </NavLink>
                ))}
                <div className="border-t border-white/5 mt-1 pt-1">
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2.5 px-4 py-2 text-sm text-error/80 hover:text-error hover:bg-error/10 transition-colors w-full text-left"
                  >
                    <LogOut size={15} />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden icon-btn w-9 h-9"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {/* ── Mobile Nav Drawer ─────────────────────────── */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex" onClick={() => setMobileOpen(false)}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <div
            className="relative flex flex-col w-64 solid-card border-r border-black/5 h-full pt-4"
            onClick={e => e.stopPropagation()}
          >
            {/* Logo */}
            <div className="flex items-center gap-2.5 px-5 pb-4 border-b border-white/5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                <Sparkles size={15} className="text-white" />
              </div>
              <span className="text-sm font-black text-base-content">StudyAI</span>
            </div>
            {/* Links */}
            <nav className="flex-1 px-3 py-4 space-y-0.5">
              {navLinks.map(({ name, path, icon: Icon }) => (
                <NavLink
                  key={path}
                  to={path}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-primary/15 text-primary'
                        : 'text-base-content/55 hover:text-base-content hover:bg-white/5'
                    }`
                  }
                >
                  <Icon size={17} />
                  {name}
                </NavLink>
              ))}
            </nav>
            {/* Logout */}
            <div className="px-3 py-4 border-t border-white/5">
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-error/80 hover:text-error hover:bg-error/10 transition-colors w-full"
              >
                <LogOut size={16} />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Main Content ──────────────────────────────── */}
      <main className="flex-1 p-4 md:p-8">
        <div className="max-w-6xl mx-auto page-enter">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

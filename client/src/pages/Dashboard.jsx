import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../api/client';
import { 
  BookOpen, CheckCircle, Clock, ListTodo, Sparkles, 
  TrendingUp, Target, Brain, Plus, LayoutDashboard, CheckSquare 
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-card px-4 py-3 text-sm border-white/10">
        <p className="text-base-content/60 text-[10px] uppercase font-bold tracking-widest mb-1">{label}</p>
        <p className="font-black text-primary text-base">{payload[0].value}h studied</p>
      </div>
    );
  }
  return null;
};

const StatCard = ({ title, value, icon: Icon, color, bg, delay }) => (
  <div className="stat-card reveal" style={{ animationDelay: `${delay}ms` }}>
    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${bg} ${color}`}>
      <Icon size={24} />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-xs font-bold text-base-content/40 uppercase tracking-widest">{title}</p>
      <h4 className="text-2xl font-black text-base-content tracking-tight">{value}</h4>
    </div>
  </div>
);

export const Dashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState({ 
    totalTasks: 0, 
    completedTasks: 0, 
    pendingTasks: 0, 
    weeklyStudy: [],
    recentTasks: [],
    subjectBreakdown: []
  });
  const [motivation, setMotivation] = useState('');
  const [loadingMotivation, setLoadingMotivation] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchDashboard(); }, []);

  // Reveal animation observer
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.1 });

    const elements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
    elements.forEach(el => observer.observe(el));

    return () => observer.disconnect();
  }, [loading, data]);

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/dashboard/summary');
      setData(res.data);
    } catch {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const fetchMotivation = async () => {
    setLoadingMotivation(true);
    try {
      const totalHours = (data.weeklyStudy || []).reduce((a, b) => a + b.hours, 0);
      const res = await api.post('/ai/motivate', {
        userName: user?.name,
        completedTasks: data.completedTasks,
        studyHours: totalHours.toFixed(1),
        pendingTasks: data.pendingTasks
      });
      setMotivation(res.data.message);
    } catch (err) {
      toast.error('AI motivation currently unavailable');
    } finally {
      setLoadingMotivation(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center spin-slow">
          <Sparkles size={20} className="text-white" />
        </div>
      </div>
    );
  }

  const totalHours = (data.weeklyStudy || []).reduce((a, b) => a + b.hours, 0);
  const completionRate = data.totalTasks > 0 
    ? Math.round((data.completedTasks / data.totalTasks) * 100)
    : 0;

  const stats = [
    { title: 'Total Tasks', value: data.totalTasks, icon: ListTodo, color: 'text-primary', bg: 'bg-primary/10', delay: 100 },
    { title: 'Completed', value: data.completedTasks, icon: CheckCircle, color: 'text-success', bg: 'bg-success/10', delay: 200 },
    { title: 'Study Time', value: `${totalHours.toFixed(1)}h`, icon: Clock, color: 'text-warning', bg: 'bg-warning/10', delay: 300 },
    { title: 'Productivity', value: `${completionRate}%`, icon: Target, color: 'text-accent', bg: 'bg-accent/10', delay: 400 },
  ];

  return (
    <div className="space-y-8 page-enter">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-base-content tracking-tight">Student Workspace</h1>
          <p className="text-sm text-base-content/50">Welcome back, {user?.name?.split(' ')[0] || 'User'}! Here's your study overview.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={fetchMotivation}
            disabled={loadingMotivation}
            className="btn btn-sm h-10 px-5 btn-gradient rounded-xl text-white gap-2"
          >
            {loadingMotivation ? <span className="loading loading-spinner loading-xs" /> : <Sparkles size={16} />}
            AI Motivate
          </button>
        </div>
      </div>

      {/* AI Motivation Section */}
      <div className="glass-card p-6 border-primary/10 relative overflow-hidden group slide-left">
        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
          <Brain size={120} />
        </div>
        <div className="relative z-10 flex items-start gap-5">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center flex-shrink-0">
            <Sparkles className="text-primary" size={24} />
          </div>
          <div>
            <h3 className="text-xs font-black text-primary uppercase tracking-widest mb-1.5">AI Insights</h3>
            {loadingMotivation ? (
              <div className="flex gap-1.5 py-2">
                <div className="typing-dot" />
                <div className="typing-dot" />
                <div className="typing-dot" />
              </div>
            ) : (
              <p className="text-base font-medium text-base-content/80 italic leading-relaxed max-w-3xl">
                {motivation || "Click 'AI Motivate' to get personalized study advice based on your current progress!"}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Stat Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((s, i) => <StatCard key={i} {...s} />)}
      </div>

      {/* Main Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Weekly Progress Chart */}
        <div className="lg:col-span-2 glass-card p-8 reveal" style={{ transitionDelay: '0.5s' }}>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-lg font-bold text-base-content">Weekly Performance</h2>
              <p className="text-xs text-base-content/40 font-medium">Study hours over the last 7 days</p>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-base-200/50 border border-white/5">
              <TrendingUp size={14} className="text-success" />
              <span className="text-[11px] font-bold text-success uppercase">Improving</span>
            </div>
          </div>
          
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.weeklyStudy || []} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="oklch(62% 0.22 264)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="oklch(62% 0.22 264)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(100% 0 0 / 0.05)" vertical={false} />
                <XAxis 
                  dataKey="date" 
                  tickFormatter={(d) => new Date(d + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short' })}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'oklch(100% 0 0 / 0.3)', fontSize: 11, fontWeight: 600 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'oklch(100% 0 0 / 0.3)', fontSize: 11, fontWeight: 600 }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area 
                  type="monotone" 
                  dataKey="hours" 
                  stroke="oklch(62% 0.22 264)" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorHours)" 
                  animationDuration={2000}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Circular Progress Section */}
        <div className="glass-card p-8 flex flex-col items-center justify-between reveal" style={{ transitionDelay: '0.6s' }}>
          <div className="w-full">
            <h2 className="text-lg font-bold text-base-content">Goal Progress</h2>
            <p className="text-xs text-base-content/40 font-medium">Task completion rate</p>
          </div>

          <div className="relative w-48 h-48 my-6">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50" cy="50" r="40"
                fill="transparent"
                stroke="oklch(100% 0 0 / 0.05)"
                strokeWidth="8"
              />
              <circle
                cx="50" cy="50" r="40"
                fill="transparent"
                stroke="oklch(62% 0.22 264)"
                strokeWidth="8"
                strokeDasharray={`${completionRate * 2.51}, 251.2`}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-black text-base-content">{completionRate}%</span>
              <span className="text-[10px] font-bold text-base-content/30 uppercase tracking-widest mt-1">Completed</span>
            </div>
          </div>

          <div className="w-full space-y-4">
            <div className="flex justify-between items-center p-3 rounded-xl bg-base-200/50 border border-white/5">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_oklch(62%_0.22_264)]" />
                <span className="text-xs font-bold text-base-content/70">Done Tasks</span>
              </div>
              <span className="text-sm font-black">{data.completedTasks}</span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-xl bg-base-200/50 border border-white/5">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-base-content/20" />
                <span className="text-xs font-bold text-base-content/70">Remaining</span>
              </div>
              <span className="text-sm font-black">{data.pendingTasks}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Tasks & Subject Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pb-8">
        {/* Recent Tasks */}
        <div className="glass-card p-6 reveal" style={{ transitionDelay: '0.7s' }}>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-base-content">Upcoming Tasks</h2>
            <Link to="/tasks" className="text-xs font-bold text-primary hover:underline">View All</Link>
          </div>
          <div className="space-y-3">
            {data.recentTasks?.length > 0 ? (
              data.recentTasks.map((task) => (
                <div key={task._id} className="flex items-center justify-between p-3.5 rounded-xl bg-base-200/30 border border-white/5 group hover:border-primary/20 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="w-1.5 h-8 rounded-full" style={{ backgroundColor: task.subjectId?.color || 'var(--color-primary)' }} />
                    <div>
                      <p className="text-sm font-bold text-base-content leading-tight">{task.title}</p>
                      <p className="text-[11px] font-semibold text-base-content/30 uppercase tracking-wider">{task.subjectId?.name || 'No Subject'}</p>
                    </div>
                  </div>
                  {task.deadline && (
                    <div className="text-right">
                      <p className="text-[11px] font-black text-base-content/40 uppercase tracking-tighter">Deadline</p>
                      <p className="text-xs font-bold text-primary">{new Date(task.deadline).toLocaleDateString()}</p>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="py-12 flex flex-col items-center justify-center text-center px-4">
                <div className="w-12 h-12 rounded-2xl bg-base-200 flex items-center justify-center mb-3">
                  <CheckSquare size={20} className="text-base-content/20" />
                </div>
                <p className="text-sm font-bold text-base-content/40">No pending tasks!</p>
                <p className="text-xs text-base-content/25 mt-1">Great job staying on top of your studies.</p>
              </div>
            )}
          </div>
        </div>

        {/* Subject Breakdown */}
        <div className="glass-card p-6 reveal" style={{ transitionDelay: '0.8s' }}>
          <h2 className="text-lg font-bold text-base-content mb-6">Subject Breakdown</h2>
          <div className="space-y-5">
            {data.subjectBreakdown?.length > 0 ? (
              data.subjectBreakdown.map((item, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="flex justify-between items-center px-1">
                    <span className="text-sm font-bold text-base-content">{item.name}</span>
                    <span className="text-xs font-black text-base-content/50">{item.hours.toFixed(1)}h</span>
                  </div>
                  <div className="h-2 w-full bg-base-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-1000"
                      style={{ 
                        width: `${Math.min((item.hours / Math.max(...data.subjectBreakdown.map(s => s.hours))) * 100, 100)}%`,
                        backgroundColor: item.color 
                      }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <div className="py-12 flex flex-col items-center justify-center text-center px-4">
                <div className="w-12 h-12 rounded-2xl bg-base-200 flex items-center justify-center mb-3">
                  <BookOpen size={20} className="text-base-content/20" />
                </div>
                <p className="text-sm font-bold text-base-content/40">No study data yet.</p>
                <p className="text-xs text-base-content/25 mt-1">Log your first study session to see analytics.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

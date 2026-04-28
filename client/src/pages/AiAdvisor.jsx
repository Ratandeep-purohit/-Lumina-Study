import { useState } from 'react';
import api from '../api/client';
import toast from 'react-hot-toast';
import {
  Sparkles, Send, BookOpen, Zap, ChevronDown, ChevronRight,
  Clock, Target, Brain, Lightbulb, BarChart3, Loader2
} from 'lucide-react';

const PlanDay = ({ day }) => {
  const [open, setOpen] = useState(day.day <= 2);
  return (
    <div className="border border-white/5 rounded-2xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-4 px-5 py-4 hover:bg-white/3 transition-colors text-left"
      >
        <span className="w-8 h-8 rounded-xl bg-primary/15 text-primary text-sm font-black flex items-center justify-center flex-shrink-0">
          {day.day}
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-base-content">{day.topic}</p>
          <p className="text-[11px] text-base-content/40 font-medium">{day.duration}</p>
        </div>
        {open
          ? <ChevronDown size={15} className="text-base-content/30 flex-shrink-0" />
          : <ChevronRight size={15} className="text-base-content/30 flex-shrink-0" />
        }
      </button>
      {open && (
        <div className="px-5 pb-5 pt-1 space-y-4 border-t border-white/5 bg-base-200/20">
          <div className="pt-3">
            <p className="text-[10px] font-black text-base-content/40 uppercase tracking-widest mb-3">Study Tasks</p>
            <ul className="space-y-2">
              {(day.tasks || []).map((t, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-base-content/70">
                  <span className="text-primary font-black mt-0.5 flex-shrink-0">›</span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
          {day.resources?.length > 0 && (
            <div>
              <p className="text-[10px] font-black text-base-content/40 uppercase tracking-widest mb-3">Resources</p>
              <ul className="space-y-1.5">
                {day.resources.map((r, i) => (
                  <li key={i} className="text-xs text-accent flex items-center gap-2">
                    <BookOpen size={11} className="flex-shrink-0" />{r}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const AiAdvisor = () => {
  const [tab, setTab] = useState('plan');
  const [subject, setSubject] = useState('');
  const [goal, setGoal] = useState('');
  const [hoursPerDay, setHoursPerDay] = useState('2');
  const [daysAvailable, setDaysAvailable] = useState('7');
  const [plan, setPlan] = useState(null);
  const [loadingPlan, setLoadingPlan] = useState(false);
  const [taskInput, setTaskInput] = useState('');
  const [taskContext, setTaskContext] = useState('');
  const [breakdown, setBreakdown] = useState(null);
  const [loadingBreakdown, setLoadingBreakdown] = useState(false);

  const generatePlan = async (e) => {
    e.preventDefault();
    if (!subject.trim()) return;
    setLoadingPlan(true); setPlan(null);
    try {
      const res = await api.post('/ai/study-plan', {
        subject: subject.trim(), goal: goal.trim(),
        hoursPerDay: parseFloat(hoursPerDay),
        daysAvailable: parseInt(daysAvailable),
      });
      setPlan(res.data);
      toast.success('Study plan generated!');
    } catch { toast.error('AI unavailable. Check AI_API_KEY in .env'); }
    finally { setLoadingPlan(false); }
  };

  const generateBreakdown = async (e) => {
    e.preventDefault();
    if (!taskInput.trim()) return;
    setLoadingBreakdown(true); setBreakdown(null);
    try {
      const res = await api.post('/ai/task-breakdown', {
        task: taskInput.trim(), context: taskContext.trim(),
      });
      setBreakdown(res.data);
      toast.success('Task breakdown ready!');
    } catch { toast.error('AI unavailable. Check AI_API_KEY in .env'); }
    finally { setLoadingBreakdown(false); }
  };

  const tabs = [
    { key: 'plan', label: 'Study Plan', icon: BookOpen },
    { key: 'breakdown', label: 'Task Breakdown', icon: Zap },
  ];

  return (
    <div className="space-y-8 page-enter">
      {/* Header */}
      <div className="flex items-center gap-5">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg glow-primary">
          <Brain size={28} className="text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-black text-base-content tracking-tight">AI Advisor</h1>
          <p className="text-sm text-base-content/50">Powered by Advanced Intelligence Model</p>
        </div>
      </div>

      {/* Info Banner */}
      <div className="glass-card p-5 border-primary/15 flex items-start gap-4">
        <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
          <Sparkles size={17} className="text-primary" />
        </div>
        <div>
          <p className="text-sm font-semibold text-base-content mb-1">Advanced AI Integration</p>
          <p className="text-xs text-base-content/55 leading-relaxed">
            Add <code className="bg-base-200 px-1.5 py-0.5 rounded-md text-primary font-mono">AI_API_KEY=your_key</code> to
            your backend <code className="bg-base-200 px-1.5 py-0.5 rounded-md font-mono">.env</code> to activate all AI features.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1.5 bg-base-200/60 rounded-2xl p-1.5 w-fit">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
              tab === key
                ? 'bg-gradient-to-r from-primary to-secondary text-white shadow-lg'
                : 'text-base-content/45 hover:text-base-content'
            }`}
          >
            <Icon size={15} />{label}
          </button>
        ))}
      </div>

      {/* ── Study Plan Tab ── */}
      {tab === 'plan' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Form */}
          <div className="lg:col-span-2">
            <div className="glass-card p-7">
              <h2 className="text-base font-black text-base-content mb-5 flex items-center gap-2">
                <BarChart3 size={18} className="text-primary" /> Generate Study Plan
              </h2>
              <form onSubmit={generatePlan} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-base-content/40 uppercase tracking-widest mb-2">Subject / Topic *</label>
                  <input
                    type="text" placeholder="e.g. Machine Learning, Calculus..."
                    className="input input-bordered w-full text-sm bg-base-200/50"
                    value={subject} onChange={e => setSubject(e.target.value)} required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-base-content/40 uppercase tracking-widest mb-2">Goal</label>
                  <input
                    type="text" placeholder="e.g. Pass my exam next month..."
                    className="input input-bordered w-full text-sm bg-base-200/50"
                    value={goal} onChange={e => setGoal(e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-base-content/40 uppercase tracking-widest mb-2">Hours/Day</label>
                    <select className="select select-bordered w-full text-sm bg-base-200/50"
                      value={hoursPerDay} onChange={e => setHoursPerDay(e.target.value)}>
                      {[1, 1.5, 2, 3, 4, 5, 6].map(h => (
                        <option key={h} value={h}>{h} {h === 1 ? 'hour' : 'hours'}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-base-content/40 uppercase tracking-widest mb-2">Days</label>
                    <select className="select select-bordered w-full text-sm bg-base-200/50"
                      value={daysAvailable} onChange={e => setDaysAvailable(e.target.value)}>
                      {[3, 5, 7, 10, 14, 21, 30].map(d => (
                        <option key={d} value={d}>{d} days</option>
                      ))}
                    </select>
                  </div>
                </div>
                <button type="submit" className="btn btn-gradient w-full gap-2 text-white" disabled={loadingPlan}>
                  {loadingPlan
                    ? <><Loader2 size={17} className="animate-spin" /> Generating Plan...</>
                    : <><Send size={16} /> Generate Study Plan</>
                  }
                </button>
              </form>
            </div>
          </div>

          {/* Plan Result */}
          <div className="lg:col-span-3 space-y-5">
            {loadingPlan && (
              <div className="glass-card p-16 flex flex-col items-center gap-4">
                <div className="flex gap-2">
                  <div className="typing-dot" /><div className="typing-dot" /><div className="typing-dot" />
                </div>
                <p className="text-sm text-base-content/50 font-medium">AI is crafting your plan…</p>
              </div>
            )}
            {plan && !loadingPlan && (
              <>
                <div className="glass-card p-6 border-primary/15">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Target size={18} className="text-primary" />
                    </div>
                    <div>
                      <p className="text-xs font-black text-primary uppercase tracking-widest mb-2">Plan Overview</p>
                      <p className="text-sm text-base-content/80 leading-relaxed">{plan.overview}</p>
                      {plan.totalHours && (
                        <p className="text-xs text-base-content/50 mt-2 flex items-center gap-1">
                          <Clock size={11} />Total commitment: <span className="font-bold text-base-content">{plan.totalHours} hours</span>
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                {plan.days?.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-black text-base-content/40 uppercase tracking-widest px-1">Day-by-Day Plan</h3>
                    {plan.days.map((day, i) => <PlanDay key={i} day={day} />)}
                  </div>
                )}
                {plan.tips?.length > 0 && (
                  <div className="glass-card p-6">
                    <p className="text-xs font-black text-base-content/40 uppercase tracking-widest mb-4 flex items-center gap-2">
                      <Lightbulb size={13} /> Pro Tips
                    </p>
                    <ul className="space-y-2.5">
                      {plan.tips.map((tip, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm text-base-content/70">
                          <span className="text-primary font-black flex-shrink-0">✦</span>{tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}
            {!plan && !loadingPlan && (
              <div className="glass-card p-20 flex flex-col items-center gap-4 text-center">
                <Brain size={56} className="text-base-content/5" />
                <p className="text-base-content/35 font-medium text-sm">Your AI study plan will appear here</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Task Breakdown Tab ── */}
      {tab === 'breakdown' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-2">
            <div className="glass-card p-7">
              <h2 className="text-base font-black text-base-content mb-5 flex items-center gap-2">
                <Zap size={18} className="text-secondary" /> Break Down a Task
              </h2>
              <form onSubmit={generateBreakdown} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-base-content/40 uppercase tracking-widest mb-2">Task *</label>
                  <input
                    type="text" placeholder="e.g. Write research paper on AI..."
                    className="input input-bordered w-full text-sm bg-base-200/50"
                    value={taskInput} onChange={e => setTaskInput(e.target.value)} required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-base-content/40 uppercase tracking-widest mb-2">Context</label>
                  <textarea
                    placeholder="Deadline, skill level, requirements..."
                    className="textarea textarea-bordered w-full text-sm resize-none bg-base-200/50"
                    rows={3} value={taskContext} onChange={e => setTaskContext(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn-gradient w-full gap-2 text-white" disabled={loadingBreakdown}>
                  {loadingBreakdown
                    ? <><Loader2 size={17} className="animate-spin" /> Analyzing task...</>
                    : <><Zap size={16} /> Break It Down</>
                  }
                </button>
              </form>
            </div>
          </div>

          <div className="lg:col-span-3">
            {loadingBreakdown && (
              <div className="glass-card p-16 flex flex-col items-center gap-4">
                <div className="flex gap-2">
                  <div className="typing-dot" /><div className="typing-dot" /><div className="typing-dot" />
                </div>
                <p className="text-sm text-base-content/50 font-medium">AI is analyzing your task…</p>
              </div>
            )}
            {breakdown && !loadingBreakdown && (
              <div className="glass-card p-6 space-y-5">
                <h3 className="text-xs font-black text-base-content/40 uppercase tracking-widest">Subtasks</h3>
                <div className="space-y-2.5">
                  {(breakdown.subtasks || []).map((st, i) => (
                    <div key={i} className="flex items-start gap-4 p-4 bg-base-200/40 rounded-xl border border-white/5">
                      <span className="w-7 h-7 rounded-xl bg-primary/15 text-primary text-xs font-black flex items-center justify-center flex-shrink-0">{i + 1}</span>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-base-content">{st.title}</p>
                        <div className="flex items-center gap-3 mt-2">
                          <span className="text-[11px] text-base-content/40 flex items-center gap-1"><Clock size={10} />{st.duration}</span>
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                            st.priority === 'high' ? 'priority-high' : st.priority === 'low' ? 'priority-low' : 'priority-medium'
                          }`}>{st.priority}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                {breakdown.estimatedTotal && (
                  <div className="flex items-center gap-2 text-sm pt-2 border-t border-white/5">
                    <Clock size={15} className="text-base-content/40" />
                    <span className="text-base-content/50">Total estimated:</span>
                    <span className="font-black text-base-content">{breakdown.estimatedTotal}</span>
                  </div>
                )}
                {breakdown.advice && (
                  <p className="text-xs text-primary/80 italic flex items-start gap-2 pt-2 border-t border-white/5">
                    <Sparkles size={12} className="flex-shrink-0 mt-0.5" />{breakdown.advice}
                  </p>
                )}
              </div>
            )}
            {!breakdown && !loadingBreakdown && (
              <div className="glass-card p-20 flex flex-col items-center gap-4 text-center">
                <Zap size={56} className="text-base-content/5" />
                <p className="text-base-content/35 font-medium text-sm">Task breakdown will appear here</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

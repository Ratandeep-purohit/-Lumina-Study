import { useState, useEffect } from 'react';
import api from '../api/client';
import toast from 'react-hot-toast';
import { format, isPast, isToday } from 'date-fns';
import {
  Trash2, Plus, CheckCircle, Circle, Clock,
  ListTodo, Sparkles, X, Filter, AlertCircle
} from 'lucide-react';

const PriorityBadge = ({ p }) => {
  const cls = { high: 'priority-high', medium: 'priority-medium', low: 'priority-low' };
  return <span className={cls[p]}>{p}</span>;
};

export const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [deadline, setDeadline] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [filter, setFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [aiLoadingId, setAiLoadingId] = useState(null);
  const [aiBreakdown, setAiBreakdown] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get('/tasks').then(r => setTasks(r.data)),
      api.get('/subjects').then(r => setSubjects(r.data))
    ]).catch(() => toast.error('Failed to load data'))
      .finally(() => setLoading(false));
  }, []);

  const addTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      const res = await api.post('/tasks', {
        title: title.trim(), description: description.trim(),
        priority, deadline: deadline || undefined,
        subjectId: subjectId || undefined
      });
      setTasks([res.data, ...tasks]);
      setTitle(''); setDescription(''); setDeadline('');
      setPriority('medium'); setSubjectId('');
      setShowForm(false);
      toast.success('Task added!');
    } catch { toast.error('Failed to add task'); }
  };

  const toggleStatus = async (task) => {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    try {
      const res = await api.put(`/tasks/${task._id}`, { status: newStatus });
      setTasks(tasks.map(t => t._id === task._id ? res.data : t));
    } catch { toast.error('Failed to update task'); }
  };

  const deleteTask = async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      setTasks(tasks.filter(t => t._id !== id));
      toast.success('Task deleted');
    } catch { toast.error('Failed to delete task'); }
  };

  const breakdownWithAI = async (task) => {
    setAiLoadingId(task._id);
    try {
      const res = await api.post('/ai/task-breakdown', { task: task.title, context: task.description });
      setAiBreakdown({ taskId: task._id, taskTitle: task.title, data: res.data });
    } catch { toast.error('AI unavailable. Check your GEMINI_API_KEY.'); }
    finally { setAiLoadingId(null); }
  };

  const filtered = tasks.filter(t => {
    if (filter === 'pending') return t.status === 'pending';
    if (filter === 'completed') return t.status === 'completed';
    if (filter === 'high') return t.priority === 'high' && t.status !== 'completed';
    return true;
  });

  const counts = {
    all: tasks.length,
    pending: tasks.filter(t => t.status === 'pending').length,
    completed: tasks.filter(t => t.status === 'completed').length,
    high: tasks.filter(t => t.priority === 'high' && t.status !== 'completed').length,
  };

  return (
    <div className="space-y-8 page-enter">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-base-content tracking-tight">Task Manager</h1>
          <p className="text-sm text-base-content/50">Manage assignments with AI-powered breakdown</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn btn-gradient h-10 px-6 rounded-xl text-white gap-2 self-start md:self-auto"
        >
          <Plus size={16} />
          New Task
        </button>
      </div>

      {/* Add Task Form */}
      {showForm && (
        <div className="glass-card p-6 border-primary/15 slide-left">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-bold text-base-content">Create New Task</h2>
            <button onClick={() => setShowForm(false)} className="icon-btn"><X size={16} /></button>
          </div>
          <form onSubmit={addTask} className="space-y-4">
            <input
              type="text" placeholder="Task title *"
              className="input input-bordered w-full text-sm bg-base-200/50"
              value={title} onChange={e => setTitle(e.target.value)}
              required autoFocus
            />
            <textarea
              placeholder="Description (optional)"
              className="textarea textarea-bordered w-full text-sm resize-none bg-base-200/50"
              rows={2} value={description}
              onChange={e => setDescription(e.target.value)}
            />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <select
                className="select select-bordered text-sm bg-base-200/50"
                value={priority} onChange={e => setPriority(e.target.value)}
              >
                <option value="low">🟢 Low</option>
                <option value="medium">🟡 Medium</option>
                <option value="high">🔴 High</option>
              </select>
              <input
                type="date" className="input input-bordered text-sm bg-base-200/50"
                value={deadline} onChange={e => setDeadline(e.target.value)}
              />
              <select
                className="select select-bordered text-sm bg-base-200/50"
                value={subjectId} onChange={e => setSubjectId(e.target.value)}
              >
                <option value="">No Subject</option>
                {subjects.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
              </select>
              <button type="submit" className="btn btn-primary">Add Task</button>
            </div>
          </form>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex gap-2 flex-wrap">
        {[
          { key: 'all', label: 'All Tasks' },
          { key: 'pending', label: 'Pending' },
          { key: 'high', label: '🔴 High Priority' },
          { key: 'completed', label: 'Completed' },
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
              filter === key
                ? 'bg-primary/15 text-primary border border-primary/25'
                : 'text-base-content/50 border border-white/5 hover:border-white/10 hover:text-base-content'
            }`}
          >
            {label}
            <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-black ${filter === key ? 'bg-primary/20' : 'bg-base-200'}`}>
              {counts[key]}
            </span>
          </button>
        ))}
      </div>

      {/* Task List */}
      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16"><span className="loading loading-spinner text-primary loading-md" /></div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center py-20 text-base-content/30">
            <ListTodo size={48} className="mb-4 opacity-30" />
            <p className="text-sm font-medium">{filter === 'all' ? 'No tasks yet' : `No ${filter} tasks`}</p>
            <p className="text-xs mt-1 opacity-70">
              {filter === 'all' ? 'Add your first task above' : 'Try a different filter'}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-white/5">
            {filtered.map(task => {
              const isOverdue = task.deadline
                && isPast(new Date(task.deadline))
                && task.status !== 'completed'
                && !isToday(new Date(task.deadline));
              return (
                <li key={task._id}
                  className={`flex items-start gap-4 px-6 py-4 hover:bg-white/3 transition-colors group ${task.status === 'completed' ? 'opacity-55' : ''}`}
                >
                  <button
                    onClick={() => toggleStatus(task)}
                    className={`flex-shrink-0 mt-0.5 transition-all ${task.status === 'completed' ? 'text-success' : 'text-base-content/15 hover:text-primary'}`}
                  >
                    {task.status === 'completed' ? <CheckCircle size={22} /> : <Circle size={22} />}
                  </button>

                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-semibold ${task.status === 'completed' ? 'line-through text-base-content/40' : 'text-base-content'}`}>
                      {task.title}
                    </p>
                    {task.description && (
                      <p className="text-xs text-base-content/40 mt-0.5 truncate">{task.description}</p>
                    )}
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      <PriorityBadge p={task.priority} />
                      {task.deadline && (
                        <span className={`flex items-center gap-1 text-[11px] font-semibold ${isOverdue ? 'text-error' : 'text-base-content/35'}`}>
                          {isOverdue && <AlertCircle size={10} />}
                          <Clock size={10} />
                          {format(new Date(task.deadline + 'T00:00:00'), 'MMM d, yyyy')}
                          {isOverdue && ' · Overdue'}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                    {task.status !== 'completed' && (
                      <button
                        onClick={() => breakdownWithAI(task)}
                        disabled={aiLoadingId === task._id}
                        className="icon-btn text-primary/60 hover:text-primary hover:bg-primary/10"
                        title="AI Breakdown"
                      >
                        {aiLoadingId === task._id
                          ? <span className="loading loading-spinner loading-xs" />
                          : <Sparkles size={15} />}
                      </button>
                    )}
                    <button
                      onClick={() => deleteTask(task._id)}
                      className="icon-btn text-base-content/20 hover:text-error hover:bg-error/10"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* AI Breakdown Modal */}
      {aiBreakdown && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setAiBreakdown(null)} />
          <div className="relative w-full max-w-lg glass-card p-8 fade-in">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-2xl bg-primary/15 flex items-center justify-center">
                <Sparkles size={18} className="text-primary" />
              </div>
              <div>
                <h3 className="font-black text-base-content">AI Task Breakdown</h3>
                <p className="text-xs text-base-content/40 italic truncate max-w-xs">"{aiBreakdown.taskTitle}"</p>
              </div>
              <button className="ml-auto icon-btn" onClick={() => setAiBreakdown(null)}><X size={16} /></button>
            </div>

            <div className="space-y-2 mb-5 max-h-72 overflow-y-auto pr-1">
              {(aiBreakdown.data.subtasks || []).map((st, i) => (
                <div key={i} className="flex items-start gap-3 p-4 bg-base-200/40 rounded-xl border border-white/5">
                  <span className="w-6 h-6 rounded-full bg-primary/20 text-primary text-[10px] font-black flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</span>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-base-content">{st.title}</p>
                    <div className="flex gap-2 mt-1.5">
                      <span className="text-[10px] text-base-content/40"><Clock size={9} className="inline mr-1" />{st.duration}</span>
                      <PriorityBadge p={st.priority || 'medium'} />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {aiBreakdown.data.estimatedTotal && (
              <p className="text-xs text-base-content/50 mb-3">⏱ Total: <span className="font-bold text-base-content">{aiBreakdown.data.estimatedTotal}</span></p>
            )}
            {aiBreakdown.data.advice && (
              <p className="text-xs text-primary/80 italic border-t border-white/5 pt-4">💡 {aiBreakdown.data.advice}</p>
            )}

            <button className="btn btn-sm btn-ghost mt-5 w-full" onClick={() => setAiBreakdown(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
};

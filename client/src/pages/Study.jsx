import { useState, useEffect, useRef } from 'react';
import api from '../api/client';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { Play, Square, Save, Clock, Plus, Trash2 } from 'lucide-react';

const MODES = [
  { label: 'Focus', seconds: 25 * 60 },
  { label: 'Short Break', seconds: 5 * 60 },
  { label: 'Long Break', seconds: 15 * 60 },
];

const fmt = (s) => {
  const m = Math.floor(s / 60).toString().padStart(2, '0');
  const sec = (s % 60).toString().padStart(2, '0');
  return `${m}:${sec}`;
};

export const Study = () => {
  const [logs, setLogs] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(true);

  // Pomodoro
  const [modeIdx, setModeIdx] = useState(0);
  const [time, setTime] = useState(MODES[0].seconds);
  const [isActive, setIsActive] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const timerRef = useRef(null);

  // Manual
  const [manualHours, setManualHours] = useState('');
  const [manualNote, setManualNote] = useState('');
  const [savingManual, setSavingManual] = useState(false);

  useEffect(() => { fetchLogs(); }, []);

  // Sync time when mode changes
  useEffect(() => {
    if (!isActive) setTime(MODES[modeIdx].seconds);
  }, [modeIdx]);

  // Tab title
  useEffect(() => {
    if (isActive) document.title = `${fmt(time)} – Study Timer`;
    else document.title = 'StudyAI – Smart Study Planner';
    return () => { document.title = 'StudyAI – Smart Study Planner'; };
  }, [isActive, time]);

  const fetchLogs = async () => {
    try {
      const res = await api.get('/study-logs');
      setLogs(res.data);
    } catch {
      toast.error('Failed to load logs');
    } finally {
      setLoadingLogs(false);
    }
  };

  const handleStart = () => {
    if (isActive) return;
    setIsActive(true);
    const startElapsed = elapsed;
    timerRef.current = setInterval(() => {
      setTime(t => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          setIsActive(false);
          toast.success(modeIdx === 0 ? '🎉 Focus session done!' : '✅ Break done!');
          return 0;
        }
        return t - 1;
      });
      setElapsed(e => e + 1);
    }, 1000);
  };

  const handleStop = () => {
    setIsActive(false);
    clearInterval(timerRef.current);
  };

  const handleReset = () => {
    handleStop();
    setTime(MODES[modeIdx].seconds);
    setElapsed(0);
  };

  const saveTimerLog = async () => {
    if (elapsed < 60) {
      toast.error('Study for at least 1 minute to save');
      return;
    }
    const hours = parseFloat((elapsed / 3600).toFixed(3));
    await saveLog(hours);
    handleReset();
  };

  const saveManualLog = async (e) => {
    e.preventDefault();
    const h = parseFloat(manualHours);
    if (!h || h <= 0) return;
    setSavingManual(true);
    await saveLog(h);
    setManualHours('');
    setManualNote('');
    setSavingManual(false);
  };

  const saveLog = async (hours) => {
    try {
      await api.post('/study-logs', { date: new Date().toISOString(), hours });
      fetchLogs();
      toast.success('Session saved!');
    } catch {
      toast.error('Failed to save session');
    }
  };

  const deleteLog = async (id) => {
    try {
      await api.delete(`/study-logs/${id}`);
      setLogs(logs.filter(l => l._id !== id));
      toast.success('Log deleted');
    } catch {
      toast.error('Failed to delete log');
    }
  };

  const totalSeconds = MODES[modeIdx].seconds;
  const progress = ((totalSeconds - time) / totalSeconds) * 100;
  const circumference = 2 * Math.PI * 52;

  const weekTotal = logs
    .filter(l => {
      const d = new Date(l.date);
      const now = new Date();
      const diff = (now - d) / (1000 * 60 * 60 * 24);
      return diff <= 7;
    })
    .reduce((a, b) => a + b.hours, 0);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-base-content">Study Timer</h1>
        <p className="text-sm text-base-content/50 mt-0.5">Track your focus sessions and study hours</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {/* Pomodoro Timer */}
        <div className="solid-card p-6 md:col-span-3 flex flex-col items-center">
          {/* Mode tabs */}
          <div className="flex gap-1 bg-base-200/60 rounded-xl p-1 mb-8 w-full max-w-xs">
            {MODES.map((m, i) => (
              <button
                key={i}
                onClick={() => { handleReset(); setModeIdx(i); }}
                className={`flex-1 text-xs py-1.5 rounded-lg font-medium transition-all ${
                  modeIdx === i
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-base-content/50 hover:text-base-content'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* SVG Ring Timer */}
          <div className={`relative w-48 h-48 mb-8 ${isActive ? 'timer-pulse' : ''}`}>
            <svg className="w-48 h-48 -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="6" />
              <circle
                cx="60" cy="60" r="52"
                fill="none"
                stroke={modeIdx === 0 ? '#6366f1' : modeIdx === 1 ? '#10b981' : '#06b6d4'}
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={circumference - (progress / 100) * circumference}
                style={{ transition: 'stroke-dashoffset 0.8s linear' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-mono font-bold text-base-content tracking-wider">{fmt(time)}</span>
              <span className="text-xs text-base-content/40 mt-1">{MODES[modeIdx].label}</span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-3">
            {!isActive ? (
              <button
                id="timer-start"
                onClick={handleStart}
                disabled={time === 0}
                className="btn btn-primary btn-circle w-14 h-14"
              >
                <Play size={22} fill="currentColor" />
              </button>
            ) : (
              <button
                id="timer-stop"
                onClick={handleStop}
                className="btn btn-error btn-circle w-14 h-14"
              >
                <Square size={22} fill="currentColor" />
              </button>
            )}
            {elapsed > 0 && !isActive && (
              <button
                id="timer-save"
                onClick={saveTimerLog}
                className="btn btn-success btn-circle w-12 h-12"
                title="Save session"
              >
                <Save size={18} />
              </button>
            )}
            {(elapsed > 0 || time !== totalSeconds) && (
              <button
                onClick={handleReset}
                className="btn btn-ghost btn-circle w-10 h-10 text-base-content/40 hover:text-base-content text-xs font-semibold"
              >
                RST
              </button>
            )}
          </div>

          {elapsed > 0 && (
            <p className="text-xs text-base-content/40 mt-4">
              Elapsed: <span className="font-semibold text-base-content/60">{fmt(elapsed)}</span>
            </p>
          )}
        </div>

        {/* Manual + Stats */}
        <div className="md:col-span-2 space-y-4">
          {/* Stats */}
          <div className="solid-card p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-base-content/40 mb-4">This Week</h2>
            <div className="flex items-end gap-2">
              <span className="text-3xl font-bold text-base-content">{weekTotal.toFixed(1)}</span>
              <span className="text-base-content/50 text-sm mb-1">hours</span>
            </div>
            <div className="w-full bg-base-200/60 rounded-full h-1.5 mt-3">
              <div
                className="bg-primary h-1.5 rounded-full transition-all"
                style={{ width: `${Math.min((weekTotal / 40) * 100, 100)}%` }}
              />
            </div>
            <p className="text-[11px] text-base-content/30 mt-1.5">Goal: 40h/week</p>
          </div>

          {/* Manual Entry */}
          <div className="solid-card p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-base-content/40 mb-4">Log Manually</h2>
            <form onSubmit={saveManualLog} className="space-y-3">
              <div className="flex gap-2">
                <input
                  id="manual-hours"
                  type="number"
                  step="0.25"
                  min="0.25"
                  max="24"
                  placeholder="Hours (e.g. 1.5)"
                  className="input input-bordered input-sm flex-1 text-sm"
                  value={manualHours}
                  onChange={(e) => setManualHours(e.target.value)}
                  required
                />
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                  disabled={savingManual}
                >
                  {savingManual ? <span className="loading loading-spinner loading-xs" /> : <Plus size={16} />}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* History */}
      <div className="solid-card overflow-hidden">
        <div className="px-5 py-4 border-b border-base-200/60 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-base-content">Session History</h2>
          <span className="text-xs text-base-content/40">{logs.length} sessions</span>
        </div>
        {loadingLogs ? (
          <div className="flex justify-center py-8">
            <span className="loading loading-spinner text-primary" />
          </div>
        ) : logs.length === 0 ? (
          <div className="flex flex-col items-center py-12 text-base-content/30">
            <Clock size={36} className="mb-2 opacity-40" />
            <p className="text-sm">No sessions yet</p>
          </div>
        ) : (
          <ul className="divide-y divide-base-200/50">
            {logs.slice(0, 15).map((log) => (
              <li key={log._id} className="flex items-center gap-3 px-5 py-3 hover:bg-base-200/20 transition-colors">
                <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Clock size={13} className="text-primary" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-base-content">
                    {format(new Date(log.date), 'EEEE, MMM d, yyyy')}
                  </p>
                  <p className="text-xs text-base-content/40">{format(new Date(log.date), 'h:mm a')}</p>
                </div>
                <span className="text-sm font-bold text-primary">{log.hours}h</span>
                <button
                  onClick={() => deleteLog(log._id)}
                  className="icon-btn text-base-content/20 hover:text-error hover:bg-error/10"
                >
                  <Trash2 size={13} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

import { useState, useEffect } from 'react';
import api from '../api/client';
import toast from 'react-hot-toast';
import { Plus, Trash2, BookOpen, Palette, Loader2 } from 'lucide-react';

export const Subjects = () => {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [color, setColor] = useState('#6366f1');
  const [submitting, setSubmitting] = useState(false);

  const fetchSubjects = async () => {
    try {
      const res = await api.get('/subjects');
      setSubjects(res.data);
    } catch (err) {
      toast.error('Failed to fetch subjects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    try {
      const res = await api.post('/subjects', { name, color });
      setSubjects([...subjects, res.data]);
      setName('');
      toast.success('Subject added!');
    } catch (err) {
      toast.error('Failed to add subject');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/subjects/${id}`);
      setSubjects(subjects.filter(s => s._id !== id));
      toast.success('Subject removed');
    } catch (err) {
      toast.error('Failed to remove subject');
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <Loader2 className="animate-spin text-primary" size={32} />
    </div>
  );

  return (
    <div className="space-y-8 page-enter">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-base-content">Subject Management</h1>
          <p className="text-sm text-base-content/50">Organize your study material by academic subjects</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Add Form */}
        <div className="glass-card p-6 h-fit">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Plus size={18} className="text-primary" />
            Add New Subject
          </h2>
          <form onSubmit={handleAdd} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-base-content/50 uppercase tracking-wider mb-1.5">Subject Name</label>
              <input
                type="text"
                placeholder="e.g. Mathematics"
                className="input input-bordered w-full text-sm bg-base-200/50"
                value={name}
                onChange={e => setName(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-base-content/50 uppercase tracking-wider mb-1.5">Brand Color</label>
              <div className="flex gap-3 items-center">
                <input
                  type="color"
                  className="w-10 h-10 rounded-lg cursor-pointer bg-transparent border-none"
                  value={color}
                  onChange={e => setColor(e.target.value)}
                />
                <span className="text-sm font-mono text-base-content/40 uppercase">{color}</span>
              </div>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary w-full btn-sm h-10"
            >
              {submitting ? <Loader2 className="animate-spin" size={16} /> : 'Create Subject'}
            </button>
          </form>
        </div>

        {/* List */}
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          {subjects.length === 0 ? (
            <div className="col-span-full py-20 text-center glass-card">
              <BookOpen size={48} className="mx-auto text-base-content/10 mb-4" />
              <p className="text-base-content/40 font-medium">No subjects yet. Start by adding one!</p>
            </div>
          ) : (
            subjects.map(subject => (
              <div key={subject._id} className="glass-card p-5 flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-lg"
                    style={{ backgroundColor: subject.color }}
                  >
                    <BookOpen size={18} />
                  </div>
                  <div>
                    <h3 className="font-bold text-base-content">{subject.name}</h3>
                    <p className="text-xs text-base-content/40">Academic Module</p>
                  </div>
                </div>
                <button 
                  onClick={() => handleDelete(subject._id)}
                  className="icon-btn text-error/0 group-hover:text-error/60 transition-all"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

import { useState, useEffect } from 'react';
import api from '../api/client';
import toast from 'react-hot-toast';
import { 
  Plus, Brain, Sparkles, ChevronLeft, ChevronRight, 
  RotateCw, Loader2, Trash2, BookOpen 
} from 'lucide-react';

export const Flashcards = () => {
  const [flashcards, setFlashcards] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [aiTopic, setAiTopic] = useState('');
  const [generating, setGenerating] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // Form states
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');

  const fetchData = async () => {
    try {
      const [cardsRes, subRes] = await Promise.all([
        api.get('/flashcards'),
        api.get('/subjects')
      ]);
      setFlashcards(cardsRes.data);
      setSubjects(subRes.data);
    } catch (err) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAiGenerate = async (e) => {
    e.preventDefault();
    if (!aiTopic.trim()) return;
    setGenerating(true);
    try {
      const res = await api.post('/flashcards/generate', { topic: aiTopic });
      // In a real app, we might want to let the user review these before saving
      // For this demo, we'll just save them directly
      const savedCards = await Promise.all(
        res.data.map(card => api.post('/flashcards', { ...card, subjectId: selectedSubject }))
      );
      setFlashcards([...flashcards, ...savedCards.map(r => r.data)]);
      setAiTopic('');
      toast.success(`Generated ${res.data.length} flashcards!`);
    } catch (err) {
      toast.error('AI generation failed');
    } finally {
      setGenerating(false);
    }
  };

  const handleAddManual = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/flashcards', { question, answer, subjectId: selectedSubject });
      setFlashcards([...flashcards, res.data]);
      setQuestion('');
      setAnswer('');
      setShowAddModal(false);
      toast.success('Flashcard created');
    } catch (err) {
      toast.error('Failed to create flashcard');
    }
  };

  const deleteCard = async (id) => {
    // Note: Add delete endpoint if needed, for now just UI filter or assume API exists
    setFlashcards(flashcards.filter(c => c._id !== id));
    toast.success('Card removed');
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <Loader2 className="animate-spin text-primary" size={32} />
    </div>
  );

  const currentCard = flashcards[currentIdx];

  return (
    <div className="space-y-8 page-enter">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-base-content">AI Flashcards</h1>
          <p className="text-sm text-base-content/50">Active recall with AI-generated study cards</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setShowAddModal(true)}
            className="btn btn-sm h-10 px-4 glass-card border-white/5 hover:border-primary/30"
          >
            <Plus size={16} className="text-primary" />
            Manual Card
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Study View */}
        <div className="lg:col-span-2 space-y-6">
          {flashcards.length > 0 ? (
            <>
              {/* Card Container */}
              <div 
                className="relative h-[300px] w-full perspective-1000 cursor-pointer"
                onClick={() => setFlipped(!flipped)}
              >
                <div className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${flipped ? 'rotate-y-180' : ''}`}>
                  {/* Front */}
                  <div className="absolute inset-0 backface-hidden glass-card p-10 flex flex-col items-center justify-center text-center">
                    <span className="text-xs font-bold text-primary mb-4 uppercase tracking-widest">Question</span>
                    <h2 className="text-xl md:text-2xl font-bold text-base-content leading-relaxed">
                      {currentCard.question}
                    </h2>
                    <p className="absolute bottom-6 text-[10px] text-base-content/20 uppercase font-black">Click to reveal answer</p>
                  </div>
                  {/* Back */}
                  <div className="absolute inset-0 backface-hidden rotate-y-180 glass-card p-10 flex flex-col items-center justify-center text-center border-primary/20">
                    <span className="text-xs font-bold text-secondary mb-4 uppercase tracking-widest">Answer</span>
                    <p className="text-lg text-base-content/80 leading-relaxed">
                      {currentCard.answer}
                    </p>
                    <p className="absolute bottom-6 text-[10px] text-base-content/20 uppercase font-black">Click to see question</p>
                  </div>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center justify-between glass-card p-4">
                <button 
                  className="icon-btn w-12 h-12"
                  onClick={(e) => { e.stopPropagation(); setCurrentIdx(prev => Math.max(0, prev - 1)); setFlipped(false); }}
                  disabled={currentIdx === 0}
                >
                  <ChevronLeft />
                </button>
                <div className="text-center">
                  <span className="text-sm font-bold text-base-content">
                    {currentIdx + 1} <span className="text-base-content/30">/ {flashcards.length}</span>
                  </span>
                </div>
                <button 
                  className="icon-btn w-12 h-12"
                  onClick={(e) => { e.stopPropagation(); setCurrentIdx(prev => Math.min(flashcards.length - 1, prev + 1)); setFlipped(false); }}
                  disabled={currentIdx === flashcards.length - 1}
                >
                  <ChevronRight />
                </button>
              </div>
            </>
          ) : (
            <div className="glass-card py-32 text-center">
              <Brain size={64} className="mx-auto text-base-content/5 mb-6" />
              <h3 className="text-xl font-bold text-base-content/40">No Flashcards Yet</h3>
              <p className="text-sm text-base-content/30 mt-2">Generate some with AI or create them manually</p>
            </div>
          )}
        </div>

        {/* AI Generator Sidebar */}
        <div className="space-y-6">
          <div className="glass-card p-6 border-primary/10">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Sparkles size={18} className="text-primary" />
              AI Magic Generator
            </h2>
            <form onSubmit={handleAiGenerate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-base-content/50 uppercase tracking-wider mb-1.5">Study Topic</label>
                <input
                  type="text"
                  placeholder="e.g. Quantum Physics basics"
                  className="input input-bordered w-full text-sm bg-base-200/50"
                  value={aiTopic}
                  onChange={e => setAiTopic(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-base-content/50 uppercase tracking-wider mb-1.5">Associate Subject</label>
                <select 
                  className="select select-bordered w-full text-sm bg-base-200/50"
                  value={selectedSubject}
                  onChange={e => setSelectedSubject(e.target.value)}
                >
                  <option value="">No Subject (General)</option>
                  {subjects.map(s => (
                    <option key={s._id} value={s._id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                disabled={generating || !aiTopic}
                className="btn btn-primary w-full gap-2"
              >
                {generating ? <Loader2 className="animate-spin" size={18} /> : (
                  <><Brain size={18} /> Generate 5 Cards</>
                )}
              </button>
            </form>
          </div>

          {/* Quick Stats */}
          <div className="glass-card p-6">
            <h3 className="text-sm font-bold text-base-content/40 uppercase tracking-widest mb-4">Your Progress</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-base-content/60">Total Cards</span>
                <span className="text-sm font-bold">{flashcards.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-base-content/60">Subjects</span>
                <span className="text-sm font-bold">{subjects.length}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Manual Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowAddModal(false)} />
          <div className="relative w-full max-w-lg glass-card p-8 animate-in fade-in zoom-in duration-300">
            <h2 className="text-2xl font-black mb-6">New Flashcard</h2>
            <form onSubmit={handleAddManual} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-base-content/50 uppercase tracking-wider mb-1.5">Question</label>
                <textarea 
                  className="textarea textarea-bordered w-full h-24 bg-base-200/50"
                  placeholder="What is the capital of France?"
                  value={question}
                  onChange={e => setQuestion(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-base-content/50 uppercase tracking-wider mb-1.5">Answer</label>
                <textarea 
                  className="textarea textarea-bordered w-full h-24 bg-base-200/50"
                  placeholder="Paris"
                  value={answer}
                  onChange={e => setAnswer(e.target.value)}
                  required
                />
              </div>
              <div className="flex gap-4">
                <button type="button" onClick={() => setShowAddModal(false)} className="btn btn-ghost flex-1">Cancel</button>
                <button type="submit" className="btn btn-primary flex-1">Save Card</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Custom Styles for 3D Flip */}
      <style>{`
        .perspective-1000 { perspective: 1000px; }
        .transform-style-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
      `}</style>
    </div>
  );
};

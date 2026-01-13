
import React, { useState, useEffect } from 'react';
import { ArrowLeft, PenTool, Loader2, Sparkles, Send, AlertCircle, TrendingUp, CheckCircle2, Cpu } from 'lucide-react';
import { UserPreferences } from '../types';
import { generateWritingPrompt, evaluateWriting, checkContentSafety } from '../services/geminiService';

interface WritingBoostProps {
  prefs: UserPreferences;
  onExit: () => void;
}

export const WritingBoost: React.FC<WritingBoostProps> = ({ prefs, onExit }) => {
  const [prompt, setPrompt] = useState('');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ mistakes: string[], proWays: string[] } | null>(null);
  const [showWarning, setShowWarning] = useState(false);

  const getRequiredSentences = () => {
    const levelMap: Record<string, number> = { 'Beginner (A1)': 4, 'Elementary (A2)': 6, 'Intermediate (B1)': 8, 'Upper Intermediate (B2)': 10, 'Advanced (C1)': 12, 'Mastery (C2)': 14 };
    return levelMap[prefs.level] || 4;
  };

  const req = getRequiredSentences();

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await generateWritingPrompt(prefs);
        setPrompt(res);
      } catch (e) { console.error(e); } finally { setLoading(false); }
    };
    fetch();
  }, []);

  const handleSubmit = async () => {
    if (submitting || !input.trim()) return;
    const sentences = input.split(/[.!?]+/).filter(s => s.trim().length > 3);
    if (sentences.length < req) { alert(`MISSION REQ: Minimum ${req} sentences.`); return; }
    setSubmitting(true);
    try {
      const safety = await checkContentSafety(input);
      if (!safety.isSafe) { setShowWarning(true); setSubmitting(false); return; }
      const res = await evaluateWriting(input, prefs.targetLanguage, prefs.level);
      setFeedback(res);
    } catch (e) { console.error(e); } finally { setSubmitting(false); }
  };

  if (loading) return (
    <div className="h-full flex flex-col items-center justify-center bg-[#050505] text-white p-10 text-center">
      <Loader2 className="animate-spin mb-6 text-[#00E5FF]" size={48} />
      <h2 className="text-3xl font-black uppercase italic tracking-tighter">Syncing Comms</h2>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-[#050505] text-white relative">
      {showWarning && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-xl p-6">
           <div className="bg-[#0a0a0a] border border-[#C5A059]/30 rounded-[3rem] p-10 text-center shadow-2xl max-w-sm">
              <AlertCircle size={48} className="text-[#C5A059] mx-auto mb-6" />
              <h2 className="text-2xl font-black text-[#C5A059] mb-4 uppercase italic">Integrity Violation</h2>
              <p className="text-white/40 mb-10 font-medium">Message structure rejected by safety protocol.</p>
              <button onClick={() => setShowWarning(false)} className="w-full py-5 bg-[#C5A059] text-black rounded-full font-black uppercase text-xs">Reset Input</button>
           </div>
        </div>
      )}

      <div className="p-4 flex items-center gap-4 border-b border-white/5 sticky top-0 bg-[#0a0a0a] z-10">
        <button onClick={onExit} className="p-3 bg-white/5 text-white/40 rounded-2xl hover:text-white transition-colors"><ArrowLeft size={24} /></button>
        <div className="flex items-center gap-2">
           <PenTool size={18} className="text-[#00E5FF]" />
           <span className="font-black text-xs uppercase tracking-widest">Composition Protocol</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar pb-10">
        {!feedback ? (
          <div className="p-8 space-y-8 animate-in fade-in duration-700">
             <div className="bg-white/5 border border-white/10 p-8 rounded-[3rem] shadow-inner relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10"><Cpu size={48}/></div>
                <p className="text-[#00E5FF] font-black text-[9px] uppercase tracking-[0.4em] mb-4">Target Parameters</p>
                <h3 className="text-xl font-black text-white leading-tight uppercase tracking-tight italic">
                  {prompt}
                </h3>
                <div className="mt-8">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[8px] font-black text-white/30 uppercase tracking-[0.2em]">Synchronization Status</span>
                    <span className="text-[8px] font-black text-[#00E5FF] uppercase tracking-[0.2em]">{req} SENTENCES REQ</span>
                  </div>
                  <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-[#00E5FF] shadow-[0_0_10px_rgba(0,229,255,0.5)] transition-all duration-700" 
                         style={{width: `${Math.min(100, (input.split(/[.!?]+/).filter(s => s.trim().length > 3).length / req) * 100)}%`}} />
                  </div>
                </div>
             </div>

             <textarea 
               value={input} onChange={e => setInput(e.target.value)} 
               placeholder={`START COMPOSITION IN ${prefs.targetLanguage}...`}
               rows={10}
               className="w-full p-8 rounded-[3rem] bg-white/5 border border-white/10 focus:border-[#00E5FF]/50 outline-none text-lg font-bold uppercase placeholder-white/10 resize-none transition-all"
             />

             <button 
              onClick={handleSubmit} disabled={submitting || !input.trim()}
              className="w-full py-6 bg-gradient-to-r from-[#E2B04A] to-[#C5A059] text-black rounded-full font-black text-sm uppercase shadow-[0_0_20px_rgba(197,160,89,0.3)] active:scale-95 transition-transform"
             >
               {submitting ? <Loader2 className="animate-spin" size={24} /> : 'Process Output'}
             </button>
          </div>
        ) : (
          <div className="p-8 space-y-12 animate-in slide-in-from-bottom-10 duration-700">
             <div className="text-center">
                <div className="w-16 h-16 bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <TrendingUp size={32} />
                </div>
                <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter">Analysis Report</h2>
                <p className="text-[10px] text-[#00E5FF] font-black uppercase tracking-[0.4em] mt-2">Neural Refinement Feedback</p>
             </div>

             <section>
                <h3 className="text-[9px] font-black text-[#C5A059] uppercase tracking-[0.4em] mb-4 ml-6">Optimization Zones</h3>
                <div className="space-y-3">
                   {feedback.mistakes.map((m, i) => (
                     <div key={i} className="bg-white/5 border border-white/5 p-6 rounded-[2rem] flex gap-5">
                        <Sparkles size={18} className="text-[#C5A059] shrink-0" />
                        <p className="text-xs font-black text-white/70 uppercase leading-relaxed tracking-tight italic">{m}</p>
                     </div>
                   ))}
                </div>
             </section>

             <section>
                <h3 className="text-[9px] font-black text-[#00E5FF] uppercase tracking-[0.4em] mb-4 ml-6">Professional Synthetics</h3>
                <div className="space-y-3">
                   {feedback.proWays.map((p, i) => (
                     <div key={i} className="bg-white/5 border border-white/5 p-6 rounded-[2rem] flex gap-5">
                        <CheckCircle2 size={18} className="text-[#00E5FF] shrink-0" />
                        <p className="text-xs font-black text-white/70 uppercase leading-relaxed tracking-tight italic">{p}</p>
                     </div>
                   ))}
                </div>
             </section>

             <button onClick={onExit} className="w-full py-6 bg-[#C5A059] text-black rounded-full font-black text-sm uppercase shadow-2xl active:scale-95">Complete Mission</button>
          </div>
        )}
      </div>
    </div>
  );
};
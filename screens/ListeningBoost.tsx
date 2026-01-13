
import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Volume2, Loader2, Headphones, Play, Pause, Eye, EyeOff, Radio } from 'lucide-react';
import { UserPreferences } from '../types';
import { generateListeningText } from '../services/geminiService';

interface ListeningBoostProps {
  prefs: UserPreferences;
  onExit: () => void;
}

export const ListeningBoost: React.FC<ListeningBoostProps> = ({ prefs, onExit }) => {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const synthRef = useRef<SpeechSynthesis>(window.speechSynthesis);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await generateListeningText(prefs);
        setText(res);
      } catch (e) { console.error(e); } finally { setLoading(false); }
    };
    fetch();
    return () => synthRef.current.cancel();
  }, []);

  const speak = () => {
    if (isSpeaking) { synthRef.current.cancel(); setIsSpeaking(false); return; }
    const cleanText = text.replace(/[^\p{L}\p{N}\s'’]/gu, ' ').replace(/\s+/g, ' ').trim();
    if (!cleanText) return;
    const utterance = new SpeechSynthesisUtterance(cleanText);
    const langMap: Record<string, string> = { 'English': 'en-US', 'German': 'de-DE', 'Spanish': 'es-ES', 'French': 'fr-FR', 'Arabic': 'ar-SA', 'Italian': 'it-IT' };
    utterance.lang = langMap[prefs.targetLanguage] || 'en-US';
    utterance.rate = 0.85;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    synthRef.current.speak(utterance);
  };

  if (loading) return (
    <div className="h-full flex flex-col items-center justify-center bg-[#050505] text-white p-10 text-center">
      <Loader2 className="animate-spin mb-6 text-[#00E5FF]" size={48} />
      <h2 className="text-3xl font-black italic tracking-tighter uppercase">Encrypting Audio</h2>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-[#050505] text-white">
      <div className="p-4 flex items-center gap-4 border-b bg-[#0a0a0a] border-white/5">
        <button onClick={onExit} className="p-3 bg-white/5 text-white/40 rounded-2xl"><ArrowLeft size={24} /></button>
        <div className="flex items-center gap-2">
           <Radio size={18} className="text-[#00E5FF]" />
           <span className="font-black text-xs uppercase tracking-widest">Listening Stream</span>
        </div>
      </div>

      <div className="flex-1 p-8 flex flex-col items-center justify-center relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-[#00E5FF]/5 blur-[100px] pointer-events-none"></div>

        <div className="mb-12 text-center relative z-10">
           <p className="text-[#C5A059] font-black uppercase text-[10px] tracking-[0.4em] mb-4">Aural Core Active</p>
           <h2 className="text-3xl font-black text-white italic tracking-tighter uppercase leading-none">Decode Transmission</h2>
        </div>

        <button 
          onClick={speak}
          className={`w-40 h-40 rounded-full flex items-center justify-center transition-all shadow-2xl active:scale-90 mb-12 relative z-10 border-4
            ${isSpeaking ? 'bg-[#C5A059] border-[#C5A059]/50 shadow-[0_0_40px_rgba(197,160,89,0.4)]' : 'bg-transparent border-[#00E5FF] shadow-[0_0_40px_rgba(0,229,255,0.2)]'}
          `}
        >
          {isSpeaking ? <Pause size={48} className="text-black" fill="black" /> : <Play size={48} className="text-[#00E5FF]" fill="#00E5FF" />}
        </button>

        <div className={`w-full p-8 rounded-[3rem] bg-white/5 border border-white/10 shadow-inner transition-all duration-1000 relative z-10
          ${revealed ? 'blur-0 opacity-100' : 'blur-2xl opacity-20 select-none'}
        `}>
           <p className="text-xl font-black text-white leading-relaxed text-center uppercase tracking-tight italic">
             {text}
           </p>
        </div>

        <div className="mt-12 flex gap-4 w-full relative z-10">
           <button 
            onClick={() => setRevealed(!revealed)}
            className="flex-1 py-5 bg-white/5 text-white/40 border border-white/10 rounded-full font-black text-[10px] uppercase tracking-widest hover:text-white transition-all"
           >
             {revealed ? 'Hide Source' : 'Reveal Source'}
           </button>
           <button 
            onClick={onExit}
            className="flex-1 py-5 bg-[#C5A059] text-black rounded-full font-black text-[10px] uppercase tracking-widest shadow-xl active:scale-95 transition-transform"
           >
             Disconnect
           </button>
        </div>
      </div>
    </div>
  );
};
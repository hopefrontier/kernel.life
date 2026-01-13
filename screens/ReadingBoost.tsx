
import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, BookOpen, Loader2, CheckCircle2, Volume2 } from 'lucide-react';
import { UserPreferences } from '../types';
import { generateReadingBoost } from '../services/geminiService';

interface ReadingBoostProps {
  prefs: UserPreferences;
  onExit: () => void;
}

export const ReadingBoost: React.FC<ReadingBoostProps> = ({ prefs, onExit }) => {
  const [data, setData] = useState<{story: string; words: {word: string, meaning: string}[]} | null>(null);
  const [loading, setLoading] = useState(true);
  const [showVocab, setShowVocab] = useState(false);
  const synthRef = useRef<SpeechSynthesis>(window.speechSynthesis);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await generateReadingBoost(prefs);
        setData(res);
      } catch (e) { console.error(e); } finally { setLoading(false); }
    };
    fetch();
    return () => synthRef.current.cancel();
  }, []);

  const speak = (text: string, lang: string) => {
    synthRef.current.cancel();
    const cleanText = text.replace(/[^\p{L}\p{N}\s'’]/gu, ' ').replace(/\s+/g, ' ').trim();
    if (!cleanText) return;
    const utterance = new SpeechSynthesisUtterance(cleanText);
    const langMap: Record<string, string> = { 'English': 'en-US', 'German': 'de-DE', 'Spanish': 'es-ES', 'French': 'fr-FR', 'Arabic': 'ar-SA', 'Italian': 'it-IT' };
    utterance.lang = langMap[lang] || 'en-US';
    utterance.rate = 0.95;
    synthRef.current.speak(utterance);
  };

  const WordWrapper = ({ text, lang }: { text: string; lang: string }) => {
    const tokens = text.split(/(\s+|(?=[.,!?])|(?<=[.,!?]))/);
    return (
      <>
        {tokens.map((part, i) => {
          if (/\s+/.test(part)) return <span key={i}>{part}</span>;
          const isPunctuation = /^[.,!?]$/.test(part);
          const isSpeakable = /[\p{L}\p{N}'’]/u.test(part);
          if (isPunctuation) return <span key={i} className="text-[#00E5FF] font-black">{part}</span>;
          return (
            <span key={i} onClick={(e) => { e.stopPropagation(); if (isSpeakable) speak(part, lang); }}
              className={`${isSpeakable ? 'hover:text-[#C5A059] cursor-pointer underline decoration-dotted decoration-white/20 hover:decoration-[#C5A059] underline-offset-4' : 'text-white/40'}`}
            >
              {part}
            </span>
          );
        })}
      </>
    );
  };

  if (loading) return (
    <div className="h-full flex flex-col items-center justify-center bg-[#050505] text-white p-10 text-center">
      <Loader2 className="animate-spin mb-6 text-[#C5A059]" size={48} />
      <h2 className="text-3xl font-black italic tracking-tighter uppercase">Initializing Narrative</h2>
      <p className="text-[#00E5FF] mt-2 font-black text-[10px] uppercase tracking-[0.3em]">Building Specialized Plan</p>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-[#050505] text-white overflow-hidden">
      <div className="p-4 flex items-center gap-4 border-b border-white/5 bg-[#0a0a0a]">
        <button onClick={onExit} className="p-3 bg-white/5 text-white/40 rounded-2xl hover:text-white"><ArrowLeft size={24} /></button>
        <div className="flex items-center gap-2">
           <BookOpen size={18} className="text-[#C5A059]" />
           <span className="font-black text-xs uppercase tracking-widest">Reading Skill</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-8 no-scrollbar">
        {!showVocab ? (
          <div className="animate-in fade-in duration-1000">
             <p className="text-[10px] font-black text-[#00E5FF] uppercase tracking-[0.4em] mb-8">Tap individual words to hear pronunciation</p>
             <div className="mb-12">
                <div className="text-2xl font-black leading-[1.4] text-white tracking-tight italic text-balance border-l-4 border-[#C5A059] pl-6 py-2">
                  <WordWrapper text={data?.story || ""} lang={prefs.targetLanguage} />
                </div>
             </div>
             <button 
              onClick={() => setShowVocab(true)}
              className="w-full py-6 bg-gradient-to-r from-[#E2B04A] to-[#C5A059] text-black rounded-full font-black text-sm uppercase shadow-[0_0_20px_rgba(197,160,89,0.3)] active:scale-95 transition-transform"
             >
               Done Reading
             </button>
          </div>
        ) : (
          <div className="animate-in slide-in-from-bottom-10 duration-700">
             <div className="text-center mb-10">
               <div className="w-16 h-16 bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                 <CheckCircle2 size={32} />
               </div>
               <h2 className="text-3xl font-black italic tracking-tighter uppercase">Extraction Complete</h2>
               <p className="text-[#00E5FF] font-black text-[10px] uppercase tracking-[0.4em] mt-2">Specialized Vocab Core</p>
             </div>

             <div className="space-y-4 mb-12">
               {data?.words.map((w, i) => (
                 <div key={i} className="bg-white/5 border border-white/10 p-6 rounded-[2rem] flex items-center justify-between shadow-inner">
                    <div className="flex items-center gap-3">
                       <button onClick={() => speak(w.word, prefs.targetLanguage)} className="p-2 bg-white/5 text-[#C5A059] rounded-lg border border-white/5 hover:bg-white/10"><Volume2 size={16}/></button>
                       <div className="text-xl font-black text-[#C5A059] uppercase italic">{w.word}</div>
                    </div>
                    <div className="text-sm font-black text-white/40 tracking-[0.2em]">{w.meaning}</div>
                 </div>
               ))}
             </div>

             <button 
              onClick={onExit}
              className="w-full py-5 bg-transparent border border-[#00E5FF] text-[#00E5FF] rounded-full font-black text-sm uppercase tracking-widest hover:bg-[#00E5FF]/5 transition-all shadow-[0_0_15px_rgba(0,229,255,0.1)]"
             >
               Finalize Session
             </button>
          </div>
        )}
      </div>
    </div>
  );
};

import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Check, X, RefreshCw, Trophy, Volume2 } from 'lucide-react';
import { GameContent } from '../types';
import { generateVocabularyGame } from '../services/geminiService';

interface GameScreenProps {
  targetLang: string;
  nativeLang: string;
  level: string;
  theme: string;
  onExit: () => void;
}

export const GameScreen: React.FC<GameScreenProps> = ({ targetLang, nativeLang, level, theme, onExit }) => {
  const [gameData, setGameData] = useState<GameContent | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);
  const [loading, setLoading] = useState(true);
  const synthRef = useRef<SpeechSynthesis>(window.speechSynthesis);
  
  const [currentConcept, setCurrentConcept] = useState<string | null>(null);
  const [reps, setReps] = useState(0);
  const [maxReps, setMaxReps] = useState(3);
  const [showFeedback, setShowFeedback] = useState(false);

  const getLangTag = (lang: string) => {
    const map: Record<string, string> = { 'English': 'en-US', 'German': 'de-DE', 'Spanish': 'es-ES', 'French': 'fr-FR', 'Arabic': 'ar-SA', 'Italian': 'it-IT' };
    return map[lang] || 'en-US';
  };

  const speak = (text: string, lang: string) => {
    synthRef.current.cancel();
    const cleanText = text.replace(/[^\p{L}\p{N}\s'’]/gu, ' ').replace(/\s+/g, ' ').trim();
    if (!cleanText) return;
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = getLangTag(lang);
    utterance.rate = 0.95;
    synthRef.current.speak(utterance);
  };

  const fetchGame = async () => {
    setLoading(true);
    setAnswered(false);
    setSelected(null);
    try {
      const isNewConcept = !currentConcept || reps >= maxReps;
      const data = await generateVocabularyGame(targetLang, nativeLang, level, theme, isNewConcept ? undefined : currentConcept!);
      setGameData(data);
      if (isNewConcept) {
        setCurrentConcept(data.concept);
        setReps(1);
        setMaxReps(Math.floor(Math.random() * 3) + 3);
      } else {
        setReps(prev => prev + 1);
        setCurrentConcept(data.concept);
      }
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  useEffect(() => { fetchGame(); return () => synthRef.current.cancel(); }, [targetLang]);

  const handleSelect = (option: string) => {
    if (answered || !gameData) return;
    setSelected(option);
    setAnswered(true);
    if (option === gameData.correctAnswer) {
      if (reps >= maxReps) setTimeout(() => setShowFeedback(true), 800);
    }
    speak(gameData.correctAnswer, targetLang);
  };

  const WordPronouncer = ({ text, lang }: { text: string; lang: string }) => {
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
      <RefreshCw className="animate-spin text-[#C5A059] mb-6" size={48} />
      <h2 className="text-3xl font-black italic tracking-tighter uppercase">Compiling Drill</h2>
    </div>
  );

  if (!gameData) return null;
  const isCorrect = selected === gameData.correctAnswer;

  return (
    <div className="flex flex-col h-full bg-[#050505] relative text-white">
      {showFeedback && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-xl p-6">
          <div className="bg-[#0a0a0a] border border-[#C5A059]/30 rounded-[3rem] p-12 w-full max-w-sm text-center shadow-2xl">
             <Trophy size={64} className="text-[#C5A059] mx-auto mb-8" fill="rgba(197, 160, 89, 0.2)" />
             <h2 className="text-4xl font-black text-white mb-4 uppercase italic tracking-tighter">Mission Mastery</h2>
             <p className="text-white/40 font-bold mb-10 text-sm leading-relaxed uppercase tracking-widest">Protocol objectives achieved. Neural pathways reinforced.</p>
             <button onClick={() => { setShowFeedback(false); fetchGame(); }} className="w-full py-5 bg-[#C5A059] text-black rounded-full font-black uppercase text-xs tracking-widest">Cycle Protocol</button>
          </div>
        </div>
      )}

      <div className="p-4 flex items-center justify-between bg-[#0a0a0a] border-b border-white/5 shadow-sm">
        <button onClick={onExit} className="p-3 bg-white/5 text-white/40 rounded-2xl hover:text-white"><ArrowLeft size={24} /></button>
        <div className="flex items-center gap-3 text-[10px] font-black text-[#00E5FF] bg-white/5 px-6 py-2.5 rounded-full border border-white/5 uppercase tracking-widest">
           SYNC: {reps} / {maxReps}
        </div>
        <div className="w-10"></div>
      </div>

      <div className="flex-1 p-8 flex flex-col justify-center no-scrollbar overflow-y-auto">
        <div className="bg-white/5 p-12 rounded-[3.5rem] border border-white/10 text-center mb-10 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-1 bg-[#00E5FF]/20"></div>
          <button onClick={() => speak(gameData.question, nativeLang)} className="absolute top-8 right-8 text-white/20 hover:text-[#C5A059]"><Volume2 size={24} /></button>
          <div className="text-2xl text-white font-black leading-tight uppercase italic tracking-tight">
            <WordPronouncer text={gameData.question} lang={nativeLang} />
          </div>
        </div>

        <div className="space-y-4">
          {gameData.options.map((option, idx) => (
            <button
              key={idx}
              onClick={() => handleSelect(option)}
              className={`w-full p-6 rounded-[2.5rem] border font-black text-sm uppercase tracking-widest transition-all ${
                answered 
                  ? option === gameData.correctAnswer ? 'bg-[#C5A059] text-black scale-105 shadow-[0_0_20px_rgba(197,160,89,0.4)] border-transparent' : option === selected ? 'bg-red-900 border-red-500 text-white opacity-60' : 'opacity-20 border-white/5'
                  : 'bg-white/5 hover:bg-white/10 border-white/10 hover:border-white/20'
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      {answered && (
        <div className={`p-10 border-t ${isCorrect ? 'bg-[#00E5FF]/10 border-[#00E5FF]/20' : 'bg-red-900/10 border-red-500/20'} rounded-t-[4rem] animate-fade-up`}>
          <div className="flex items-center gap-4 mb-4">
             <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isCorrect ? 'bg-[#00E5FF] text-black' : 'bg-red-500 text-white'}`}>
                {isCorrect ? <Check size={18} strokeWidth={4} /> : <X size={18} strokeWidth={4} />}
             </div>
             <h3 className="text-2xl font-black uppercase italic tracking-tighter">{isCorrect ? 'Optimal Result' : 'Recalibrating'}</h3>
          </div>
          <p className="text-[10px] font-black uppercase tracking-widest mb-10 text-white/50 leading-relaxed italic">"{gameData.explanation}"</p>
          <button onClick={fetchGame} className="w-full py-6 bg-gradient-to-r from-[#E2B04A] to-[#C5A059] text-black rounded-full font-black text-sm uppercase shadow-2xl transition-transform active:scale-95">Next Objective</button>
        </div>
      )}
    </div>
  );
};
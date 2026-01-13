
import React, { useState, useEffect, useRef } from 'react';
import { Send, Sparkles, AlertTriangle, Mail, Volume2, Pause, Play, Terminal } from 'lucide-react';
import { Message, User, TeacherPersona } from '../types';
import { chatWithTutor, summarizeChat } from '../services/geminiService';
import { db } from '../services/storageService';
import { Header } from '../components/Layout';

interface TutorChatProps {
  user: User;
  persona: TeacherPersona;
  onUserUpdate: (updatedUser: User) => void;
}

const INACTIVITY_LIMIT = 30 * 60 * 1000;

export const TutorChat: React.FC<TutorChatProps> = ({ user, persona, onUserUpdate }) => {
  const [messages, setMessages] = useState<Message[]>(user.chatHistory || []);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState<number | null>(null);
  const [showWarning, setShowWarning] = useState(false);
  const [warningReason, setWarningReason] = useState('');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const synthRef = useRef<SpeechSynthesis>(window.speechSynthesis);

  useEffect(() => {
    const checkInactivity = async () => {
      const now = Date.now();
      const lastActive = user.progress.lastActivityTimestamp;
      if (now - lastActive > INACTIVITY_LIMIT && messages.length > 0) {
        setLoading(true);
        const summary = await summarizeChat(messages);
        const updatedProgress = { ...user.progress, learnedContentSummary: user.progress.learnedContentSummary + "\n" + summary, lastActivityTimestamp: now };
        const result = db.updateUser(user.id, { chatHistory: [], progress: updatedProgress });
        if (result) { onUserUpdate(result); setMessages([]); }
        setLoading(false);
      } else {
        db.updateUser(user.id, { progress: { ...user.progress, lastActivityTimestamp: now } });
      }
    };
    checkInactivity();
    if (messages.length > 0) db.updateUser(user.id, { chatHistory: messages });
  }, [messages.length]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, loading]);

  const speak = (text: string, lang: string, index?: number) => {
    if (index !== undefined && isSpeaking === index) { synthRef.current.cancel(); setIsSpeaking(null); return; }
    synthRef.current.cancel();
    const cleanText = text.replace(/[^\p{L}\p{N}\s'’]/gu, ' ').replace(/\s+/g, ' ').trim();
    if (!cleanText) return;
    const utterance = new SpeechSynthesisUtterance(cleanText);
    const langMap: Record<string, string> = { 'English': 'en-US', 'German': 'de-DE', 'Spanish': 'es-ES', 'French': 'fr-FR', 'Arabic': 'ar-SA', 'Italian': 'it-IT' };
    utterance.lang = langMap[lang] || 'en-US';
    utterance.rate = 0.9;
    if (index !== undefined) { utterance.onstart = () => setIsSpeaking(index); utterance.onend = () => setIsSpeaking(null); }
    synthRef.current.speak(utterance);
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    setLoading(true);
    const textToSend = input;
    setInput('');

    const userMsg: Message = { role: 'user', text: textToSend };
    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    db.updateUser(user.id, { progress: { ...user.progress, lastActivityTimestamp: Date.now() } });

    try {
      const response = await chatWithTutor(newHistory, textToSend, persona, user.preferences.targetLanguage, user.preferences.level);
      
      // Integrated Safety Check
      if (response.includes('[SAFETY_VIOLATION]:')) {
        const reason = response.replace('[SAFETY_VIOLATION]:', '').trim();
        setWarningReason(reason || "Policy violation detected.");
        const newCount = (user.warningCount || 0) + 1;
        const result = db.updateUserSafety(user.id, newCount);
        if (result) onUserUpdate(result);
        setShowWarning(true);
        // Remove the offending message from UI to keep environment clean
        setMessages(prev => prev.slice(0, -1));
      } else {
        setMessages(prev => [...prev, { role: 'model', text: response }]);
      }
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', text: "Signal lost. Connecting back to Kernel..." }]);
    } finally { setLoading(false); }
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
              className={`${isSpeakable ? 'hover:text-[#C5A059] cursor-pointer underline decoration-dotted decoration-white/20 hover:decoration-[#C5A059] underline-offset-4 transition-colors' : 'text-white/40'}`}
            >
              {part}
            </span>
          );
        })}
      </>
    );
  };

  return (
    <div className="flex flex-col h-full bg-[#050505] relative text-white">
      <Header title="Mentor Chat" subtitle="Mentor: Kernel" />
      
      {showWarning && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-xl p-6">
          <div className="bg-[#0a0a0a] border border-[#C5A059]/30 rounded-[2.5rem] p-8 w-full max-w-sm text-center shadow-2xl">
             <AlertTriangle size={48} className="text-[#C5A059] mx-auto mb-4" />
             <h2 className="text-2xl font-black text-[#C5A059] mb-2 uppercase italic tracking-tighter">Safety Triggered</h2>
             <p className="text-white/60 mb-8 font-medium">{warningReason}</p>
             <button onClick={() => setShowWarning(false)} className="w-full py-4 bg-[#C5A059] text-black rounded-full font-black uppercase text-xs">Clear Filter</button>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-6 space-y-8 no-scrollbar scroll-container">
        {messages.map((msg, i) => (
          <div key={i} className={`flex w-full animate-message ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} items-end gap-3`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 font-black border transition-all hover:scale-110
                ${msg.role === 'user' ? 'bg-[#00E5FF]/10 text-[#00E5FF] border-[#00E5FF]/20' : 'bg-[#C5A059]/10 text-[#C5A059] border-[#C5A059]/20'}`}>
                {msg.role === 'user' ? user.name[0] : 'K'}
              </div>
              <div className={`px-6 py-4 shadow-xl rounded-[1.5rem] relative border transition-all text-center
                ${msg.role === 'user' ? 'bg-transparent text-white border-white/20 rounded-br-none' : 'bg-white/5 text-white border-white/5 rounded-bl-none'}`}>
                {msg.role === 'model' && (
                  <button onClick={() => speak(msg.text, user.preferences.targetLanguage, i)} className={`absolute -top-3 -right-3 p-2 rounded-full border border-white/10 transition-all shadow-lg ${isSpeaking === i ? 'bg-[#C5A059] text-black scale-110' : 'bg-[#0a0a0a] text-[#C5A059] hover:bg-white/10'}`}>
                    {isSpeaking === i ? <Pause size={14} /> : <Volume2 size={14} />}
                  </button>
                )}
                <div className="font-semibold leading-relaxed tracking-tight text-center">
                  <WordWrapper text={msg.text} lang={msg.role === 'user' ? user.preferences.nativeLanguage : user.preferences.targetLanguage} />
                </div>
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex w-full justify-start animate-message">
            <div className="flex max-w-[85%] flex-row items-end gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#C5A059]/10 text-[#C5A059] border border-[#C5A059]/20 flex items-center justify-center flex-shrink-0">
                <Sparkles size={14} className="animate-pulse" />
              </div>
              <div className="bg-white/5 border border-white/5 rounded-[1.5rem] rounded-bl-none px-6 py-4 flex gap-1.5 items-center">
                <div className="w-2 h-2 bg-[#C5A059] rounded-full dot-bounce [animation-delay:-0.3s]"></div>
                <div className="w-2 h-2 bg-[#C5A059] rounded-full dot-bounce [animation-delay:-0.15s]"></div>
                <div className="w-2 h-2 bg-[#C5A059] rounded-full dot-bounce"></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-6 bg-[#0a0a0a] border-t border-white/5">
        <div className="flex gap-3 bg-white/5 p-2 rounded-[2rem] border border-white/10 focus-within:border-[#00E5FF]/50 transition-all">
          <textarea 
            value={input} onChange={e => setInput(e.target.value)} 
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
            placeholder="TYPE MESSAGE..." 
            className="flex-1 bg-transparent border-none focus:ring-0 resize-none py-3 text-white uppercase font-black text-xs tracking-widest placeholder-white/10 text-center"
            rows={1}
          />
          <button onClick={handleSend} disabled={loading || !input.trim()} className={`p-4 rounded-full transition-all ${!input.trim() ? 'bg-white/5 text-white/20' : 'bg-[#C5A059] text-black hover:scale-105 active:scale-90 shadow-xl shadow-[#C5A059]/20'}`}>
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

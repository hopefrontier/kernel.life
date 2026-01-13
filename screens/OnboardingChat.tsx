
import React, { useState, useEffect, useRef } from 'react';
import { Send, User as UserIcon, Sparkles, AlertTriangle, Ban, Terminal } from 'lucide-react';
import { sendOnboardingMessage } from '../services/geminiService';
import { db } from '../services/storageService';

interface OnboardingChatProps {
  nativeLanguage: string;
  name: string;
  interests: string;
  onComplete: (summary: string) => void;
  onBan: () => void;
}

interface ChatMsg {
  role: 'user' | 'model';
  text: string;
}

export const OnboardingChat: React.FC<OnboardingChatProps> = ({ nativeLanguage, name, interests, onComplete, onBan }) => {
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const initialized = useRef(false);

  const [showYellowCard, setShowYellowCard] = useState(false);
  const [showRedCard, setShowRedCard] = useState(false);

  const sanitizeInterests = (str: string) => {
    return str.split(', ').filter(i => !['sex', 'porn', 'sexual'].includes(i.toLowerCase())).join(', ');
  };

  const cleanInterests = sanitizeInterests(interests);

  useEffect(() => {
    if (!initialized.current) {
        const initialText = cleanInterests 
            ? `Hi ${name}! I've noted your interests in ${cleanInterests}. To set up your core plan, what's your main goal? Is it for work, exams, or your next big trip?`
            : `Hello ${name}. Let's get started. What's your primary goal for learning right now? Work, academic exams, or leisure travel?`;
        
        setMessages([{ role: 'model', text: initialText }]);
        initialized.current = true;
    }
  }, [name, cleanInterests]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userInput = input;
    setInput('');
    setLoading(true);

    const newMsg: ChatMsg = { role: 'user', text: userInput };
    const updatedMsgs = [...messages, newMsg];
    setMessages(updatedMsgs);

    const userTurns = updatedMsgs.filter(m => m.role === 'user').length;

    // Fast track completion after 3 turns
    if (userTurns >= 3) {
      const summary = updatedMsgs.map(m => `${m.role}: ${m.text}`).join('\n');
      setTimeout(() => onComplete(summary), 1500);
      return;
    }

    try {
      const history = updatedMsgs.slice(0, -1).map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));
      
      const response = await sendOnboardingMessage(history, userInput, cleanInterests);
      
      // Handle integrated safety violations
      if (response.includes('[SAFETY_VIOLATION]:')) {
        setLoading(false);
        const warnings = db.incrementDeviceWarnings();
        if (warnings >= 2) setShowRedCard(true);
        else setShowYellowCard(true);
        // Clean the UI from the violation message
        setMessages(prev => prev.slice(0, -1));
        return;
      }

      setMessages(prev => [...prev, { role: 'model', text: response || "Something went wrong. Let's try that again." }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', text: "Sync lost. Please try your message again." }]);
    } finally { setLoading(false); }
  };

  return (
    <div className="flex flex-col h-full bg-[#050505] relative text-white">
      {showYellowCard && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xl p-6 animate-in fade-in">
          <div className="bg-[#0a0a0a] border border-[#C5A059]/30 rounded-[2.5rem] p-8 w-full max-w-sm text-center shadow-2xl">
             <AlertTriangle size={48} className="text-[#C5A059] mx-auto mb-4" />
             <h2 className="text-2xl font-black text-[#C5A059] mb-2 uppercase tracking-tight">Protocol Warning</h2>
             <p className="text-white/60 mb-8 font-medium">Policy violation detected. One more breach will result in immediate termination.</p>
             <button onClick={() => setShowYellowCard(false)} className="w-full py-4 bg-[#C5A059] text-black rounded-full font-black uppercase text-xs">I Understand</button>
          </div>
        </div>
      )}

      <div className="p-6 bg-[#0a0a0a] border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Terminal size={18} className="text-[#00E5FF]" />
          <h2 className="font-black text-xs uppercase tracking-[0.4em] text-white/40">Identity Setup</h2>
        </div>
        <div className="flex gap-1">
          <div className="w-2 h-2 rounded-full bg-[#00E5FF] animate-pulse"></div>
          <div className="w-2 h-2 rounded-full bg-[#C5A059]"></div>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-6 space-y-6 scroll-container">
        {messages.map((msg, i) => {
           const isUser = msg.role === 'user';
           return (
            <div key={i} className={`flex w-full animate-message ${isUser ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex max-w-[85%] ${isUser ? 'flex-row-reverse' : 'flex-row'} items-end gap-3`}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm text-xs font-black border
                  ${isUser ? 'bg-[#00E5FF]/10 text-[#00E5FF] border-[#00E5FF]/20' : 'bg-[#C5A059]/10 text-[#C5A059] border-[#C5A059]/20'}`}>
                  {isUser ? <UserIcon size={14} /> : <Sparkles size={14} />}
                </div>
                <div className={`px-6 py-4 text-[14px] leading-relaxed border transition-all text-center
                  ${isUser 
                    ? 'bg-transparent text-white border-white/20 rounded-[1.5rem] rounded-br-none font-medium' 
                    : 'bg-white/5 text-white border-white/5 rounded-[1.5rem] rounded-bl-none font-semibold'
                  }`}>
                  {msg.text}
                </div>
              </div>
            </div>
           );
        })}
        {loading && (
           <div className="flex w-full justify-start animate-message">
             <div className="flex max-w-[85%] flex-row items-end gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/5 text-[#C5A059] flex items-center justify-center flex-shrink-0 border border-white/5">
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
        <div className="flex gap-3 items-center bg-white/5 p-2 rounded-[2rem] border border-white/10 focus-within:border-[#00E5FF]/50 transition-all">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="TYPE RESPONSE..."
            className="flex-1 bg-transparent border-none focus:ring-0 py-3 px-3 text-white uppercase font-black text-xs tracking-widest placeholder-white/20 text-center"
          />
          <button 
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className={`p-4 rounded-full transition-all ${
              !input.trim() 
                ? 'bg-white/5 text-white/20' 
                : 'bg-[#C5A059] text-black hover:scale-105 active:scale-90 shadow-xl shadow-[#C5A059]/20'
            }`}
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};


import React, { useEffect, useState, useRef } from 'react';
import { Loader2, Sparkles, CheckCircle2, Copy } from 'lucide-react';
import { generateTeacherPersona, generateRoadmap } from '../services/geminiService';
import { UserPreferences, TeacherPersona, Roadmap, User } from '../types';

interface ProfileGenScreenProps {
  prefs: UserPreferences;
  onCreateUser: (persona: TeacherPersona, roadmap: Roadmap) => User;
  onComplete: (user: User) => void;
}

export const ProfileGenScreen: React.FC<ProfileGenScreenProps> = ({ prefs, onCreateUser, onComplete }) => {
  const [status, setStatus] = useState(0);
  const [createdUser, setCreatedUser] = useState<User | null>(null);
  const [copied, setCopied] = useState(false);
  const hasGeneratedRef = useRef(false);

  useEffect(() => {
    if (hasGeneratedRef.current) return;
    hasGeneratedRef.current = true;
    let mounted = true;

    const generate = async () => {
      try {
        // Parallelizing requests to halve loading time
        const [persona, roadmap] = await Promise.all([
          generateTeacherPersona(prefs),
          generateRoadmap(prefs)
        ]);

        if (!mounted) return;
        setStatus(2); // Move straight to done
        
        const user = onCreateUser(persona, roadmap);
        if (!mounted) return;
        setCreatedUser(user);
      } catch (error) {
        console.error("Generation failed", error);
      }
    };

    generate();
    return () => { mounted = false; };
  }, [prefs, onCreateUser]);

  const copyId = () => {
    if (createdUser) {
      navigator.clipboard.writeText(createdUser.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const steps = [
    { title: "Mentor Matching...", done: status > 0 },
    { title: "Mission Scoping...", done: status > 1 },
    { title: "Protocol Calibration...", done: status > 1 }
  ];

  if (createdUser) {
    return (
      <div className="flex flex-col h-full items-center justify-center p-8 bg-[#050505] text-center animate-in fade-in duration-500 text-white">
        <div className="w-20 h-20 bg-[#C5A059]/10 text-[#C5A059] rounded-2xl flex items-center justify-center mb-10 border border-[#C5A059]/20 shadow-[0_0_20px_rgba(197,160,89,0.2)]">
          <CheckCircle2 size={40} />
        </div>
        <h2 className="text-4xl font-black mb-2 uppercase tracking-tighter italic">Identity Established</h2>
        <p className="text-[#00E5FF] font-black text-[10px] uppercase tracking-[0.4em] mb-12">Authorized Entry Granted</p>
        
        <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 w-full max-w-sm mb-12 relative">
          <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] mb-6">Security Access Token</p>
          <div className="flex flex-col gap-6">
            <div className="text-left text-center">
              <span className="text-[10px] text-white/20 font-black uppercase tracking-widest block mb-1">Entity Name</span>
              <span className="text-2xl font-black text-[#C5A059] uppercase">{createdUser.name}</span>
            </div>
            <div className="bg-black/40 p-4 rounded-2xl border border-white/5 flex items-center justify-between">
              <div className="text-left text-center flex-1">
                <span className="text-[10px] text-white/20 font-black uppercase tracking-widest block">Access Code</span>
                <span className="text-3xl font-black text-[#00E5FF] tracking-tighter italic">{createdUser.id}</span>
              </div>
              <button onClick={copyId} className="p-3 text-[#00E5FF] hover:text-white transition-colors bg-white/5 rounded-xl">
                {copied ? <CheckCircle2 size={24} className="text-[#00E5FF]" /> : <Copy size={24} />}
              </button>
            </div>
          </div>
        </div>
        
        <button onClick={() => onComplete(createdUser)} className="w-full max-w-sm bg-gradient-to-r from-[#E2B04A] to-[#C5A059] text-black py-5 rounded-full font-black text-sm uppercase shadow-[0_0_25px_rgba(197,160,89,0.3)] hover:scale-[1.02] transition-all">
          Authorize Session
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full items-center justify-center p-8 bg-[#050505] text-center text-white">
      <div className="w-20 h-20 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center mb-10 relative">
        <Sparkles className="text-[#C5A059] animate-pulse" size={40} />
        <div className="absolute inset-0 border-2 border-[#00E5FF]/20 rounded-2xl animate-[spin_4s_linear_infinite]"></div>
      </div>
      <h2 className="text-3xl font-black italic tracking-tighter uppercase mb-2">Compiling Environment</h2>
      <p className="text-[#00E5FF] font-black text-[10px] uppercase tracking-[0.4em] mb-12 animate-pulse">Neural Link Synchronization</p>
      
      <div className="w-full max-w-xs space-y-6">
        {steps.map((step, idx) => (
          <div key={idx} className="flex items-center gap-4 transition-all duration-500">
            {status > idx || (idx === 1 && status === 2) || (idx === 2 && status === 2) ? (
               <CheckCircle2 className="text-[#00E5FF] flex-shrink-0" size={24} />
            ) : (
               <Loader2 className="text-[#C5A059] animate-spin flex-shrink-0" size={24} />
            )}
            <span className={`text-left text-[11px] font-black uppercase tracking-widest ${status > idx || status === 2 ? 'text-white' : 'text-white/20'}`}>
              {step.title}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

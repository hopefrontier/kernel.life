
import React, { useState, useEffect } from 'react';
import { ChevronRight, Globe, UserCheck, LogIn, UserPlus, ArrowLeft, Loader2, AlertTriangle } from 'lucide-react';
import { db } from '../services/storageService';
import { checkContentSafety } from '../services/geminiService';
import { User } from '../types';

const languages = ['English', 'Spanish', 'French', 'German', 'Italian', 'Arabic'];
const levels = ['Beginner (A1)', 'Elementary (A2)', 'Intermediate (B1)', 'Upper Intermediate (B2)', 'Advanced (C1)', 'Mastery (C2)'];
const commonInterests = ['Travel', 'Business', 'Culture', 'Technology', 'Cooking', 'Movies', 'Sports', 'GenZ'];

interface WelcomeScreenProps {
  onStart: (name: string, native: string, target: string, level: string, interests: string) => void;
  onContinue: (user: User) => void;
  onBan: () => void;
}

type ViewState = 'SPLASH' | 'LOGIN' | 'CONFIRM' | 'SIGNUP';

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStart, onContinue, onBan }) => {
  const [view, setView] = useState<ViewState>('SPLASH');
  const [loginName, setLoginName] = useState('');
  const [loginId, setLoginId] = useState('');
  const [foundUser, setFoundUser] = useState<User | null>(null);
  const [error, setError] = useState('');
  const [signupStep, setSignupStep] = useState(1);
  const [name, setName] = useState('');
  const [native, setNative] = useState('English');
  const [target, setTarget] = useState('');
  const [level, setLevel] = useState('Beginner (A1)');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [customInterest, setCustomInterest] = useState('');
  const [isChecking, setIsChecking] = useState(false);
  const [showYellowCard, setShowYellowCard] = useState(false);

  const handleLoginSearch = () => {
    setError('');
    const user = db.findUser(loginName, loginId);
    if (user) {
      if (user.isBanned) { setError("Account suspended."); return; }
      setFoundUser(user);
      setView('CONFIRM');
    } else setError('User not found.');
  };

  const nextStep = async () => {
    setIsChecking(true);
    try {
      if (signupStep === 1 && name) {
        const check = await checkContentSafety(name);
        if (!check.isSafe) { setShowYellowCard(true); setIsChecking(false); return; }
        setSignupStep(2);
      } 
      else if (signupStep === 2 && target) setSignupStep(3);
      else if (signupStep === 3) setSignupStep(4);
      else if (signupStep === 4) {
        if (customInterest) {
          const check = await checkContentSafety(customInterest);
          if (!check.isSafe) { setShowYellowCard(true); setIsChecking(false); return; }
        }
        onStart(name, native, target, level, [...selectedInterests, customInterest].filter(Boolean).join(', '));
      }
    } catch (e) { console.error(e); } finally { setIsChecking(false); }
  };

  const renderSplash = () => (
    <div className="flex flex-col h-full p-12 justify-between bg-[#050505] text-white relative overflow-hidden">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-[#C5A059]/10 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="mt-32 relative z-10 text-center">
        <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mb-10 mx-auto border border-white/10">
          <Globe size={32} className="text-[#C5A059]" />
        </div>
        <h1 className="text-5xl font-black mb-4 tracking-tighter uppercase leading-[0.9]">
          kernel<br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E2B04A] to-[#C5A059]">Language Core</span>
        </h1>
        <p className="text-[#00E5FF] text-[10px] font-black uppercase tracking-[0.2em] max-w-[300px] mx-auto leading-relaxed mt-6 italic">
          master any language ( any skill soon!!!) at a record time with kernel
        </p>
      </div>

      <div className="space-y-4 relative z-10 mb-12">
        <button 
          onClick={() => setView('SIGNUP')} 
          className="w-full bg-gradient-to-r from-[#E2B04A] to-[#C5A059] text-black py-5 px-10 rounded-full font-black text-sm uppercase flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(197,160,89,0.3)] hover:scale-[1.02] transition-all active:scale-95"
        >
          <UserPlus size={20} strokeWidth={3} />
          <span>Initialize Profile</span>
        </button>
        <button 
          onClick={() => setView('LOGIN')} 
          className="w-full bg-transparent border-2 border-[#00E5FF] text-[#00E5FF] py-5 px-10 rounded-full font-black text-sm uppercase flex items-center justify-center gap-3 hover:bg-[#00E5FF]/5 transition-all active:scale-95 shadow-[0_0_20px_rgba(0,229,255,0.1)]"
        >
          <LogIn size={20} />
          <span>Continue Session</span>
        </button>
      </div>
    </div>
  );

  const renderSignup = () => (
    <div className="flex flex-col h-full bg-[#050505] p-10 relative text-white">
       {showYellowCard && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-xl p-8 animate-in fade-in">
          <div className="bg-[#0a0a0a] border border-[#C5A059]/30 rounded-[3rem] p-10 w-full max-w-sm text-center shadow-2xl">
             <div className="w-20 h-20 bg-[#C5A059]/10 text-[#C5A059] rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-inner border border-[#C5A059]/20">
               <AlertTriangle size={48} strokeWidth={3} />
             </div>
             <h2 className="text-3xl font-black text-white mb-4 tracking-tighter uppercase italic">Safety Protocol</h2>
             <p className="text-white/40 font-bold mb-10 leading-relaxed uppercase text-[10px] tracking-widest">Input rejected. Content violates communication policy. Insults, politics, or sensitive themes are unauthorized.</p>
             <button onClick={() => setShowYellowCard(false)} className="w-full py-5 bg-[#C5A059] text-black rounded-full font-black uppercase text-xs tracking-widest shadow-xl active:scale-95 transition-transform">Reset Input</button>
          </div>
        </div>
      )}

      <div className="mb-12 flex items-center justify-between">
        <button onClick={() => signupStep === 1 ? setView('SPLASH') : setSignupStep(s => s - 1)} className="p-4 bg-white/5 text-white/60 rounded-2xl hover:bg-white/10"><ArrowLeft size={24} /></button>
        <div className="h-1 flex-1 mx-8 bg-white/10 rounded-full overflow-hidden flex">
          <div className={`h-full bg-[#00E5FF] transition-all duration-700 shadow-[0_0_10px_rgba(0,229,255,0.5)]`} style={{ width: `${(signupStep / 4) * 100}%` }} />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar scroll-container">
        {signupStep === 1 && (
          <div className="animate-in fade-in slide-in-from-right-10 duration-500">
            <h2 className="text-4xl font-black text-white mb-4 tracking-tighter uppercase leading-none italic">Identify<br />Entity</h2>
            <p className="text-[#C5A059] font-black text-[10px] uppercase tracking-[0.2em] mb-12">Registering your presence in kernel.</p>
            <input 
              type="text" 
              value={name} 
              onChange={e => setName(e.target.value)} 
              placeholder="YOUR NAME" 
              autoFocus 
              className="w-full p-8 rounded-3xl bg-white/5 border border-white/10 focus:border-[#C5A059] transition-all outline-none text-2xl font-black uppercase placeholder-white/10" 
            />
          </div>
        )}

        {signupStep === 2 && (
          <div className="animate-in fade-in slide-in-from-right-10 duration-500 space-y-12">
             <h2 className="text-4xl font-black text-white tracking-tighter uppercase italic leading-none">Global<br />Settings</h2>
             <div className="space-y-8">
                <div>
                   <label className="block text-[10px] font-black text-[#C5A059] mb-5 ml-2 uppercase tracking-[0.3em]">Native Language</label>
                   <div className="grid grid-cols-2 gap-3">
                     {languages.map(l => (
                       <button key={l} onClick={() => setNative(l)} className={`p-4 rounded-2xl border text-xs font-black uppercase transition-all ${native === l ? 'border-[#C5A059] bg-[#C5A059]/10 text-[#C5A059]' : 'border-white/5 bg-white/5 text-white/40 hover:border-white/20'}`}>{l}</button>
                     ))}
                   </div>
                </div>
                <div>
                   <label className="block text-[10px] font-black text-[#00E5FF] mb-5 ml-2 uppercase tracking-[0.3em]">Target Specialization</label>
                   <div className="grid grid-cols-2 gap-3">
                     {languages.filter(l => l !== native).map(l => (
                       <button key={l} onClick={() => setTarget(l)} className={`p-4 rounded-2xl border text-xs font-black uppercase transition-all ${target === l ? 'border-[#00E5FF] bg-[#00E5FF]/10 text-[#00E5FF]' : 'border-white/5 bg-white/5 text-white/40 hover:border-white/20'}`}>{l}</button>
                     ))}
                   </div>
                </div>
             </div>
          </div>
        )}

        {signupStep === 3 && (
          <div className="animate-in fade-in slide-in-from-right-10 duration-500 space-y-12">
             <h2 className="text-4xl font-black text-white tracking-tighter uppercase italic leading-none">Experience<br />Phase</h2>
             <div className="grid grid-cols-1 gap-4">
               {levels.map(l => (
                 <button key={l} onClick={() => setLevel(l)} className={`p-6 rounded-[2rem] border text-left transition-all flex items-center justify-between ${level === l ? 'border-[#C5A059] bg-[#C5A059]/10' : 'border-white/5 bg-white/5 hover:border-white/20'}`}>
                    <span className={`text-sm font-black uppercase tracking-widest ${level === l ? 'text-[#C5A059]' : 'text-white/40'}`}>{l}</span>
                    {level === l && <div className="w-4 h-4 rounded-full bg-[#C5A059] shadow-[0_0_10px_rgba(197,160,89,0.5)]" />}
                 </button>
               ))}
             </div>
          </div>
        )}

        {signupStep === 4 && (
          <div className="animate-in fade-in slide-in-from-right-10 duration-500 space-y-10">
             <h2 className="text-4xl font-black text-white tracking-tighter uppercase italic leading-none">Operational<br />Domains</h2>
             <div className="flex flex-wrap gap-3">
                {commonInterests.map(interest => (
                  <button key={interest} onClick={() => setSelectedInterests(prev => prev.includes(interest) ? prev.filter(i => i !== interest) : [...prev, interest])} className={`px-6 py-4 rounded-2xl border text-[10px] font-black uppercase tracking-widest transition-all ${selectedInterests.includes(interest) ? 'bg-[#00E5FF]/10 border-[#00E5FF] text-[#00E5FF]' : 'bg-white/5 border-white/5 text-white/40 hover:border-white/20'}`}>{interest}</button>
                ))}
             </div>
             <input 
              type="text" 
              value={customInterest} 
              onChange={e => setCustomInterest(e.target.value)} 
              placeholder="ADDITIONAL DOMAINS..." 
              className="w-full p-6 rounded-2xl bg-white/5 border border-white/10 focus:border-[#00E5FF] outline-none font-black text-sm uppercase placeholder-white/10" 
             />
          </div>
        )}
      </div>

      <button onClick={nextStep} disabled={(signupStep === 1 && !name) || (signupStep === 2 && !target) || (signupStep === 4 && selectedInterests.length === 0 && !customInterest) || isChecking} className="bg-gradient-to-r from-[#E2B04A] to-[#C5A059] text-black py-6 rounded-full font-black text-sm uppercase disabled:opacity-30 shadow-[0_0_20px_rgba(197,160,89,0.3)] hover:scale-[1.02] transition-all active:scale-95 flex items-center justify-center gap-5 mt-12 mb-10">
        {isChecking ? <Loader2 className="animate-spin" size={20} /> : signupStep === 4 ? 'Confirm Initialization' : 'Advance Phase'}
      </button>
    </div>
  );

  const renderLogin = () => (
    <div className="flex flex-col h-full bg-[#050505] p-10 animate-in fade-in slide-in-from-bottom-5 duration-500 text-white">
      <button onClick={() => setView('SPLASH')} className="w-fit p-4 bg-white/5 text-white/60 rounded-2xl mb-12"><ArrowLeft size={24} /></button>
      <h2 className="text-4xl font-black text-white mb-4 tracking-tighter uppercase italic">Authorize<br />Identity</h2>
      
      <div className="space-y-6 flex-1 mt-12">
        <input type="text" value={loginName} onChange={e => setLoginName(e.target.value)} placeholder="ENTITY NAME" className="w-full p-6 rounded-2xl bg-white/5 border border-white/10 focus:border-[#C5A059] outline-none font-black text-sm uppercase placeholder-white/10" />
        <input type="text" value={loginId} onChange={e => setLoginId(e.target.value)} placeholder="CORE ID" className="w-full p-6 rounded-2xl bg-white/5 border border-white/10 focus:border-[#00E5FF] outline-none font-black text-sm uppercase placeholder-white/10" />
        {error && <p className="text-red-500 font-black text-[10px] uppercase tracking-widest px-2">{error}</p>}
        <button 
          onClick={handleLoginSearch} 
          className="w-full py-6 bg-gradient-to-r from-[#E2B04A] to-[#C5A059] text-black rounded-full font-black text-sm uppercase shadow-[0_0_20px_rgba(197,160,89,0.3)] active:scale-95 mt-10"
        >
          Verify Link
        </button>
      </div>
    </div>
  );

  const renderConfirm = () => (
    <div className="flex flex-col h-full bg-[#050505] p-10 animate-in fade-in slide-in-from-bottom-5 duration-500 justify-center text-white text-center">
      <div className="mb-10">
        <div className="w-20 h-20 bg-[#C5A059]/10 text-[#C5A059] rounded-2xl flex items-center justify-center mx-auto mb-6 border border-[#C5A059]/20">
          <UserCheck size={40} />
        </div>
        <h2 className="text-4xl font-black text-white mb-2 uppercase italic tracking-tighter">Authorized</h2>
        <p className="text-[#00E5FF] font-black text-[10px] uppercase tracking-[0.3em]">Protocol Verified</p>
      </div>

      {foundUser && (
        <div className="bg-white/5 p-8 rounded-[2rem] mb-12 border border-white/10 text-left">
          <div className="space-y-6">
            <div>
              <span className="text-[10px] font-black text-white/30 uppercase tracking-widest block mb-1">Entity</span>
              <span className="text-xl font-black text-[#C5A059] uppercase">{foundUser.name}</span>
            </div>
            <div>
               <span className="text-[10px] font-black text-white/30 uppercase tracking-widest block mb-1">Specialization</span>
               <span className="text-sm font-black text-white uppercase">{foundUser.preferences.targetLanguage} Master</span>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        <button 
          onClick={() => foundUser && onContinue(foundUser)} 
          className="w-full py-6 bg-gradient-to-r from-[#E2B04A] to-[#C5A059] text-black rounded-full font-black text-sm uppercase shadow-[0_0_20px_rgba(197,160,89,0.3)] active:scale-95 transition-transform"
        >
          Enter kernel
        </button>
        <button 
          onClick={() => { setView('LOGIN'); setFoundUser(null); }} 
          className="w-full py-4 text-white/40 font-black text-[10px] uppercase tracking-widest hover:text-white transition-colors"
        >
          Switch Protocol
        </button>
      </div>
    </div>
  );

  switch (view) {
    case 'LOGIN': return renderLogin();
    case 'CONFIRM': return renderConfirm();
    case 'SIGNUP': return renderSignup();
    default: return renderSplash();
  }
};


import React from 'react';
import { Play, Check, Flame, Trophy } from 'lucide-react';
import { TeacherPersona, UserPreferences, AppState } from '../types';
import { Header } from '../components/Layout';

interface HomeScreenProps {
  persona: TeacherPersona;
  userPrefs: UserPreferences;
  onNavigate: (tab: AppState) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ persona, userPrefs, onNavigate }) => {
  return (
    <div className="flex flex-col h-full bg-[#050505] overflow-y-auto pb-4 no-scrollbar">
      <Header title="Daily Workspace" subtitle={`Specialization • ${userPrefs.targetLanguage}`} />

      <div className="px-6 py-4">
        <div className="bg-gradient-to-br from-white/10 to-white/5 rounded-[2rem] p-8 border border-white/10 shadow-2xl relative overflow-hidden group">
          <div className="relative z-10 text-center">
            <div className="flex flex-col items-center mb-6">
              <div className="w-16 h-16 rounded-2xl bg-[#C5A059]/10 border border-[#C5A059]/20 flex items-center justify-center text-2xl font-black text-[#C5A059] shadow-inner mb-4">
                K
              </div>
              <div>
                <p className="text-[#00E5FF] text-[8px] font-black uppercase tracking-[0.3em] opacity-80">Mentor</p>
                <h3 className="font-black text-xl text-white uppercase tracking-tight">Kernel</h3>
              </div>
            </div>
            <p className="text-sm italic font-medium mb-8 leading-tight text-white/70">"{persona.catchphrase}"</p>
            <button 
              onClick={() => onNavigate(AppState.TUTOR)}
              className="bg-gradient-to-r from-[#E2B04A] to-[#C5A059] text-black px-10 py-3.5 rounded-full font-black text-[10px] uppercase shadow-lg shadow-[#C5A059]/20 hover:scale-105 transition-all active:scale-95"
            >
              Start Conversation
            </button>
          </div>
          <div className="absolute -top-10 -right-10 w-48 h-48 bg-[#C5A059]/5 rounded-full blur-3xl"></div>
        </div>
      </div>

      <div className="px-6 grid grid-cols-2 gap-4 mb-10">
        <div className="bg-white/5 p-6 rounded-3xl border border-white/10 flex items-center gap-4 transition-transform hover:scale-105">
          <div className="p-3 bg-[#C5A059]/10 text-[#C5A059] rounded-2xl">
            <Flame size={24} fill="currentColor" />
          </div>
          <div>
            <p className="text-xl font-black text-white leading-none tracking-tighter">1 DAY</p>
            <p className="text-[8px] font-black text-[#C5A059] uppercase tracking-tighter mt-1 opacity-60">Streak</p>
          </div>
        </div>
        <div className="bg-white/5 p-6 rounded-3xl border border-white/10 flex items-center gap-4 transition-transform hover:scale-105">
          <div className="p-3 bg-[#00E5FF]/10 text-[#00E5FF] rounded-2xl">
            <Trophy size={24} fill="currentColor" />
          </div>
          <div>
            <p className="text-xl font-black text-white leading-none tracking-tighter">0 XP</p>
            <p className="text-[8px] font-black text-[#00E5FF] uppercase tracking-tighter mt-1 opacity-60">Level</p>
          </div>
        </div>
      </div>

      <div className="px-6">
        <h3 className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] mb-6 flex items-center gap-4">
          MISSIONS
          <div className="flex-1 h-[1px] bg-white/10"></div>
        </h3>
        <div className="space-y-4 pb-10">
          <TaskCard 
            title="Grammar Pulse" 
            desc="5 min • Structure Training" 
            completed={true} 
            icon={<Check size={18} strokeWidth={4} />}
          />
          <TaskCard 
            title="Arcade Protocol" 
            desc="10 min • Recall Challenge" 
            onClick={() => onNavigate(AppState.GAMES)}
            cta="Play"
            progress={45}
          />
          <TaskCard 
            title="Mentor Chat" 
            desc="15 min • Real Interaction" 
            onClick={() => onNavigate(AppState.TUTOR)}
            cta="Talk"
            progress={10}
          />
        </div>
      </div>
    </div>
  );
};

const TaskCard = ({ title, desc, completed, onClick, cta, icon, progress }: any) => (
  <div 
    onClick={onClick}
    className={`p-6 rounded-[2rem] border transition-all ${
      completed 
        ? 'bg-white/5 border-white/5 opacity-50' 
        : 'bg-white/5 border-white/10 hover:border-white/20 hover:bg-white/[0.07] cursor-pointer'
    }`}
  >
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-transform ${
          completed ? 'bg-[#C5A059] text-black shadow-[0_0_15px_rgba(197,160,89,0.3)]' : 'bg-white/5 text-white/40'
        }`}>
          {completed ? icon : <Play size={18} fill="currentColor" />}
        </div>
        <div>
          <h4 className={`font-black text-sm uppercase tracking-tight ${completed ? 'text-[#C5A059]' : 'text-white'}`}>{title}</h4>
          <p className="text-[9px] font-black uppercase tracking-widest text-white/30 mt-1">{desc}</p>
        </div>
      </div>
      {cta && !completed && (
        <span className="text-[8px] font-black border border-[#00E5FF] text-[#00E5FF] px-4 py-2 rounded-full uppercase hover:bg-[#00E5FF] hover:text-black transition-all">
          {cta}
        </span>
      )}
    </div>
    {!completed && progress !== undefined && (
      <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
        <div 
          className="h-full bg-[#00E5FF] shadow-[0_0_8px_rgba(0,229,255,0.5)] transition-all duration-1000" 
          style={{ width: `${progress}%` }} 
        />
      </div>
    )}
  </div>
);

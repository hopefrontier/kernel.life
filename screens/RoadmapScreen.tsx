
import React from 'react';
import { CheckCircle, Circle, Lock } from 'lucide-react';
import { Roadmap, TeacherPersona } from '../types';
import { Header } from '../components/Layout';

interface RoadmapScreenProps {
  roadmap: Roadmap;
  persona: TeacherPersona;
}

export const RoadmapScreen: React.FC<RoadmapScreenProps> = ({ roadmap, persona }) => {
  return (
    <div className="flex flex-col h-full bg-[#050505] overflow-y-auto pb-10 no-scrollbar">
      <Header title="Mission Journey" subtitle="4-Week Adaptive Roadmap" />
      
      <div className="p-8 relative">
        <div className="absolute left-12 top-10 bottom-0 w-[1px] bg-white/10 z-0" />

        <div className="space-y-10 relative z-10">
          {roadmap.weeks.map((week, idx) => {
            const isCurrent = idx === 0;
            const isLocked = idx > 0;

            return (
              <div key={week.week} className="flex gap-6">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 border transition-all ${
                  isCurrent 
                    ? 'bg-[#C5A059] border-[#C5A059]/50 text-black shadow-[0_0_15px_rgba(197,160,89,0.4)] scale-110' 
                    : isLocked 
                      ? 'bg-white/5 border-white/10 text-white/20' 
                      : 'bg-[#00E5FF] border-[#00E5FF]/50 text-black shadow-[0_0_15px_rgba(0,229,255,0.4)]'
                }`}>
                  {isCurrent ? <Circle size={14} fill="currentColor" /> : isLocked ? <Lock size={14} /> : <CheckCircle size={16} />}
                </div>

                <div className={`flex-1 p-6 rounded-[2.5rem] border transition-all ${
                  isCurrent 
                    ? 'bg-white/5 border-[#C5A059]/30 shadow-2xl' 
                    : 'bg-white/[0.02] border-white/5 opacity-40'
                }`}>
                  <div className="flex justify-between items-start mb-4">
                    <span className={`text-[10px] font-black uppercase tracking-[0.3em] ${
                      isCurrent ? 'text-[#C5A059]' : 'text-white/20'
                    }`}>Phase 0{week.week}</span>
                    {isCurrent && <span className="text-[9px] border border-[#00E5FF] text-[#00E5FF] px-3 py-1 rounded-full font-black uppercase tracking-widest">Active</span>}
                  </div>
                  
                  <h3 className={`font-black text-lg uppercase tracking-tight italic mb-1 ${isLocked ? 'text-white/30' : 'text-white'}`}>
                    {week.theme}
                  </h3>
                  <p className={`text-[10px] font-bold uppercase tracking-widest mb-6 ${isLocked ? 'text-white/10' : 'text-white/40'}`}>
                    Strategic Focus: {week.focus}
                  </p>

                  <div className={`text-xs font-semibold p-4 rounded-2xl border ${
                    isCurrent ? 'bg-black/40 border-white/5 text-white/80' : 'bg-transparent border-transparent text-white/10'
                  }`}>
                    <strong className="text-[#00E5FF] uppercase text-[9px] block mb-1">Primary Objective</strong>
                    {week.activity}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
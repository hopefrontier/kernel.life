
import React from 'react';
import { BookOpen, Headphones, PenTool, Zap, ChevronRight, Binary } from 'lucide-react';
import { Header } from '../components/Layout';

interface SkillBoostsHubProps {
  onSelectBoost: (boost: 'reading' | 'listening' | 'writing') => void;
}

export const SkillBoostsHub: React.FC<SkillBoostsHubProps> = ({ onSelectBoost }) => {
  return (
    <div className="flex flex-col h-full bg-[#050505] overflow-y-auto no-scrollbar pb-10">
      <Header title="Skill Boosts" subtitle="Precision Optimization" />

      <div className="p-6 space-y-4">
        <BoostCard 
          icon={<BookOpen size={24} />}
          title="Reading"
          desc="Narrative Comprehension"
          accent="text-[#00E5FF]"
          onClick={() => onSelectBoost('reading')}
        />
        <BoostCard 
          icon={<Headphones size={24} />}
          title="Listening"
          desc="Aural Decoding"
          accent="text-[#C5A059]"
          onClick={() => onSelectBoost('listening')}
        />
        <BoostCard 
          icon={<PenTool size={24} />}
          title="Writing"
          desc="Syntactic Production"
          accent="text-[#00E5FF]"
          onClick={() => onSelectBoost('writing')}
        />
      </div>

      <div className="px-10 mt-12 text-center">
        <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-[1.5rem] flex items-center justify-center mx-auto mb-6 text-[#C5A059] shadow-[0_0_20px_rgba(197,160,89,0.1)]">
          <Binary size={32} />
        </div>
        <h3 className="text-xl font-black text-white uppercase italic tracking-tighter mb-2">Neural Link</h3>
        <p className="text-[10px] text-white/30 font-black uppercase tracking-[0.3em] leading-relaxed">High-frequency exercises designed to bypass standard translation plateaus.</p>
      </div>
    </div>
  );
};

const BoostCard = ({ icon, title, desc, accent, onClick }: any) => (
  <button 
    onClick={onClick}
    className="w-full bg-white/5 p-6 rounded-[2rem] border border-white/10 hover:border-white/20 transition-all text-left flex items-center justify-between group overflow-hidden relative"
  >
    <div className="flex items-center gap-5 relative z-10">
      <div className={`w-14 h-14 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center ${accent} shadow-inner group-hover:scale-110 transition-transform`}>
        {icon}
      </div>
      <div>
        <h4 className="text-sm font-black text-white uppercase tracking-widest mb-1">{title}</h4>
        <p className="text-[9px] font-black text-white/30 uppercase tracking-widest">{desc}</p>
      </div>
    </div>
    <ChevronRight size={20} className="text-white/20 group-hover:text-white transition-colors relative z-10" />
    <div className={`absolute top-0 right-0 w-24 h-24 blur-[50px] opacity-10 pointer-events-none transition-opacity ${accent.includes('00E5FF') ? 'bg-[#00E5FF]' : 'bg-[#C5A059]'}`}></div>
  </button>
);
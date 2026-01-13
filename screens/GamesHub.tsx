
import React from 'react';
import { Gamepad2, Headphones, MessageCircle, BookOpen } from 'lucide-react';
import { Header } from '../components/Layout';

interface GamesHubProps {
  onPlay: (gameType: string) => void;
}

export const GamesHub: React.FC<GamesHubProps> = ({ onPlay }) => {
  return (
    <div className="flex flex-col h-full bg-[#050505] overflow-y-auto no-scrollbar pb-10">
      <Header title="Neural Arcade" subtitle="Cognitive Recall Training" />
      
      <div className="p-6 grid gap-4">
        <GameCard 
          icon={<Gamepad2 size={24} />}
          accent="text-[#C5A059]"
          title="Vocab Blast"
          subtitle="Quick-fire recall"
          onClick={() => onPlay('vocab')}
        />
        <GameCard 
          icon={<MessageCircle size={24} />}
          accent="text-[#00E5FF]"
          title="Speak Up"
          subtitle="Oral Production"
          onClick={() => {}}
          locked
        />
        <GameCard 
          icon={<Headphones size={24} />}
          accent="text-[#C5A059]"
          title="Audio Match"
          subtitle="Listening skills"
          onClick={() => {}}
          locked
        />
        <GameCard 
          icon={<BookOpen size={24} />}
          accent="text-[#00E5FF]"
          title="Story Time"
          subtitle="Comprehension"
          onClick={() => {}}
          locked
        />
      </div>
    </div>
  );
};

const GameCard = ({ icon, accent, title, subtitle, onClick, locked }: any) => (
  <button 
    onClick={onClick}
    disabled={locked}
    className={`relative text-left rounded-[2rem] p-6 border transition-all active:scale-95 ${
      locked 
        ? 'opacity-30 border-white/5 bg-transparent grayscale' 
        : 'bg-white/5 border-white/10 hover:border-white/20 hover:bg-white/[0.08] shadow-lg'
    }`}
  >
    <div className="flex items-center gap-6 relative z-10">
      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center bg-black/40 border border-white/5 ${accent}`}>
        {icon}
      </div>
      <div>
        <h3 className="font-black text-sm uppercase tracking-widest text-white">{title}</h3>
        <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest mt-1">{subtitle}</p>
        {locked && <span className="text-[8px] border border-white/20 text-white/20 px-3 py-1 rounded-full font-black uppercase tracking-widest mt-3 inline-block">Unauthorized</span>}
      </div>
    </div>
  </button>
);
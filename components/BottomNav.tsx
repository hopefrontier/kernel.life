
import React from 'react';
import { Home, Map, Gamepad2, MessageCircle, Zap } from 'lucide-react';
import { AppState } from '../types';

interface BottomNavProps {
  currentTab: AppState;
  onTabChange: (tab: AppState) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentTab, onTabChange }) => {
  const navItems = [
    { id: AppState.HOME, icon: Home, label: 'Today' },
    { id: AppState.ROADMAP, icon: Map, label: 'Roadmap' },
    { id: AppState.SKILL_BOOSTS, icon: Zap, label: 'Boosts' },
    { id: AppState.GAMES, icon: Gamepad2, label: 'Arcade' },
    { id: AppState.TUTOR, icon: MessageCircle, label: 'Mentor' },
  ];

  return (
    <nav className="bg-[#0a0a0a] border-t border-white/10 px-4 py-5 flex justify-between items-center pb-12 sticky bottom-0 z-20">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = currentTab === item.id;
        
        return (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`flex flex-col items-center gap-2 transition-all active:scale-75 flex-1 ${
              isActive ? 'text-[#C5A059]' : 'text-white/40 hover:text-white/60'
            }`}
          >
            <div className={`p-2.5 rounded-[1.25rem] transition-all duration-300 ${isActive ? 'bg-white/5 scale-110' : ''}`}>
               <Icon size={24} strokeWidth={isActive ? 3 : 2} />
            </div>
            <span className={`text-[8px] font-black uppercase tracking-[0.1em] ${isActive ? 'opacity-100' : 'opacity-50'}`}>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};


import React from 'react';
import { Smartphone, Tablet, Monitor } from 'lucide-react';
import { ViewMode } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  className?: string;
  mode?: ViewMode;
  onModeChange?: (mode: ViewMode) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, className = "", mode = 'MOBILE', onModeChange }) => {
  const maxWidthClass = mode === 'PC' ? 'max-w-5xl' : mode === 'TAB' ? 'max-w-2xl' : 'max-w-md';

  return (
    <div className={`h-full w-full bg-[#050505] flex flex-col mx-auto shadow-2xl overflow-hidden relative border-x border-white/5 transition-all duration-500 ${maxWidthClass} ${className}`}>
      {children}
      {onModeChange && (
        <div className="fixed top-4 right-4 z-50 flex gap-2 bg-black/40 backdrop-blur-md p-1.5 rounded-full border border-white/10">
          <button onClick={() => onModeChange('MOBILE')} className={`p-2 rounded-full transition-colors ${mode === 'MOBILE' ? 'text-[#00E5FF] bg-white/5' : 'text-white/40'}`}><Smartphone size={16}/></button>
          <button onClick={() => onModeChange('TAB')} className={`p-2 rounded-full transition-colors ${mode === 'TAB' ? 'text-[#00E5FF] bg-white/5' : 'text-white/40'}`}><Tablet size={16}/></button>
          <button onClick={() => onModeChange('PC')} className={`p-2 rounded-full transition-colors ${mode === 'PC' ? 'text-[#00E5FF] bg-white/5' : 'text-white/40'}`}><Monitor size={16}/></button>
        </div>
      )}
    </div>
  );
};

export const Header: React.FC<{ title: string; subtitle?: string }> = ({ title, subtitle }) => (
  <header className="px-6 pt-12 pb-6 bg-[#050505] border-b border-white/5 sticky top-0 z-10 text-center">
    <h1 className="text-2xl font-extrabold text-white tracking-tight uppercase">
      {title.split(' ').map((word, i) => (
        <span key={i} className={i % 2 === 1 ? 'text-[#C5A059]' : ''}>{word} </span>
      ))}
    </h1>
    {subtitle && <p className="text-[10px] font-black text-[#00E5FF] uppercase tracking-[0.2em] mt-1 opacity-80">{subtitle}</p>}
  </header>
);

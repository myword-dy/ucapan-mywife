import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="fixed bottom-6 left-0 right-0 z-30 flex justify-center pointer-events-none select-none">
      <div className="glass-panel px-5 py-2 rounded-full border border-pink-500/10 pointer-events-auto shadow-md hover:border-pink-500/35 hover:scale-105 active:scale-95 transition-all duration-300 group">
        <p className="text-[11px] font-sans tracking-widest text-pink-300/60 uppercase">
          Made with <span className="text-rose-500 inline-block animate-pulse duration-1000 scale-110 group-hover:scale-125 transition-transform">❤️</span> by <span className="font-semibold text-gradient-rose-gold group-hover:text-rosepastel transition-colors">Dandy</span>
        </p>
      </div>
    </footer>
  );
};

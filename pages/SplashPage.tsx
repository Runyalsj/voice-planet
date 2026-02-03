
import React from 'react';

const SplashPage: React.FC = () => {
  return (
    <div className="h-screen w-full flex flex-col items-center justify-between bg-background-dark relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-[#4b2bee] via-[#7c3aed] to-[#131022] opacity-80" />
      
      <div className="flex-1 flex flex-col items-center justify-center z-10">
        <div className="relative flex items-center justify-center w-40 h-40 rounded-[2.5rem] bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl animate-pulse">
           <span className="material-symbols-outlined text-[5rem] text-white drop-shadow-lg filled-icon">graphic_eq</span>
           <div className="absolute -right-4 -top-4 w-12 h-12 rounded-full bg-blue-400/30 blur-xl"></div>
           <div className="absolute -left-4 -bottom-4 w-16 h-16 rounded-full bg-purple-500/30 blur-xl"></div>
        </div>
      </div>

      <div className="z-10 pb-16 flex flex-col items-center gap-4">
        <h1 className="text-white text-5xl font-black tracking-wider drop-shadow-md">音语星球</h1>
        <p className="text-white/70 tracking-[0.3em] font-medium uppercase">Voice Planet</p>
        <div className="mt-8 flex gap-2">
          <div className="h-1.5 w-1.5 rounded-full bg-white/40"></div>
          <div className="h-1.5 w-8 rounded-full bg-white"></div>
          <div className="h-1.5 w-1.5 rounded-full bg-white/40"></div>
        </div>
      </div>
    </div>
  );
};

export default SplashPage;

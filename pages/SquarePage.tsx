
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { MOCK_LOGS } from '../constants';

const SquarePage: React.FC = () => {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState('全部');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [currentTimeLeft, setCurrentTimeLeft] = useState<{ [key: string]: number }>({});
  const timerRef = useRef<any>(null);

  const categories = ['全部', '热门', '关注'];

  // Helper to convert "M:SS" to seconds
  const parseDuration = (duration: string) => {
    const [min, sec] = duration.split(':').map(Number);
    return min * 60 + sec;
  };

  // Helper to format seconds back to "M:SS"
  const formatDuration = (totalSeconds: number) => {
    const min = Math.floor(totalSeconds / 60);
    const sec = totalSeconds % 60;
    return `${min}:${sec.toString().padStart(2, '0')}`;
  };

  const togglePlay = (id: string, originalDuration: string) => {
    if (playingId === id) {
      setPlayingId(null);
      return;
    }

    // Reset previous timer if any
    if (timerRef.current) clearInterval(timerRef.current);

    // Initialize time left if not already set or if starting fresh
    const totalSecs = parseDuration(originalDuration);
    setCurrentTimeLeft(prev => ({ ...prev, [id]: totalSecs }));
    setPlayingId(id);
  };

  const handleGoToChat = (userId: string, userName: string, userAvatar: string) => {
    navigate(`/chat/${userId}`, { 
      state: { name: userName, avatar: userAvatar } 
    });
  };

  useEffect(() => {
    if (playingId) {
      timerRef.current = setInterval(() => {
        setCurrentTimeLeft(prev => {
          const current = prev[playingId];
          if (current <= 1) {
            clearInterval(timerRef.current);
            setPlayingId(null); // Stop playing when finished
            return { ...prev, [playingId]: 0 };
          }
          return { ...prev, [playingId]: current - 1 };
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [playingId]);

  return (
    <div className="p-4 pt-10">
      <header className="flex justify-between items-center mb-8 px-2">
        <h2 className="text-3xl font-black tracking-tight text-white/95">发现心情</h2>
        <button className="size-10 flex items-center justify-center bg-white/5 rounded-full text-white/60 hover:text-white transition-all active:scale-95 border border-white/5">
          <span className="material-symbols-outlined !text-[22px]">search</span>
        </button>
      </header>

      {/* Category Tabs - Apple Style */}
      <div className="flex gap-2 mb-8 overflow-x-auto no-scrollbar">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`h-10 px-6 rounded-full text-xs font-bold transition-all duration-300 ${
              activeCategory === cat 
                ? 'bg-white text-black shadow-xl shadow-white/5' 
                : 'bg-white/5 text-text-secondary hover:bg-white/10'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="space-y-6">
        {MOCK_LOGS.map((log) => {
          const isPlaying = playingId === log.id;
          const timeLeft = currentTimeLeft[log.id] !== undefined ? currentTimeLeft[log.id] : parseDuration(log.duration);
          const displayTime = isPlaying ? formatDuration(timeLeft) : log.duration;

          return (
            <article key={log.id} className="bg-surface-dark/40 backdrop-blur-md rounded-[2rem] p-5 border border-white/5 shadow-sm group transition-all hover:bg-surface-dark/60">
               <div className="flex items-start gap-4">
                 <div className="flex-1 min-w-0">
                   {/* User Info */}
                   <div className="flex items-center gap-3 mb-6">
                      <div className="relative">
                        <img src={log.userAvatar} className="size-9 rounded-full object-cover ring-2 ring-white/5 shadow-lg" alt={log.userName} />
                        <div className="absolute -bottom-1 -right-1 size-4 bg-primary rounded-full border-2 border-[#1e1933] flex items-center justify-center">
                           <span className="text-[8px]">✨</span>
                        </div>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-black text-white/90 truncate">{log.title}</p>
                        <p className="text-[10px] text-text-secondary font-bold uppercase tracking-wider opacity-60">
                          {log.userName} • {log.timestamp}
                        </p>
                      </div>
                   </div>
                   
                   {/* Audio Status Indicator - Apple Aesthetic with Countdown */}
                   <div className="mb-4">
                      <div className={`inline-flex items-center gap-3 px-4 py-2 rounded-full border transition-all duration-500 ${isPlaying ? 'bg-primary/20 border-primary/30' : 'bg-white/5 border-white/5'}`}>
                         <div className="flex items-center gap-0.5 h-4 w-5">
                            {[1, 2, 3].map((bar) => (
                              <div 
                                key={bar}
                                className={`w-0.5 rounded-full bg-primary transition-all duration-500 ${isPlaying ? 'animate-audio-wave' : 'h-1.5 opacity-40'}`}
                                style={{ 
                                  animationDelay: isPlaying ? `${bar * 0.15}s` : '0s',
                                  height: isPlaying ? '100%' : '6px'
                                }}
                              />
                            ))}
                         </div>
                         <span className={`text-xs font-mono font-bold tracking-tight transition-colors min-w-[32px] ${isPlaying ? 'text-primary' : 'text-text-secondary'}`}>
                           {displayTime}
                         </span>
                      </div>
                   </div>

                   {/* Action Buttons - Simplified */}
                   <div className="flex items-center gap-3">
                     <button 
                       onClick={() => togglePlay(log.id, log.duration)}
                       className={`h-11 flex items-center px-6 rounded-full gap-2.5 text-xs font-black transition-all active:scale-95 shadow-lg ${
                         isPlaying 
                          ? 'bg-white text-black shadow-white/10 scale-105' 
                          : 'bg-primary text-white shadow-primary/20 hover:brightness-110'
                       }`}
                     >
                       <span className={`material-symbols-outlined !text-[18px] ${isPlaying ? 'filled-icon' : ''}`}>
                         {isPlaying ? 'pause' : 'play_arrow'}
                       </span>
                       {isPlaying ? '暂停' : '听听看'}
                     </button>
                     
                     <button 
                       onClick={() => handleGoToChat(log.userId, log.userName, log.userAvatar)}
                       className="size-11 rounded-full bg-white/5 flex items-center justify-center text-text-secondary hover:text-primary hover:bg-primary/10 transition-all active:scale-90 border border-white/5"
                       title="发起私聊"
                     >
                       <span className="material-symbols-outlined !text-[18px]">chat_bubble</span>
                     </button>
                   </div>
                 </div>
                 
                 {log.imageUrl && (
                   <div className="w-28 h-28 rounded-2xl overflow-hidden shrink-0 relative shadow-2xl border border-white/5">
                     <img src={log.imageUrl} className="size-full object-cover group-hover:scale-110 transition-transform duration-700" alt="content" />
                     <div className="absolute inset-0 bg-black/10"></div>
                     {isPlaying && (
                       <div className="absolute inset-0 flex items-center justify-center bg-primary/20 backdrop-blur-[1px]">
                          <div className="size-10 rounded-full bg-white/20 backdrop-blur-xl border border-white/30 flex items-center justify-center shadow-inner">
                            <span className="material-symbols-outlined text-white animate-pulse">graphic_eq</span>
                          </div>
                       </div>
                     )}
                   </div>
                 )}
               </div>
            </article>
          );
        })}
      </div>
      
      {/* Decorative background element */}
      <div className="fixed top-1/4 -right-20 size-64 bg-primary/5 blur-[100px] pointer-events-none rounded-full" />
      <div className="fixed bottom-1/4 -left-20 size-64 bg-purple-600/5 blur-[100px] pointer-events-none rounded-full" />
    </div>
  );
};

export default SquarePage;

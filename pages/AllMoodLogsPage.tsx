
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { MOCK_LOGS, MOCK_USER } from '../constants';

const AllMoodLogsPage: React.FC = () => {
  const navigate = useNavigate();
  const [logs, setLogs] = useState([...MOCK_LOGS, ...MOCK_LOGS]); // Mock more data
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [currentTimeLeft, setCurrentTimeLeft] = useState<{ [key: string]: number }>({});
  const timerRef = useRef<any>(null);
  const loaderRef = useRef<HTMLDivElement>(null);
  const userAvatar = MOCK_USER.avatar;

  // Audio Logic
  const parseDuration = (duration: string) => {
    const [min, sec] = duration.split(':').map(Number);
    return min * 60 + sec;
  };
  const formatDuration = (totalSeconds: number) => {
    const min = Math.floor(totalSeconds / 60);
    const sec = totalSeconds % 60;
    return `${min}:${sec.toString().padStart(2, '0')}`;
  };

  const togglePlay = (id: string, originalDuration: string) => {
    if (playingId === id) {
      setPlayingId(null);
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }
    if (timerRef.current) clearInterval(timerRef.current);
    const totalSecs = parseDuration(originalDuration);
    setCurrentTimeLeft(prev => ({ ...prev, [id]: totalSecs }));
    setPlayingId(id);
    timerRef.current = setInterval(() => {
      setCurrentTimeLeft(prev => {
        const current = prev[id];
        if (current <= 1) {
          clearInterval(timerRef.current);
          setPlayingId(null);
          return { ...prev, [id]: parseDuration(originalDuration) };
        }
        return { ...prev, [id]: current - 1 };
      });
    }, 1000);
  };

  // Refresh Logic
  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      setLogs([...MOCK_LOGS, ...MOCK_LOGS]); // Reset to initial
    }, 1500);
  };

  // Load More Logic using Intersection Observer
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !isLoadingMore && logs.length < 20) {
        setIsLoadingMore(true);
        setTimeout(() => {
          const moreLogs = MOCK_LOGS.map(l => ({ ...l, id: l.id + Date.now() }));
          setLogs(prev => [...prev, ...moreLogs]);
          setIsLoadingMore(false);
        }, 1200);
      }
    }, { threshold: 1.0 });

    if (loaderRef.current) observer.observe(loaderRef.current);
    return () => observer.disconnect();
  }, [isLoadingMore, logs]);

  return (
    <div className="min-h-screen bg-background-dark flex flex-col">
      <header className="sticky top-0 z-20 flex items-center justify-between px-4 py-3 bg-background-dark/80 backdrop-blur-md border-b border-white/5">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-white/5 rounded-full transition-colors">
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <h2 className="text-lg font-bold">心情日志库</h2>
        <button onClick={handleRefresh} className={`p-2 transition-all ${isRefreshing ? 'animate-spin text-primary' : ''}`}>
          <span className="material-symbols-outlined">refresh</span>
        </button>
      </header>

      <main className="flex-1 overflow-y-auto p-4 pt-6 pb-20">
        {isRefreshing && (
          <div className="flex flex-col items-center gap-2 mb-6 animate-pulse">
            <div className="size-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="text-[10px] font-bold text-primary uppercase tracking-widest">同步日志中...</p>
          </div>
        )}

        <div className="space-y-4">
          {logs.map((log) => {
            const isPlaying = playingId === log.id;
            const timeLeft = currentTimeLeft[log.id] !== undefined ? currentTimeLeft[log.id] : parseDuration(log.duration);
            const displayTime = isPlaying ? formatDuration(timeLeft) : log.duration;

            return (
              <div 
                key={log.id} 
                onClick={() => togglePlay(log.id, log.duration)}
                className={`bg-surface-dark/40 p-5 rounded-[2rem] border transition-all duration-300 active:scale-[0.98] cursor-pointer ${isPlaying ? 'border-primary shadow-lg shadow-primary/10' : 'border-white/5 shadow-sm'}`}
              >
                <div className="flex items-center gap-4">
                  <div className="relative shrink-0">
                    <img src={userAvatar} className={`size-12 rounded-full object-cover border-2 transition-all duration-300 ${isPlaying ? 'border-primary' : 'border-white/10'}`} alt="me" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between mb-1">
                      <h4 className={`font-black truncate ${isPlaying ? 'text-primary' : 'text-white'}`}>{log.title}</h4>
                      <span className="text-[10px] text-text-secondary opacity-50">{log.timestamp}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className={`flex items-center gap-2 px-3 py-1 rounded-full border ${isPlaying ? 'bg-primary/20 border-primary/20' : 'bg-white/5 border-white/5'}`}>
                        <div className="flex items-center gap-0.5 h-3">
                           {[1, 2, 3].map(b => (
                             <div key={b} className={`w-0.5 bg-primary rounded-full transition-all ${isPlaying ? 'animate-audio-wave' : 'h-1 opacity-40'}`} style={{ animationDelay: `${b * 0.1}s` }} />
                           ))}
                        </div>
                        <span className={`text-[11px] font-mono font-bold ${isPlaying ? 'text-primary' : 'text-text-secondary'}`}>
                          {displayTime}
                        </span>
                      </div>
                      <span className="material-symbols-outlined !text-[20px] filled-icon opacity-30">{isPlaying ? 'pause' : 'play_arrow'}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Infinite Loader Trigger */}
        <div ref={loaderRef} className="py-10 flex flex-col items-center justify-center gap-3">
          {isLoadingMore ? (
            <>
              <div className="size-6 border-2 border-white/20 border-t-primary rounded-full animate-spin"></div>
              <p className="text-[10px] font-bold text-text-secondary uppercase tracking-[0.2em]">正在从云端加载更多...</p>
            </>
          ) : logs.length >= 20 ? (
            <p className="text-[10px] font-bold text-text-secondary uppercase tracking-[0.2em] opacity-40">已加载全部心情</p>
          ) : (
            <div className="size-2 rounded-full bg-white/10 animate-ping"></div>
          )}
        </div>
      </main>

      <style>{`
        ::-webkit-scrollbar { display: none; }
      `}</style>
    </div>
  );
};

export default AllMoodLogsPage;

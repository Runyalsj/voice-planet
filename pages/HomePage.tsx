import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { VoiceLog } from '../types';
import CustomModal from '../components/CustomModal';
import { voiceService } from '../services/voice';
import { authService } from '../services/auth';

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [userName, setUserName] = useState('User');
  const [userAvatar, setUserAvatar] = useState('https://picsum.photos/200');
  const [voiceLogs, setVoiceLogs] = useState<VoiceLog[]>([]);
  const [loading, setLoading] = useState(true);

  const [playingId, setPlayingId] = useState<string | null>(null);
  const [currentTimeLeft, setCurrentTimeLeft] = useState<{ [key: string]: number }>({});
  const [showPermissionModal, setShowPermissionModal] = useState(false);

  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    loadData();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
        audioPlayerRef.current = null;
      }
    };
  }, []);

  const loadData = async () => {
    try {
      const user = await authService.getCurrentUser();
      if (user) {
        setUserName(user.user_metadata?.name || 'User');
        setUserAvatar(user.user_metadata?.avatar || 'https://picsum.photos/200');
      }

      const logs = await voiceService.getVoiceLogs();
      setVoiceLogs(logs);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRecordClick = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop());
      navigate('/record');
    } catch (err) {
      setShowPermissionModal(true);
    }
  };

  // Helper: Convert "M:SS" or string seconds to seconds number
  const parseDuration = (duration: string) => {
    // If it contains ':', parse as M:SS
    if (duration.includes(':')) {
      const [min, sec] = duration.split(':').map(Number);
      return min * 60 + sec;
    }
    // Otherwise treat as plain seconds
    return parseInt(duration) || 0;
  };

  // Helper: Format seconds to "M:SS"
  const formatDuration = (totalSeconds: number) => {
    const min = Math.floor(totalSeconds / 60);
    const sec = totalSeconds % 60;
    return `${min}:${sec.toString().padStart(2, '0')}`;
  };

  const togglePlay = (log: VoiceLog) => {
    const id = log.id;
    const durationSecs = parseDuration(log.duration);

    if (playingId === id) {
      // Pause
      setPlayingId(null);
      if (timerRef.current) clearInterval(timerRef.current);
      if (audioPlayerRef.current) audioPlayerRef.current.pause();
      return;
    }

    // Stop previous
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      if (timerRef.current) clearInterval(timerRef.current);
    }

    // Play new
    // Prioritize audioUrl, fallback to imageUrl if it was misused before, or mock
    const src = log.audioUrl || log.imageUrl || '';
    if (!src) return;

    audioPlayerRef.current = new Audio(src);
    audioPlayerRef.current.onended = () => {
      setPlayingId(null);
      clearInterval(timerRef.current);
      setCurrentTimeLeft(prev => ({ ...prev, [id]: durationSecs }));
    };

    setPlayingId(id);
    setCurrentTimeLeft(prev => ({ ...prev, [id]: durationSecs })); // Reset to full duration or track current time accurately?
    // For simplicity, we are just counting down locally regardless of actual audio time in this UI effect

    audioPlayerRef.current.play().catch(e => console.error("Play error", e));

    timerRef.current = setInterval(() => {
      setCurrentTimeLeft(prev => {
        const current = prev[id] !== undefined ? prev[id] : durationSecs;
        if (current <= 1) {
          clearInterval(timerRef.current);
          return { ...prev, [id]: 0 };
        }
        return { ...prev, [id]: current - 1 };
      });
    }, 1000);
  };

  return (
    <>
      <div className="p-4 pt-10 pb-32">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold truncate max-w-[200px]">你好, {userName}!</h2>
            <p className="text-text-secondary mt-1">今天感觉怎么样？</p>
          </div>
          <button className="text-white hover:bg-white/10 p-2 rounded-full transition-colors relative group" onClick={() => navigate('/notifications')}>
            <span className="material-symbols-outlined">notifications</span>
            <div className="absolute top-2 right-2 size-2 bg-red-500 rounded-full border border-background-dark"></div>
          </button>
        </header>

        {/* Record CTA */}
        <div
          onClick={handleRecordClick}
          className="relative w-full aspect-[2/1] bg-gradient-to-br from-primary to-purple-600 rounded-[2rem] p-6 mb-10 shadow-lg shadow-primary/30 overflow-hidden cursor-pointer active:scale-[0.98] transition-all group"
        >
          <div className="absolute -right-4 -top-4 w-32 h-32 rounded-full bg-white/10 blur-xl group-hover:scale-110 transition-transform"></div>
          <div className="relative h-full flex flex-col justify-between z-10">
            <div>
              <h3 className="text-white text-xl font-bold">记录你的心情</h3>
              <p className="text-white/80 text-sm">用声音捕捉当下</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-white flex items-center justify-center shadow-lg">
                <span className="material-symbols-outlined text-primary filled-icon text-[28px]">fiber_manual_record</span>
              </div>
              <span className="text-white font-bold text-lg">点击录音</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mb-6 px-1">
          <h3 className="text-xl font-bold">我的心情日志</h3>
          <button
            onClick={() => navigate('/all-moods')}
            className="text-primary text-sm font-bold flex items-center gap-1 hover:opacity-70 transition-opacity"
          >
            查看全部
            <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          </button>
        </div>

        {loading ? (
          <div className="text-center text-white/50 py-10">加载中...</div>
        ) : voiceLogs.length === 0 ? (
          <div className="text-center text-white/50 py-10">还没有发布过心情哦</div>
        ) : (
          <div className="space-y-4">
            {voiceLogs.map((log) => {
              const isPlaying = playingId === log.id;
              const durationSecs = parseDuration(log.duration);
              const timeLeft = currentTimeLeft[log.id] !== undefined ? currentTimeLeft[log.id] : durationSecs;
              const displayTime = formatDuration(timeLeft);

              return (
                <div
                  key={log.id}
                  onClick={() => togglePlay(log)}
                  className={`bg-surface-dark/60 p-5 rounded-[2rem] border transition-all duration-300 active:scale-[0.98] cursor-pointer ${isPlaying ? 'border-primary shadow-lg shadow-primary/10' : 'border-white/5 shadow-sm'}`}
                >
                  <div className="flex items-center gap-4">
                    <div className="relative shrink-0">
                      <div className={`absolute -inset-1 rounded-full blur-[4px] transition-opacity duration-500 ${isPlaying ? 'bg-primary/40 opacity-100' : 'bg-transparent opacity-0'}`}></div>
                      <img src={log.userAvatar || userAvatar} className={`relative size-12 rounded-full object-cover border-2 transition-all duration-300 ${isPlaying ? 'border-primary' : 'border-white/10'}`} alt="me" />
                      <div className="absolute -bottom-1 -right-1 size-5 bg-background-dark rounded-full flex items-center justify-center">
                        <div className="text-[10px]">{log.mood === 'HAPPY' ? '😊' : '🎙️'}</div>
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className={`font-black truncate transition-colors ${isPlaying ? 'text-primary' : 'text-white'}`}>{log.title}</h4>
                        <span className="text-[10px] text-text-secondary font-bold opacity-60 ml-2">{log.timestamp}</span>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className={`flex items-center gap-3 px-3 py-1.5 rounded-full border transition-all duration-500 ${isPlaying ? 'bg-primary/20 border-primary/20' : 'bg-white/5 border-white/5'}`}>
                          <div className="flex items-center gap-0.5 h-3">
                            {[1, 2, 3, 4].map((bar) => (
                              <div
                                key={bar}
                                className={`w-0.5 rounded-full bg-primary transition-all duration-500 ${isPlaying ? 'animate-audio-wave' : 'h-1 opacity-40'}`}
                                style={{
                                  animationDelay: isPlaying ? `${bar * 0.1}s` : '0s',
                                  height: isPlaying ? '100%' : '4px'
                                }}
                              />
                            ))}
                          </div>
                          <span className={`text-[11px] font-mono font-bold tracking-tight ${isPlaying ? 'text-primary' : 'text-text-secondary'}`}>
                            {displayTime}
                          </span>
                        </div>

                        <div className={`size-8 rounded-full flex items-center justify-center transition-all ${isPlaying ? 'bg-primary text-white scale-110 shadow-lg shadow-primary/20' : 'bg-white/5 text-white/40'}`}>
                          <span className="material-symbols-outlined !text-[18px] filled-icon">
                            {isPlaying ? 'pause' : 'play_arrow'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <CustomModal
        isOpen={showPermissionModal}
        title="需要麦克风权限"
        message="为了录制您的精彩心声，音语星球需要访问您的麦克风。请在系统设置中开启权限。"
        confirmText="前往设置"
        onConfirm={() => {
          setShowPermissionModal(false);
          alert('请在手机的 [设置] -> [隐私与安全] -> [麦克风] 中开启音语星球权限');
        }}
      />
    </>
  );
};
export default HomePage;

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mood } from '../types';
import { voiceService } from '../services/voice';
import { authService } from '../services/auth';

const RecordPage: React.FC<{ onFinish: () => void }> = ({ onFinish }) => {
  const navigate = useNavigate();

  // 核心状态
  const [isRecording, setIsRecording] = useState(false);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [selectedMood, setSelectedMood] = useState<Mood | null>(null);
  const [previewProgress, setPreviewProgress] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setSeconds(0);
      timerRef.current = setInterval(() => setSeconds(s => s + 1), 1000);
    } catch (err) {
      console.error('Error accessing microphone:', err);
      alert('无法访问麦克风，请检查权限');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      clearInterval(timerRef.current);
    }
  };

  const handleToggleRecord = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
    setIsPlayingPreview(false);
  };

  const handleTogglePreview = () => {
    if (isRecording || !audioUrl) return;

    if (isPlayingPreview) {
      audioPlayerRef.current?.pause();
      setIsPlayingPreview(false);
    } else {
      if (!audioPlayerRef.current) {
        audioPlayerRef.current = new Audio(audioUrl);
        audioPlayerRef.current.onended = () => {
          setIsPlayingPreview(false);
          setPreviewProgress(0);
        };
        audioPlayerRef.current.ontimeupdate = () => {
          if (audioPlayerRef.current) {
            setPreviewProgress((audioPlayerRef.current.currentTime / audioPlayerRef.current.duration) * 100);
          }
        };
      }
      audioPlayerRef.current.play();
      setIsPlayingPreview(true);
    }
  };

  const handleReRecord = () => {
    setIsRecording(false);
    setIsPlayingPreview(false);
    setSeconds(0);
    setPreviewProgress(0);
    setAudioBlob(null);
    setAudioUrl(null);
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      audioPlayerRef.current = null;
    }
  };

  const formatTime = (s: number) => {
    const min = Math.floor(s / 60);
    const sec = s % 60;
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  const handlePublish = async () => {
    if (!audioBlob || !selectedMood) return;

    setIsPublishing(true);
    try {
      const user = await authService.getCurrentUser();
      if (!user) {
        alert('请先登录');
        navigate('/login');
        return;
      }

      // 1. Upload audio
      const audioUrl = await voiceService.uploadAudio(audioBlob, user.id);

      // 2. Create record
      await voiceService.createVoiceLog({
        userId: user.id,
        title: `Mood Log ${new Date().toLocaleDateString()}`,
        mood: selectedMood,
        timestamp: new Date().toISOString(),
        imageUrl: '', // Optional cover image
        duration: seconds.toString(),
        playCount: 0,
        audioUrl: audioUrl
      });

      onFinish();
    } catch (error) {
      console.error('Publish failed:', error);
      alert('发布失败，请重试');
    } finally {
      setIsPublishing(false);
    }
  };

  const moods = [
    { type: Mood.HAPPY, emoji: '😊', label: '开心' },
    { type: Mood.SAD, emoji: '😢', label: '难过' },
    { type: Mood.ANGRY, emoji: '🔥', label: '生气' },
    { type: Mood.EXCITED, emoji: '✨', label: '激动' },
    { type: Mood.CALM, emoji: '☁️', label: '平静' },
    { type: Mood.LOVE, emoji: '❤️', label: '恋爱' },
    { type: Mood.TIRED, emoji: '😴', label: '累了' },
    { type: Mood.BORED, emoji: '😑', label: '无聊' },
    { type: Mood.LONELY, emoji: '🚶', label: '孤独' },
    { type: Mood.SURPRISED, emoji: '😮', label: '惊讶' },
  ];

  const canPublish = !!audioBlob && selectedMood !== null && !isRecording && !isPublishing;

  return (
    <div className="h-screen flex flex-col bg-background-dark text-white">
      <header className="flex items-center p-4">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-white/5 rounded-full transition-colors">
          <span className="material-symbols-outlined">close</span>
        </button>
        <h2 className="flex-1 text-center font-bold text-lg tracking-tight text-white/90">录制语音</h2>
        <div className="p-2 w-10"></div>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center relative px-6">
        {/* Timer Display */}
        <div className="flex gap-4 mb-10">
          <div className="flex flex-col items-center gap-2">
            <div className={`w-20 h-16 rounded-[1.25rem] bg-surface-dark border transition-all duration-300 ${isRecording ? 'border-primary shadow-lg shadow-primary/20' : 'border-white/5'}`}>
              <div className="h-full flex items-center justify-center">
                <span className={`text-3xl font-black ${seconds > 0 ? 'text-white' : 'text-white/20'}`}>
                  {formatTime(seconds).split(':')[0]}
                </span>
              </div>
            </div>
            <span className="text-[9px] uppercase text-text-secondary tracking-[0.2em] font-bold opacity-60">Minutes</span>
          </div>
          <div className={`pt-3 font-black text-2xl transition-colors ${isRecording ? 'text-primary' : 'text-white/10'}`}>:</div>
          <div className="flex flex-col items-center gap-2">
            <div className={`w-20 h-16 rounded-[1.25rem] bg-surface-dark border transition-all duration-300 ${isRecording ? 'border-primary shadow-lg shadow-primary/20' : 'border-white/5'}`}>
              <div className="h-full flex items-center justify-center">
                <span className={`text-3xl font-black ${seconds > 0 ? 'text-white' : 'text-white/20'}`}>
                  {formatTime(seconds).split(':')[1]}
                </span>
              </div>
            </div>
            <span className="text-[9px] uppercase text-text-secondary tracking-[0.2em] font-bold opacity-60">Seconds</span>
          </div>
        </div>

        {/* Waveform Visualization */}
        <div className="relative h-44 w-full flex items-center justify-center mb-6">
          <div className="flex items-center gap-1.5 h-28">
            {[...Array(30)].map((_, i) => (
              <div
                key={i}
                className={`w-1 rounded-full bg-primary transition-all duration-300 ${isRecording || isPlayingPreview ? 'opacity-100' : 'opacity-20'}`}
                style={{
                  height: (isRecording || isPlayingPreview) ? `${Math.random() * 80 + 10}%` : '4px',
                  transitionDelay: `${i * 10}ms`
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Control Panel - Refined Apple Aesthetic */}
      <div className="bg-surface-dark/40 rounded-t-[3.5rem] pt-8 pb-10 border-t border-white/5 px-6 backdrop-blur-3xl relative z-10 shadow-2xl">
        <div className="flex justify-between items-center mb-6 px-2">
          <h3 className="font-bold text-lg text-white/90">你现在感觉如何？</h3>
          {selectedMood && (
            <button
              onClick={() => setSelectedMood(null)}
              className="text-[10px] font-bold text-primary uppercase tracking-[0.1em]"
            >
              清除
            </button>
          )}
        </div>

        {/* Mood Selector - Sufficient padding to prevent clipping when animated */}
        <div className="flex gap-3 overflow-x-auto pb-12 pt-6 no-scrollbar -mx-4 px-6">
          {moods.map((m) => (
            <button
              key={m.type}
              onClick={() => setSelectedMood(m.type)}
              className={`flex flex-col items-center gap-2 shrink-0 px-5 py-4 rounded-2xl transition-all duration-300 border ${selectedMood === m.type
                ? 'bg-primary border-primary shadow-xl shadow-primary/30 scale-105 -translate-y-2'
                : 'bg-white/5 border-transparent hover:border-white/10'
                }`}
            >
              <span className="text-2xl mb-1">{m.emoji}</span>
              <span className={`text-[11px] font-bold ${selectedMood === m.type ? 'text-white' : 'text-text-secondary'}`}>
                {m.label}
              </span>
            </button>
          ))}
        </div>

        {/* Control Bar: Preview (Left), Record (Center), Reset (Right) */}
        <div className="flex items-center justify-between py-6 px-4">

          {/* Left: Preview (试听) - Smaller circular button */}
          <div className="w-20 flex flex-col items-center gap-2">
            {(!isRecording && audioBlob) ? (
              <div className="flex flex-col items-center gap-2 animate-in fade-in zoom-in duration-500">
                <button
                  onClick={handleTogglePreview}
                  className={`size-14 rounded-full flex items-center justify-center transition-all active:scale-90 border border-white/10 ${isPlayingPreview ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-white/5 text-white/70 backdrop-blur-md'}`}
                >
                  <span className="material-symbols-outlined !text-2xl filled-icon">
                    {isPlayingPreview ? 'pause' : 'play_arrow'}
                  </span>
                </button>
                <span className="text-[10px] font-bold text-text-secondary uppercase tracking-[0.15em] opacity-80">试听</span>
              </div>
            ) : <div className="size-14" />}
          </div>

          {/* Center: Main Record Button - The Focal Point */}
          <div className="relative group">
            {isRecording && (
              <div className="absolute inset-0 rounded-full bg-primary/20 scale-150 blur-3xl animate-pulse" />
            )}
            <button
              onClick={handleToggleRecord}
              className={`relative z-10 size-24 rounded-full flex items-center justify-center text-white shadow-2xl transition-all active:scale-95 ${isRecording
                ? 'bg-red-500 shadow-red-500/40'
                : 'bg-primary shadow-primary/40'
                }`}
            >
              <span className="material-symbols-outlined !text-5xl filled-icon">
                {isRecording ? 'stop' : 'mic'}
              </span>
            </button>
          </div>

          {/* Right: Re-record (重录) - Smaller circular button */}
          <div className="w-20 flex flex-col items-center gap-2">
            {(!isRecording && audioBlob) ? (
              <div className="flex flex-col items-center gap-2 animate-in fade-in zoom-in duration-500">
                <button
                  onClick={handleReRecord}
                  className="size-14 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/70 transition-all active:scale-90 backdrop-blur-md hover:bg-white/10"
                >
                  <span className="material-symbols-outlined !text-2xl">history</span>
                </button>
                <span className="text-[10px] font-bold text-text-secondary uppercase tracking-[0.15em] opacity-80">重录</span>
              </div>
            ) : <div className="size-14" />}
          </div>
        </div>

        {/* Publish Button */}
        <div className="mt-8">
          <button
            onClick={handlePublish}
            disabled={!canPublish}
            className={`w-full h-16 rounded-[1.5rem] font-black text-lg transition-all duration-500 flex items-center justify-center gap-3 relative overflow-hidden ${canPublish
              ? 'bg-primary text-white shadow-xl shadow-primary/40 translate-y-0 opacity-100 active:scale-[0.98]'
              : 'bg-white/5 text-white/20 translate-y-2 opacity-40 cursor-not-allowed'
              }`}
          >
            {isPublishing ? (
              <span>发布中...</span>
            ) : (
              <>
                {canPublish && (
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full animate-[shimmer_2s_infinite]" />
                )}
                <span className="material-symbols-outlined">rocket_launch</span>
                发布到星球
              </>
            )}
          </button>

          {!canPublish && !isRecording && (
            <p className="text-center text-[9px] text-text-secondary mt-4 uppercase tracking-[0.3em] font-bold opacity-30">
              {!audioBlob ? 'TAP TO START RECORDING' : !selectedMood ? 'SELECT YOUR MOOD' : ''}
            </p>
          )}
        </div>
      </div>

      <style>{`
        @keyframes shimmer {
          100% { transform: translateX(100%); }
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
};

export default RecordPage;

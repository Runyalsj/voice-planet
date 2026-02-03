
import React from 'react';
import { useNavigate } from 'react-router-dom';

const NotificationPage: React.FC = () => {
  const navigate = useNavigate();
  const notifications = []; // Empty for "No data" demonstration

  return (
    <div className="min-h-screen bg-background-dark text-white flex flex-col">
      <header className="flex items-center justify-between px-4 py-3 sticky top-0 bg-background-dark/80 backdrop-blur-md z-10">
        <button onClick={() => navigate(-1)} className="p-2">
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <h2 className="text-lg font-bold">系统通知</h2>
        <div className="w-10"></div>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
        {notifications.length === 0 ? (
          <div className="space-y-6 animate-in zoom-in duration-500">
            <div className="size-32 mx-auto rounded-full bg-surface-dark flex items-center justify-center border border-white/5 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-transparent opacity-50"></div>
              <span className="material-symbols-outlined text-6xl text-white/10 select-none">notifications_off</span>
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-white/80">暂无通知</h3>
              <p className="text-sm text-text-secondary max-w-[200px] mx-auto leading-relaxed">
                这里空空如也，当系统有新动态时会在这里提醒你。
              </p>
            </div>
          </div>
        ) : (
          <div className="w-full space-y-4">
             {/* List notifications if any */}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationPage;

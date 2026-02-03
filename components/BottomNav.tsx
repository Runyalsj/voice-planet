
import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import CustomModal from './CustomModal';

const BottomNav: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showPermissionModal, setShowPermissionModal] = useState(false);

  const checkMicrophonePermission = async () => {
    try {
      // 尝试获取流以检查权限
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // 成功获取后立即关闭流，避免占用麦克风
      stream.getTracks().forEach(track => track.stop());
      navigate('/record');
    } catch (err) {
      console.error('Microphone permission denied:', err);
      setShowPermissionModal(true);
    }
  };

  const navItems = [
    { path: '/', icon: 'home', label: '首页' },
    { path: '/square', icon: 'explore', label: '广场' },
    { path: '/record', icon: 'mic', label: '录制', special: true },
    { path: '/chat', icon: 'chat_bubble', label: '消息' },
    { path: '/profile', icon: 'person', label: '我的' }
  ];

  return (
    <>
      <nav className="fixed bottom-0 w-full max-w-md bg-background-dark/80 backdrop-blur-xl border-t border-white/5 pb-8 pt-2 px-6 flex justify-between items-center z-50">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;

          if (item.special) {
            return (
              <div key={item.path} className="flex flex-col items-center justify-center -mt-10 group" onClick={checkMicrophonePermission}>
                <div className={`size-14 rounded-full bg-primary flex items-center justify-center shadow-lg shadow-primary/40 group-hover:scale-105 transition-transform duration-200 cursor-pointer ${isActive ? 'active-glow' : ''}`}>
                  <span className="material-symbols-outlined text-white text-[28px] filled-icon">mic</span>
                </div>
              </div>
            );
          }

          return (
            <div
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center gap-1 cursor-pointer transition-all duration-200 ${isActive ? 'text-primary' : 'text-text-secondary'}`}
            >
              <div className={`flex items-center justify-center p-2 rounded-full transition-all ${isActive ? 'bg-primary/10' : 'hover:bg-white/5'}`}>
                <span className={`material-symbols-outlined ${isActive ? 'filled-icon' : ''}`}>{item.icon}</span>
              </div>
              <span className={`text-[10px] font-bold ${isActive ? 'opacity-100' : 'opacity-60'}`}>{item.label}</span>
            </div>
          );
        })}
      </nav>

      <CustomModal 
        isOpen={showPermissionModal}
        title="需要麦克风权限"
        message="为了录制您的精彩心声，音语星球需要访问您的麦克风。请在系统设置中开启权限。"
        confirmText="前往设置"
        onConfirm={() => {
          setShowPermissionModal(false);
          // 模拟跳转系统设置逻辑
          alert('请在手机的 [设置] -> [隐私与安全] -> [麦克风] 中开启音语星球权限');
        }}
      />
    </>
  );
};

export default BottomNav;

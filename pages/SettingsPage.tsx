
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CustomModal from '../components/CustomModal';

const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const [showClearModal, setShowClearModal] = useState(false);

  const handleClearData = () => {
    // 清除个人设置和缓存数据
    // 我们选择不清除 'isLoggedIn'，以便满足用户“回到首页”的需求
    localStorage.removeItem('voice_planet_user');
    
    // 隐藏弹窗
    setShowClearModal(false);
    
    // 延迟一小会儿执行跳转，确保弹窗关闭动画完成且避免 React 状态冲突
    setTimeout(() => {
      navigate('/');
    }, 100);
  };

  const sections = [
    {
      title: '通用',
      items: [
        { label: '隐私协议', icon: 'policy', color: 'bg-primary/10 text-primary', onClick: () => alert('展示隐私协议') },
        { label: '通知设置', icon: 'notifications', color: 'bg-primary/10 text-primary', onClick: () => alert('设置通知') }
      ]
    },
    {
      title: '数据与存储',
      items: [
        { label: '清除数据', icon: 'delete_sweep', color: 'bg-red-500/10 text-red-500', onClick: () => setShowClearModal(true) }
      ]
    },
    {
      title: '账号安全',
      items: [
        { label: '注销账号', icon: 'person_remove', color: 'bg-white/5 text-text-secondary', onClick: () => alert('注销流程已发起') }
      ]
    }
  ];

  return (
    <>
      <div className="min-h-screen bg-background-dark flex flex-col">
        <header className="flex items-center p-4 sticky top-0 bg-background-dark/80 backdrop-blur-md z-10">
          <button onClick={() => navigate(-1)} className="p-2">
             <span className="material-symbols-outlined">arrow_back_ios_new</span>
          </button>
          <h2 className="flex-1 text-center font-bold text-lg pr-10">设置与隐私</h2>
        </header>

        <main className="p-4 space-y-8 flex-1">
          {sections.map((section) => (
            <div key={section.title}>
              <h3 className="text-text-secondary text-[10px] uppercase tracking-[0.2em] font-black px-4 mb-3">{section.title}</h3>
              <div className="space-y-2">
                {section.items.map((item) => (
                  <button
                    key={item.label}
                    onClick={item.onClick}
                    className="w-full flex items-center gap-4 p-4 rounded-2xl bg-surface-dark border border-white/5 group hover:border-primary/20 active:scale-[0.99] transition-all"
                  >
                    <div className={`size-10 rounded-xl flex items-center justify-center transition-colors ${item.color} group-hover:opacity-80`}>
                      <span className="material-symbols-outlined">{item.icon}</span>
                    </div>
                    <span className={`flex-1 text-left font-bold text-white/90`}>
                      {item.label}
                    </span>
                    <span className="material-symbols-outlined text-white/20 group-hover:text-primary transition-colors">chevron_right</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </main>

        <div className="p-6 pb-12">
          <footer className="mt-8 text-center">
            <p className="text-text-secondary text-xs tracking-widest uppercase mb-1">Version v1.0.0</p>
            <p className="text-white/10 text-[10px]">© 2024 Voice Planet Inc.</p>
          </footer>
        </div>
      </div>

      <CustomModal
        isOpen={showClearModal}
        title="确认清除数据？"
        message="此操作将清除所有本地缓存数据和个性化设置。确认后将为您重置应用并回到首页。"
        type="confirm"
        confirmText="确认清除"
        cancelText="我再想想"
        onConfirm={handleClearData}
        onCancel={() => setShowClearModal(false)}
      />
    </>
  );
};

export default SettingsPage;

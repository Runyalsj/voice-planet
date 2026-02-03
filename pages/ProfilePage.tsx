
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { MOCK_USER, MOCK_LOGS } from '../constants';
import { User, VoiceLog } from '../types';

interface ProfilePageProps {
  onLogout?: () => void;
}

const ProfilePage: React.FC<ProfilePageProps> = ({ onLogout }) => {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const isMe = !id || id === 'me';
  
  // Use a simulated local persistence for data sync
  const getStoredUser = () => {
    if (!isMe) {
      // Return a dummy profile for others
      return {
        id: id || 'other',
        name: location.state?.name || '神秘星球居民',
        avatar: location.state?.avatar || 'https://picsum.photos/200/200?random=99',
        bio: '这个居民很懒，什么都没写。🌀',
        followers: '23',
        following: '45',
        gender: '保密',
        birthday: '2000-01-01'
      };
    }
    const stored = localStorage.getItem('voice_planet_user');
    if (stored) return JSON.parse(stored);
    return { ...MOCK_USER, gender: '男', birthday: '1998-05-20' };
  };

  const [user, setUser] = useState<User & { gender?: string; birthday?: string }>(getStoredUser());
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ ...user });
  const [isFollowing, setIsFollowing] = useState(false);

  const saveProfile = () => {
    const updatedUser = { ...editForm };
    setUser(updatedUser);
    localStorage.setItem('voice_planet_user', JSON.stringify(updatedUser));
    MOCK_USER.name = updatedUser.name;
    MOCK_USER.avatar = updatedUser.avatar;
    MOCK_USER.bio = updatedUser.bio;
    setIsEditing(false);
  };

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      localStorage.removeItem('isLoggedIn');
      navigate('/login');
    }
  };

  const handlePrivacyPolicy = () => {
    alert('正在加载隐私政策文档...');
  };

  if (isEditing) {
    return (
      <div className="min-h-screen bg-background-dark p-6">
        <header className="flex items-center justify-between mb-8">
          <button onClick={() => setIsEditing(false)} className="text-text-secondary">取消</button>
          <h2 className="text-lg font-bold">编辑资料</h2>
          <button onClick={saveProfile} className="text-primary font-bold">保存</button>
        </header>

        <div className="space-y-6">
          <div className="flex flex-col items-center mb-4">
            <div className="relative group">
              <img src={editForm.avatar} className="size-24 rounded-full object-cover border-2 border-primary" alt="avatar" />
              <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                <span className="material-symbols-outlined text-white">photo_camera</span>
              </div>
            </div>
            <input 
              className="mt-4 bg-surface-dark border border-white/5 rounded-lg h-10 px-3 text-xs text-text-secondary focus:outline-none w-full" 
              value={editForm.avatar} 
              onChange={e => setEditForm({...editForm, avatar: e.target.value})}
              placeholder="头像 URL"
            />
          </div>

          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs text-text-secondary font-bold uppercase tracking-wider">昵称</label>
              <input 
                className="w-full bg-surface-dark border border-white/5 rounded-xl h-12 px-4 focus:border-primary outline-none" 
                value={editForm.name} 
                onChange={e => setEditForm({...editForm, name: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-text-secondary font-bold uppercase tracking-wider">个性签名</label>
              <textarea 
                className="w-full bg-surface-dark border border-white/5 rounded-xl p-4 h-24 focus:border-primary outline-none resize-none" 
                value={editForm.bio} 
                onChange={e => setEditForm({...editForm, bio: e.target.value})}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-text-secondary font-bold uppercase tracking-wider">性别</label>
                <select 
                  className="w-full bg-surface-dark border border-white/5 rounded-xl h-12 px-4 focus:border-primary outline-none appearance-none"
                  value={editForm.gender}
                  onChange={e => setEditForm({...editForm, gender: e.target.value})}
                >
                  <option value="男">男</option>
                  <option value="女">女</option>
                  <option value="保密">保密</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-text-secondary font-bold uppercase tracking-wider">生日</label>
                <input 
                  type="date"
                  className="w-full bg-surface-dark border border-white/5 rounded-xl h-12 px-4 focus:border-primary outline-none" 
                  value={editForm.birthday} 
                  onChange={e => setEditForm({...editForm, birthday: e.target.value})}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-32">
      <header className="sticky top-0 z-20 flex items-center justify-between px-4 py-3 bg-background-dark/80 backdrop-blur-md">
        <div className="w-10">
          {!isMe && (
            <button onClick={() => navigate(-1)} className="p-2">
              <span className="material-symbols-outlined">arrow_back</span>
            </button>
          )}
        </div>
        <h2 className="text-lg font-bold">{isMe ? '用户详情' : '个人主页'}</h2>
        <div className="w-10 flex justify-end">
          {isMe ? (
            <button onClick={() => navigate('/settings')} className="p-2">
              <span className="material-symbols-outlined">settings</span>
            </button>
          ) : (
            <button onClick={() => navigate(`/user-action/${id}`, { state: user })} className="p-2">
              <span className="material-symbols-outlined">more_horiz</span>
            </button>
          )}
        </div>
      </header>

      <div className="flex flex-col items-center px-6 pt-6 mb-8">
        <div 
          className="relative group mb-6 cursor-pointer"
          onClick={() => { if(isMe) { setEditForm({...user}); setIsEditing(true); } }}
        >
           <div className="absolute -inset-1 bg-gradient-to-r from-primary to-purple-600 rounded-full opacity-60 blur-md group-hover:opacity-100 transition duration-500"></div>
           <div className="relative size-32 rounded-full border-4 border-background-dark shadow-2xl overflow-hidden">
             <img src={user.avatar} className="size-full object-cover" alt={user.name} />
             {isMe && (
               <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all flex items-center justify-center">
                 <span className="material-symbols-outlined text-white opacity-0 group-hover:opacity-100 transition-opacity">edit</span>
               </div>
             )}
           </div>
        </div>
        
        <h1 className="text-2xl font-black mb-1">{user.name}</h1>
        <div className="flex items-center gap-2 mb-4 text-[10px] text-text-secondary font-bold uppercase tracking-wider">
          <span>{user.gender}</span>
          <span className="size-1 rounded-full bg-white/10"></span>
          <span>{user.birthday}</span>
        </div>
        <p className="text-text-secondary text-center max-w-xs leading-relaxed mb-6">
          {user.bio}
        </p>
      </div>

      {isMe && (
        <div className="px-6 space-y-4">
          <h3 className="text-text-secondary text-[10px] uppercase tracking-[0.2em] font-black mb-2">通用与安全</h3>
          <div className="space-y-2">
            <button
              onClick={handlePrivacyPolicy}
              className="w-full flex items-center gap-4 p-4 rounded-2xl bg-surface-dark border border-white/5 group active:scale-[0.99] transition-all"
            >
              <div className="size-10 rounded-xl flex items-center justify-center bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                <span className="material-symbols-outlined">policy</span>
              </div>
              <span className="flex-1 text-left font-bold text-white/90">隐私协议</span>
              <span className="material-symbols-outlined text-white/20 group-hover:text-primary transition-colors">chevron_right</span>
            </button>

            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-4 p-4 rounded-2xl bg-surface-dark border border-white/5 group active:scale-[0.99] transition-all hover:border-red-500/30"
            >
              <div className="size-10 rounded-xl flex items-center justify-center bg-red-500/10 text-red-500 group-hover:bg-red-500 group-hover:text-white transition-colors">
                <span className="material-symbols-outlined">logout</span>
              </div>
              <span className="flex-1 text-left font-bold text-red-500">退出登录</span>
              <span className="material-symbols-outlined text-white/20 group-hover:text-red-500 transition-colors">chevron_right</span>
            </button>
          </div>
        </div>
      )}

      {/* Bottom Action Bar for Other Users */}
      {!isMe && (
        <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto p-6 bg-background-dark/90 backdrop-blur-xl border-t border-white/5 flex gap-4 z-50">
          <button 
            onClick={() => navigate(`/chat/${id}`, { state: user })}
            className="flex-1 h-14 bg-surface-dark rounded-2xl flex items-center justify-center gap-2 font-bold hover:bg-white/5 transition-colors border border-white/5"
          >
            <span className="material-symbols-outlined filled-icon text-primary">chat_bubble</span>
            私聊
          </button>
          <button 
            onClick={() => setIsFollowing(!isFollowing)}
            className={`flex-[1.5] h-14 rounded-2xl flex items-center justify-center gap-2 font-black text-lg transition-all active:scale-95 shadow-lg ${
              isFollowing ? 'bg-white/10 text-white/50' : 'bg-primary text-white shadow-primary/20'
            }`}
          >
            <span className="material-symbols-outlined filled-icon">
              {isFollowing ? 'check' : 'add'}
            </span>
            {isFollowing ? '已关注' : '关注他'}
          </button>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;

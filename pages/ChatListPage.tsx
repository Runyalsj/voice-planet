
import React from 'react';
import { useNavigate } from 'react-router-dom';

const ChatListPage: React.FC = () => {
  const navigate = useNavigate();
  const chats = [
    { id: '1', name: 'Alex Chen', msg: '嘿！你记录下今天的心情了吗？', time: '9:41 AM', avatar: 'https://picsum.photos/200/200?random=10', online: true, unread: true },
    { id: '2', name: 'Sarah Wilson', msg: '听起来情绪很饱满！', time: '昨天', avatar: 'https://picsum.photos/200/200?random=11', online: false, unread: false },
    { id: '3', name: 'Mike Audio', msg: '期待你的下一个动态。', time: '2天前', avatar: 'https://picsum.photos/200/200?random=12', online: true, unread: true },
  ];

  return (
    <div className="p-4 pt-10">
      <header className="flex justify-between items-center mb-6 px-2">
        <h2 className="text-2xl font-black">消息</h2>
        <button 
          onClick={() => navigate('/notifications')}
          className="p-2 bg-white/5 rounded-full relative group transition-all hover:bg-white/10 active:scale-95"
        >
          <span className="material-symbols-outlined text-primary group-hover:rotate-12 transition-transform">notifications</span>
          <div className="absolute top-1.5 right-1.5 size-2 bg-red-500 rounded-full border border-background-dark"></div>
        </button>
      </header>

      <div className="space-y-2">
        {chats.map((chat) => (
          <div 
            key={chat.id} 
            onClick={() => navigate(`/chat/${chat.id}`, { state: { name: chat.name, avatar: chat.avatar } })}
            className="flex items-center gap-4 p-4 rounded-2xl hover:bg-white/5 transition-colors cursor-pointer group"
          >
            <div className="relative">
              <img src={chat.avatar} className="size-14 rounded-full object-cover shadow-lg ring-1 ring-white/5" alt={chat.name} />
              {chat.online && (
                <div className="absolute bottom-0.5 right-0.5 size-3.5 bg-green-500 border-2 border-background-dark rounded-full" />
              )}
              {chat.unread && (
                <div className="absolute -top-0.5 -right-0.5 size-3 bg-red-500 rounded-full border-2 border-background-dark animate-pulse" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-baseline mb-1">
                <h4 className="font-bold text-white group-hover:text-primary transition-colors">{chat.name}</h4>
                <span className="text-[10px] text-text-secondary uppercase tracking-widest">{chat.time}</span>
              </div>
              <p className={`text-sm truncate ${chat.unread ? 'text-white font-medium' : 'text-text-secondary opacity-60'}`}>{chat.msg}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ChatListPage;

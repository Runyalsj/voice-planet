
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { MOCK_USER } from '../constants';

interface Message {
  id: string;
  text: string;
  isMe: boolean;
  time: string;
}

const ChatDetailPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const chatInfo = location.state || { name: 'Chat', avatar: 'https://picsum.photos/200/200' };

  const [messages, setMessages] = useState<Message[]>([
    { id: '1', text: '嘿！你记录下今天的心情了吗？', isMe: false, time: '9:41 AM' },
    { id: '2', text: '还没呢，正准备录一段。', isMe: true, time: '9:42 AM' },
  ]);
  const [inputText, setInputText] = useState('');
  const [showEmojis, setShowEmojis] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const commonEmojis = ['😊', '😂', '🔥', '✨', '🎙️', '🌈', '🌊', '🌙', '☀️', '❤️', '🙌', '🎉'];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (!inputText.trim()) return;
    const newMsg: Message = {
      id: Date.now().toString(),
      text: inputText,
      isMe: true,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages([...messages, newMsg]);
    setInputText('');
    setShowEmojis(false);
  };

  const addEmoji = (emoji: string) => {
    setInputText(inputText + emoji);
  };

  const navigateToProfile = (userId: string, isMe: boolean) => {
    if (isMe) {
      navigate('/profile');
    } else {
      navigate(`/profile/${userId}`, { state: { name: chatInfo.name, avatar: chatInfo.avatar } });
    }
  };

  return (
    <div className="h-screen flex flex-col bg-background-dark text-white">
      <header className="flex items-center justify-between px-4 py-3 bg-background-dark/80 backdrop-blur-md border-b border-white/5 z-20">
        <button onClick={() => navigate('/chat')} className="p-2">
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <div className="flex flex-col items-center cursor-pointer" onClick={() => navigateToProfile(id || 'other', false)}>
          <h2 className="text-sm font-bold">{chatInfo.name}</h2>
          <span className="text-[10px] text-green-500 font-bold uppercase tracking-widest">在线</span>
        </div>
        <button 
          className="p-2 hover:text-primary transition-colors" 
          onClick={() => navigate(`/user-action/${id || 'other'}`, { state: chatInfo })}
        >
          <span className="material-symbols-outlined">more_horiz</span>
        </button>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-3 ${msg.isMe ? 'flex-row-reverse' : 'flex-row'} animate-in slide-in-from-bottom-2 duration-300`}>
            <img 
              src={msg.isMe ? MOCK_USER.avatar : chatInfo.avatar} 
              className="size-8 rounded-full object-cover cursor-pointer hover:opacity-80 transition-opacity ring-1 ring-white/10"
              onClick={() => navigateToProfile(msg.isMe ? 'me' : (id || 'other'), msg.isMe)}
              alt="avatar"
            />
            <div className={`max-w-[70%] px-4 py-3 rounded-2xl shadow-sm ${msg.isMe ? 'bg-primary text-white rounded-tr-none shadow-primary/20' : 'bg-surface-dark text-white/90 rounded-tl-none border border-white/5'}`}>
              <p className="text-sm leading-relaxed">{msg.text}</p>
              <p className={`text-[9px] mt-1 opacity-50 text-right`}>{msg.time}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-background-dark border-t border-white/5 p-4 pb-8 space-y-4">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowEmojis(!showEmojis)}
            className={`p-2 rounded-full transition-colors ${showEmojis ? 'text-primary bg-primary/10' : 'text-text-secondary hover:bg-white/5'}`}
          >
            <span className="material-symbols-outlined filled-icon">sentiment_satisfied</span>
          </button>
          <div className="flex-1 relative">
            <input 
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="发送消息..."
              className="w-full bg-surface-dark border-none rounded-full px-5 py-3 text-sm focus:ring-1 focus:ring-primary placeholder:text-white/20"
            />
          </div>
          <button 
            onClick={handleSend}
            disabled={!inputText.trim()}
            className={`p-3 rounded-full flex items-center justify-center transition-all ${inputText.trim() ? 'bg-primary text-white scale-100 shadow-lg shadow-primary/30' : 'bg-white/5 text-white/20 scale-90'}`}
          >
            <span className="material-symbols-outlined filled-icon text-[20px]">send</span>
          </button>
        </div>

        {showEmojis && (
          <div className="grid grid-cols-6 gap-2 p-2 bg-surface-dark/50 rounded-2xl animate-in fade-in slide-in-from-bottom-2 duration-200 border border-white/5">
            {commonEmojis.map(emoji => (
              <button 
                key={emoji} 
                onClick={() => addEmoji(emoji)}
                className="h-10 text-xl hover:scale-125 transition-transform"
              >
                {emoji}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatDetailPage;

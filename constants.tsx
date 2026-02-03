
import { Mood, VoiceLog, User } from './types';

export const MOCK_USER: User = {
  id: 'me',
  name: 'Alex Chen',
  avatar: 'https://picsum.photos/200/200?random=1',
  bio: '用语音记录宇宙的律动，分享每一刻的心情。🌌🎙️',
  followers: '1.2k',
  following: '342'
};

export const MOCK_LOGS: VoiceLog[] = [
  {
    id: '1',
    userId: 'user1',
    userName: 'Jenny J',
    userAvatar: 'https://picsum.photos/200/200?random=2',
    title: '阳光心情 ☀️',
    mood: Mood.HAPPY,
    timestamp: '2分钟前',
    duration: '0:14',
    playCount: 128,
    imageUrl: 'https://picsum.photos/400/400?random=3'
  },
  {
    id: '2',
    userId: 'user2',
    userName: 'Mike Audio',
    userAvatar: 'https://picsum.photos/200/200?random=4',
    title: '下雨的日子 🌧️',
    mood: Mood.CALM,
    timestamp: '15分钟前',
    duration: '2:23',
    playCount: 45
  },
  {
    id: '3',
    userId: 'user3',
    userName: 'Sarah K',
    userAvatar: 'https://picsum.photos/200/200?random=5',
    title: '深夜随想 🌙',
    mood: Mood.SAD,
    timestamp: '1小时前',
    duration: '0:45',
    playCount: 99,
    imageUrl: 'https://picsum.photos/400/400?random=6'
  }
];

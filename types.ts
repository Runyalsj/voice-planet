
export enum Mood {
  HAPPY = 'HAPPY',
  SAD = 'SAD',
  ANGRY = 'ANGRY',
  EXCITED = 'EXCITED',
  CALM = 'CALM',
  BORED = 'BORED',
  TIRED = 'TIRED',
  LOVE = 'LOVE',
  LONELY = 'LONELY',
  SURPRISED = 'SURPRISED'
}

export interface VoiceLog {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  title: string;
  mood: Mood;
  timestamp: string;
  duration: string;
  playCount: number;
  imageUrl?: string;
  audioUrl?: string;
}

export interface User {
  id: string;
  name: string;
  avatar: string;
  bio: string;
  followers: string;
  following: string;
}

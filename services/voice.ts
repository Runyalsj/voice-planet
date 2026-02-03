import { supabase } from '../supabaseClient';
import { VoiceLog, Mood } from '../types';

export const voiceService = {
    // Upload audio file to storage
    async uploadAudio(file: Blob, userId: string): Promise<string> {
        const fileName = `${userId}/${Date.now()}.webm`;

        // First, ensure bucket exists (optional check, usually done in setup)
        // We assume bucket 'voice-recordings' exists

        const { data, error } = await supabase.storage
            .from('voice-recordings')
            .upload(fileName, file, {
                cacheControl: '3600',
                upsert: false
            });

        if (error) throw error;

        // Get public URL
        const { data: { publicUrl } } = supabase.storage
            .from('voice-recordings')
            .getPublicUrl(fileName);

        return publicUrl;
    },

    // Create database entry for voice log
    async createVoiceLog(log: Omit<VoiceLog, 'id' | 'userName' | 'userAvatar'> & { userId: string }) {
        const { data, error } = await supabase
            .from('voice_logs')
            .insert({
                user_id: log.userId,
                title: log.title,
                mood: log.mood,
                audio_url: log.audioUrl!,
                image_url: log.imageUrl,
                duration: parseInt(log.duration), // Assuming duration is string in types but int in DB
                play_count: 0
            })
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async getVoiceLogs(): Promise<VoiceLog[]> {
        const { data, error } = await supabase
            .from('voice_logs')
            .select(`
        *,
        profiles:user_id (
          name,
          avatar
        )
      `)
            .order('created_at', { ascending: false });

        if (error) throw error;

        // Transform to match frontend VoiceLog interface
        return data.map((item: any) => ({
            id: item.id,
            userId: item.user_id,
            userName: item.profiles?.name || 'Unknown',
            userAvatar: item.profiles?.avatar || '',
            title: item.title || 'Untitled',
            mood: item.mood as Mood,
            timestamp: new Date(item.created_at).toLocaleDateString(), // Format as needed
            duration: item.duration.toString(),
            playCount: item.play_count,
            imageUrl: item.image_url,
            audioUrl: item.audio_url
        }));
    }
};

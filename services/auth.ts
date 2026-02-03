import { supabase } from '../supabaseClient';

export const authService = {
    async signUp(identifier: string, password: string, name: string) {
        const cleanIdentifier = identifier.trim();
        let email = cleanIdentifier;

        // Workaround: If input is a phone number (no @), append a fake domain
        if (!cleanIdentifier.includes('@')) {
            // Remove strictly all non-digit characters to ensure clean phone number
            const phoneDigits = cleanIdentifier.replace(/\D/g, '');
            // Use 'example.com' which is guaranteed to be valid standard email format
            email = `u${phoneDigits}@example.com`;
        }

        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    name,
                    avatar: `https://api.dicebear.com/7.x/micah/svg?seed=${name}`,
                },
            },
        });
        if (error) throw error;
        return data;
    },

    async signIn(identifier: string, password: string) {
        const cleanIdentifier = identifier.trim();
        let email = cleanIdentifier;
        if (!cleanIdentifier.includes('@')) {
            const phoneDigits = cleanIdentifier.replace(/\D/g, '');
            email = `u${phoneDigits}@example.com`;
        }

        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });
        if (error) throw error;
        return data;
    },

    async signOut() {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
    },

    async getCurrentUser() {
        const { data: { user } } = await supabase.auth.getUser();
        return user;
    },

    onAuthStateChange(callback: (session: any) => void) {
        return supabase.auth.onAuthStateChange((_event, session) => {
            callback(session);
        });
    }
};

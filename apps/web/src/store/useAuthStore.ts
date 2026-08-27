import { create } from 'zustand';
import { AuthUser } from '@game/shared-types';
import { supabase } from '../supabaseClient';

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  setAuth: (user: AuthUser, token: string) => void;
  logout: () => Promise<void>;
  initAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isLoading: true,

  setAuth: (user, token) => set({ user, token, isLoading: false }),

  logout: async () => {
    await supabase.auth.signOut();
    set({ user: null, token: null, isLoading: false });
  },

  initAuth: async () => {
    set({ isLoading: true });
    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (session?.user) {
        const authUser: AuthUser = {
          id: session.user.id,
          email: session.user.email || '',
          username: session.user.user_metadata?.username || session.user.email?.split('@')[0] || 'User',
        };
        set({ user: authUser, token: session.access_token, isLoading: false });
      } else {
        set({ user: null, token: null, isLoading: false });
      }
    } catch {
      set({ user: null, token: null, isLoading: false });
    }

    supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        const authUser: AuthUser = {
          id: session.user.id,
          email: session.user.email || '',
          username: session.user.user_metadata?.username || session.user.email?.split('@')[0] || 'User',
        };
        set({ user: authUser, token: session.access_token, isLoading: false });
      } else {
        set({ user: null, token: null, isLoading: false });
      }
    });
  },
}));

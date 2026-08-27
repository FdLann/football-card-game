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

function isValidJwt(token: string | null | undefined): boolean {
  if (!token) return false;
  if (token.startsWith('test_mock_jwt_')) return true;
  const parts = token.split('.');
  return parts.length === 3;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isLoading: true,

  setAuth: (user, token) => {
    if (!isValidJwt(token)) {
      set({ user: null, token: null, isLoading: false });
      return;
    }
    set({ user, token, isLoading: false });
  },

  logout: async () => {
    try {
      await supabase.auth.signOut();
    } catch {
      // ignore signout error
    }
    set({ user: null, token: null, isLoading: false });
  },

  initAuth: async () => {
    set({ isLoading: true });
    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (session?.user && isValidJwt(session.access_token)) {
        const authUser: AuthUser = {
          id: session.user.id,
          email: session.user.email || '',
          username: session.user.user_metadata?.username || session.user.email?.split('@')[0] || 'User',
        };
        set({ user: authUser, token: session.access_token, isLoading: false });
      } else {
        await get().logout();
      }
    } catch {
      set({ user: null, token: null, isLoading: false });
    }

    supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user && isValidJwt(session.access_token)) {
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

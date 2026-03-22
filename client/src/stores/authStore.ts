import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '../types/game';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
  setGuest: (guestId: string) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      login: (user, token) => set({
        user,
        token,
        isAuthenticated: true
      }),

      logout: () => set({
        user: null,
        token: null,
        isAuthenticated: false
      }),

      setGuest: (guestId) => set({
        user: {
          id: 0,
          username: `游客_${guestId.slice(0, 8)}`,
          isGuest: true
        },
        token: guestId,
        isAuthenticated: true
      })
    }),
    {
      name: 'snake-auth-storage'
    }
  )
);

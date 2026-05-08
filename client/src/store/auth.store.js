import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Auth store — persists user + token to localStorage.
 * This is the single source of truth for auth state.
 * Components read from here; mutations go through useAuth hook.
 */
export const useAuthStore = create(
  persist(
    (set) => ({
      user:  null,
      token: null,

      setAuth:  (user, token) => set({ user, token }),
      setUser:  (user)        => set({ user }),
      clearAuth: ()           => set({ user: null, token: null }),
    }),
    {
      name: 'ef_auth',                  // localStorage key
      partialize: (s) => ({ user: s.user, token: s.token }),
    }
  )
);

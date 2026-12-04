import { create } from "zustand";

interface AuthState {
  user: AuthUser | null;
  setUser: (user: AuthUser | null) => void;
  clearSession: () => void;
}

export interface AuthUser {
  id: number;
  username: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
}

// Auth tokens are intentionally not kept in client state or localStorage.
// The server owns them in HttpOnly cookies; this store only exposes a reset hook
// for components that need to clear their local user state.
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
  clearSession: () => set({ user: null }),
}));

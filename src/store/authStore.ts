import { create } from 'zustand';
import { User } from '@/types';
import { api, setToken, getToken } from '@/lib/api';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  initialize: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  initialize: async () => {
    try {
      // 本地已有 token 时，通过 /me 校验并恢复用户信息
      if (getToken()) {
        const { user } = await api.get<{ user: User }>('/auth/me');
        set({ user, isAuthenticated: true, isLoading: false });
      } else {
        set({ user: null, isAuthenticated: false, isLoading: false });
      }
    } catch (error) {
      console.error('Auth initialization error:', error);
      // token 失效则清理
      setToken(null);
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  login: async (email, password) => {
    const { token, user } = await api.post<{ token: string; user: User }>('/auth/login', {
      email,
      password,
    });
    setToken(token);
    set({ user, isAuthenticated: true, isLoading: false });
  },

  register: async (name, email, password) => {
    const { token, user } = await api.post<{ token: string; user: User }>('/auth/register', {
      name,
      email,
      password,
    });
    setToken(token);
    set({ user, isAuthenticated: true, isLoading: false });
  },

  signOut: async () => {
    setToken(null);
    set({ user: null, isAuthenticated: false });
  },
}));

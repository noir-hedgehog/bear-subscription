import { create } from 'zustand';
import { Subscription } from '@/types';
import { api } from '@/lib/api';

export type SubscriptionInput = Omit<
  Subscription,
  'id' | 'user_id' | 'created_at' | 'updated_at'
>;

interface SubscriptionState {
  subscriptions: Subscription[];
  isLoading: boolean;
  fetchSubscriptions: () => Promise<void>;
  addSubscription: (sub: SubscriptionInput) => Promise<void>;
  updateSubscription: (id: string, updates: Partial<SubscriptionInput>) => Promise<void>;
  deleteSubscription: (id: string) => Promise<void>;
}

export const useSubscriptionStore = create<SubscriptionState>((set, get) => ({
  subscriptions: [],
  isLoading: false,

  fetchSubscriptions: async () => {
    set({ isLoading: true });
    try {
      const data = await api.get<Subscription[]>('/subscriptions');
      set({ subscriptions: data || [], isLoading: false });
    } catch (error) {
      console.error('Error fetching subscriptions:', error);
      set({ isLoading: false });
    }
  },

  addSubscription: async (sub) => {
    try {
      const data = await api.post<Subscription>('/subscriptions', sub);
      set({ subscriptions: [...get().subscriptions, data] });
    } catch (error) {
      console.error('Error adding subscription:', error);
      throw error;
    }
  },

  updateSubscription: async (id, updates) => {
    try {
      const data = await api.put<Subscription>(`/subscriptions/${id}`, updates);
      set({
        subscriptions: get().subscriptions.map((sub) =>
          sub.id === id ? data : sub
        ),
      });
    } catch (error) {
      console.error('Error updating subscription:', error);
      throw error;
    }
  },

  deleteSubscription: async (id) => {
    try {
      await api.delete(`/subscriptions/${id}`);
      set({
        subscriptions: get().subscriptions.filter((sub) => sub.id !== id),
      });
    } catch (error) {
      console.error('Error deleting subscription:', error);
      throw error;
    }
  },
}));

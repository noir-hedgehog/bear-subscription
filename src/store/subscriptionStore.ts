import { create } from 'zustand';
import { Subscription } from '@/types';
import { supabase } from '@/lib/supabase';

interface SubscriptionState {
  subscriptions: Subscription[];
  isLoading: boolean;
  fetchSubscriptions: () => Promise<void>;
  addSubscription: (sub: Omit<Subscription, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => Promise<void>;
  updateSubscription: (id: string, updates: Partial<Subscription>) => Promise<void>;
  deleteSubscription: (id: string) => Promise<void>;
}

export const useSubscriptionStore = create<SubscriptionState>((set, get) => ({
  subscriptions: [],
  isLoading: false,

  fetchSubscriptions: async () => {
    set({ isLoading: true });
    try {
      const { data, error } = await supabase
        .from('subscriptions')
        .select('*')
        .order('end_date', { ascending: true });

      if (error) throw error;
      set({ subscriptions: data || [], isLoading: false });
    } catch (error) {
      console.error('Error fetching subscriptions:', error);
      set({ isLoading: false });
    }
  },

  addSubscription: async (sub) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Remove any fields that don't exist in the database table
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { benefits, ...dbPayload } = sub as unknown as Record<string, unknown>;

      const { data, error } = await supabase
        .from('subscriptions')
        .insert([{ ...dbPayload, user_id: user.id }])
        .select()
        .single();

      if (error) throw error;
      set({ subscriptions: [...get().subscriptions, data] });
    } catch (error) {
      console.error('Error adding subscription:', error);
      throw error;
    }
  },

  updateSubscription: async (id, updates) => {
    try {
      const { error } = await supabase
        .from('subscriptions')
        .update(updates)
        .eq('id', id);

      if (error) throw error;
      set({
        subscriptions: get().subscriptions.map((sub) =>
          sub.id === id ? { ...sub, ...updates } : sub
        ),
      });
    } catch (error) {
      console.error('Error updating subscription:', error);
      throw error;
    }
  },

  deleteSubscription: async (id) => {
    try {
      const { error } = await supabase
        .from('subscriptions')
        .delete()
        .eq('id', id);

      if (error) throw error;
      set({
        subscriptions: get().subscriptions.filter((sub) => sub.id !== id),
      });
    } catch (error) {
      console.error('Error deleting subscription:', error);
      throw error;
    }
  },
}));


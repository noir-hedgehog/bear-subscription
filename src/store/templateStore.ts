import { create } from 'zustand';
import { SubscriptionTemplate, TemplateNode } from '@/types';
import { api } from '@/lib/api';

export type TemplateInput = Omit<
  SubscriptionTemplate,
  'id' | 'user_id' | 'created_at' | 'updated_at' | 'auto_renew' | 'reminder_days_before' | 'options'
> & {
  auto_renew?: boolean;
  reminder_days_before?: number;
  options?: TemplateNode[];
};

interface TemplateState {
  templates: SubscriptionTemplate[];
  isLoading: boolean;
  fetchTemplates: () => Promise<void>;
  addTemplate: (input: TemplateInput) => Promise<void>;
  updateTemplate: (id: string, updates: Partial<TemplateInput>) => Promise<void>;
  deleteTemplate: (id: string) => Promise<void>;
}

export const useTemplateStore = create<TemplateState>((set, get) => ({
  templates: [],
  isLoading: false,

  fetchTemplates: async () => {
    set({ isLoading: true });
    try {
      const data = await api.get<SubscriptionTemplate[]>('/templates');
      set({ templates: data || [], isLoading: false });
    } catch (error) {
      console.error('Error fetching templates:', error);
      set({ isLoading: false });
    }
  },

  addTemplate: async (input) => {
    try {
      const data = await api.post<SubscriptionTemplate>('/templates', input);
      set({ templates: [...get().templates, data] });
    } catch (error) {
      console.error('Error adding template:', error);
      throw error;
    }
  },

  updateTemplate: async (id, updates) => {
    try {
      const data = await api.put<SubscriptionTemplate>(`/templates/${id}`, updates);
      set({
        templates: get().templates.map((t) => (t.id === id ? data : t)),
      });
    } catch (error) {
      console.error('Error updating template:', error);
      throw error;
    }
  },

  deleteTemplate: async (id) => {
    try {
      await api.delete(`/templates/${id}`);
      set({
        templates: get().templates.filter((t) => t.id !== id),
      });
    } catch (error) {
      console.error('Error deleting template:', error);
      throw error;
    }
  },
}));

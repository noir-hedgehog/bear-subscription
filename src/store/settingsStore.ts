import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type CostDisplayMode = 'monthly' | 'daily';

interface SettingsState {
  /** 仪表盘支出显示方式：月费 / 日费 */
  costDisplay: CostDisplayMode;
  setCostDisplay: (mode: CostDisplayMode) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      costDisplay: 'monthly',
      setCostDisplay: (mode) => set({ costDisplay: mode }),
    }),
    {
      name: 'bearsub_settings',
    },
  ),
);

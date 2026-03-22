import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { SnakeSkinData, FoodSkinData } from '../types/skin';

interface SettingsState {
  currentSnakeSkin: SnakeSkinData;
  currentFoodSkin: FoodSkinData;
  soundEnabled: boolean;
  musicEnabled: boolean;
  setSnakeSkin: (skin: SnakeSkinData) => void;
  setFoodSkin: (skin: FoodSkinData) => void;
  toggleSound: () => void;
  toggleMusic: () => void;
}

const defaultSnakeSkin: SnakeSkinData = {
  type: 'snake',
  primaryColor: '#06b6d4',
  secondaryColor: '#0891b2',
  pattern: 'gradient',
  eyeColor: '#ffffff'
};

const defaultFoodSkin: FoodSkinData = {
  type: 'food',
  color: '#d946ef',
  shape: 'circle',
  glowColor: '#d946ef'
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      currentSnakeSkin: defaultSnakeSkin,
      currentFoodSkin: defaultFoodSkin,
      soundEnabled: true,
      musicEnabled: true,

      setSnakeSkin: (skin) => set({ currentSnakeSkin: skin }),
      setFoodSkin: (skin) => set({ currentFoodSkin: skin }),
      toggleSound: () => set((state) => ({ soundEnabled: !state.soundEnabled })),
      toggleMusic: () => set((state) => ({ musicEnabled: !state.musicEnabled }))
    }),
    {
      name: 'snake-settings-storage'
    }
  )
);

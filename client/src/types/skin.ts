export type SkinRarity = 'common' | 'rare' | 'epic' | 'legendary';
export type SkinType = 'snake' | 'food' | 'background';

export interface Skin {
  id: string;
  name: string;
  type: SkinType;
  rarity: SkinRarity;
  price: number;
  data: SnakeSkinData | FoodSkinData | BackgroundSkinData;
  owned: boolean;
  equipped: boolean;
}

export interface SnakeSkinData {
  type: 'snake';
  primaryColor: string;
  secondaryColor: string;
  pattern: 'solid' | 'gradient' | 'striped';
  eyeColor?: string;
}

export interface FoodSkinData {
  type: 'food';
  color: string;
  shape: 'circle' | 'square' | 'star';
  glowColor?: string;
}

export interface BackgroundSkinData {
  type: 'background';
  gradientStart: string;
  gradientEnd: string;
  pattern?: 'none' | 'grid' | 'dots';
}

export interface UserSkin {
  skinId: string;
  owned: boolean;
  equipped: boolean;
}

export interface Item {
  id: string;
  name: string;
  description: string;
  type: 'active' | 'passive';
  price: number;
  cooldown: number | null;
  effect: ItemEffect;
}

export interface ItemEffect {
  type: 'shield' | 'speed' | 'shrink' | 'expand' | 'magnet';
  value: number;
  duration: number;
}

export interface UserItem {
  itemId: string;
  quantity: number;
  unlocked: boolean;
}

export interface ActiveItem {
  id: string;
  itemId: string;
  remainingTime: number;
  effect: ItemEffect;
}

export interface Point {
  x: number;
  y: number;
}

export interface Snake {
  segments: Point[];
  direction: Point;
  nextDirection: Point;
}

export type GameMode = 'classic' | 'rogue';

export type GameStatus = 'idle' | 'playing' | 'paused' | 'ended';

export interface GameState {
  snake: Snake;
  food: Point;
  score: number;
  highScore: number;
  gameStatus: GameStatus;
  mode: GameMode;
  speed: number;
  gridSize: { width: number; height: number };
}

export interface GameRecord {
  id: number;
  userId: number | null;
  score: number;
  mode: GameMode;
  playedAt: string;
}

export interface RanklistEntry {
  rank: number;
  username: string;
  score: number;
  playedAt: string;
}

export interface User {
  id: number;
  username: string;
  isGuest: boolean;
}

export interface ActiveItem {
  id: string;
  name: string;
  remainingTime: number;
}

export interface SnakeSkinData {
  primaryColor: string;
  secondaryColor: string;
  pattern: 'solid' | 'gradient' | 'striped';
}

export interface FoodSkinData {
  color: string;
  shape: 'circle' | 'square' | 'star';
}

export interface GameModeInterface {
  name: GameMode;
  description: string;
  init(): void;
  update(deltaTime: number): GameState;
  checkCollision(): boolean;
  calculateScore(): number;
}

import { create } from 'zustand';
import type { GameState, GameMode, Point, Snake } from '../../../types/game';

interface GameStoreState extends GameState {
  startGame: (mode: GameMode) => void;
  pauseGame: () => void;
  resumeGame: () => void;
  endGame: () => void;
  resetGame: () => void;
  setDirection: (direction: Point) => void;
  updateScore: (score: number) => void;
  tick: () => GameState;
}

const GRID_WIDTH = 20;
const GRID_HEIGHT = 20;
const CELL_SIZE = 25;

const createInitialSnake = (): Snake => ({
  segments: [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 }
  ],
  direction: { x: 1, y: 0 },
  nextDirection: { x: 1, y: 0 }
});

const generateFood = (snake: Point[]): Point => {
  let food: Point;
  do {
    food = {
      x: Math.floor(Math.random() * GRID_WIDTH),
      y: Math.floor(Math.random() * GRID_HEIGHT)
    };
  } while (snake.some(seg => seg.x === food.x && seg.y === food.y));
  return food;
};

const initialState: GameState = {
  snake: createInitialSnake(),
  food: generateFood(createInitialSnake().segments),
  score: 0,
  highScore: 0,
  gameStatus: 'idle',
  mode: 'classic',
  speed: 150,
  gridSize: { width: GRID_WIDTH, height: GRID_HEIGHT }
};

export const useGameStore = create<GameStoreState>((set, get) => ({
  ...initialState,

  startGame: (mode: GameMode) => {
    const snake = createInitialSnake();
    set({
      snake,
      food: generateFood(snake.segments),
      score: 0,
      speed: 150,
      gameStatus: 'playing',
      mode
    });
  },

  pauseGame: () => set({ gameStatus: 'paused' }),

  resumeGame: () => set({ gameStatus: 'playing' }),

  endGame: () => {
    const { score, highScore } = get();
    set({
      gameStatus: 'ended',
      highScore: Math.max(score, highScore)
    });
  },

  resetGame: () => {
    const snake = createInitialSnake();
    set({
      snake,
      food: generateFood(snake.segments),
      score: 0,
      gameStatus: 'idle',
      mode: 'classic'
    });
  },

  setDirection: (direction: Point) => {
    const { snake } = get();
    if (snake.direction.x + direction.x !== 0 || snake.direction.y + direction.y !== 0) {
      set({
        snake: {
          ...snake,
          nextDirection: direction
        }
      });
    }
  },

  updateScore: (score: number) => set({ score }),

  tick: () => {
    const state = get();
    if (state.gameStatus !== 'playing') return state;

    const { snake } = state;
    const newSegments = [...snake.segments];
    const head = newSegments[0];

    const moveDirection = snake.nextDirection;

    const newHead: Point = {
      x: head.x + moveDirection.x,
      y: head.y + moveDirection.y
    };

    if (
      newHead.x < 0 || newHead.x >= GRID_WIDTH ||
      newHead.y < 0 || newHead.y >= GRID_HEIGHT
    ) {
      set({ gameStatus: 'ended' });
      return { ...get(), gameStatus: 'ended' };
    }

    if (newSegments.some(seg => seg.x === newHead.x && seg.y === newHead.y)) {
      set({ gameStatus: 'ended' });
      return { ...get(), gameStatus: 'ended' };
    }

    newSegments.unshift(newHead);

    let newFood = state.food;
    let newScore = state.score;
    let newSpeed = state.speed;

    if (newHead.x === state.food.x && newHead.y === state.food.y) {
      newScore += 10;
      newFood = generateFood(newSegments);
      newSpeed = Math.max(50, state.speed - 2);
    } else {
      newSegments.pop();
    }

    set({
      snake: {
        ...snake,
        segments: newSegments,
        direction: moveDirection,
        nextDirection: moveDirection
      },
      food: newFood,
      score: newScore,
      speed: newSpeed
    });

    return get();
  }
}));

export const CELL_SIZE_EXPORT = CELL_SIZE;
export const GRID_WIDTH_EXPORT = GRID_WIDTH;
export const GRID_HEIGHT_EXPORT = GRID_HEIGHT;

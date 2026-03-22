import api from '../../services/api';
import type { GameMode, GameRecord } from '../../types/game';

interface RecordGameParams {
  score: number;
  mode: GameMode;
  itemsUsed?: string[];
}

export const gameService = {
  async recordGame(params: RecordGameParams): Promise<GameRecord> {
    const response = await api.post('/game/record', params);
    return response.data;
  },

  async getModes(): Promise<{ name: GameMode; description: string }[]> {
    const response = await api.get('/game/modes');
    return response.data;
  },

  async getHistory(): Promise<GameRecord[]> {
    const response = await api.get('/user/history');
    return response.data;
  }
};

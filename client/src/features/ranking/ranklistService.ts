import api from '../../services/api';
import type { RanklistEntry } from '../../types/game';

interface RanklistResponse {
  entries: RanklistEntry[];
  total: number;
  page: number;
  pageSize: number;
}

export const ranklistService = {
  async getRanklist(page: number = 1, pageSize: number = 10): Promise<RanklistResponse> {
    const response = await api.get('/ranklist', {
      params: { page, pageSize }
    });
    return response.data;
  },

  async getUserRank(userId: number): Promise<{ rank: number; total: number }> {
    const response = await api.get(`/ranklist/user/${userId}`);
    return response.data;
  }
};

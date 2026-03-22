import api from '../../services/api';
import type { User } from '../../types/game';

interface AuthResponse {
  user: User;
  token: string;
}

export const authService = {
  async register(username: string, password: string): Promise<AuthResponse> {
    const response = await api.post('/auth/register', { username, password });
    return response.data;
  },

  async login(username: string, password: string): Promise<AuthResponse> {
    const response = await api.post('/auth/login', { username, password });
    return response.data;
  },

  async createGuest(): Promise<AuthResponse> {
    const response = await api.post('/auth/guest');
    return response.data;
  },

  async bindGuest(guestId: string, username: string, password: string): Promise<AuthResponse> {
    const response = await api.patch(`/auth/guest/${guestId}/bind`, { username, password });
    return response.data;
  }
};

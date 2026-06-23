import axios from 'axios';
import { Game } from '../types/game';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
});

export const gameService = {
  getGames: async (): Promise<Game[]> => {
    const response = await api.get('/games');
    return response.data;
  },

  getGame: async (id: string): Promise<Game> => {
    const response = await api.get(`/games/${id}`);
    return response.data;
  },

  createGame: async (game: Omit<Game, 'id' | 'createdAt'>): Promise<Game> => {
    const response = await api.post('/games', game);
    return response.data;
  },

  updateGame: async (id: string, game: Partial<Game>): Promise<Game> => {
    const response = await api.put(`/games/${id}`, game);
    return response.data;
  },

  deleteGame: async (id: string): Promise<void> => {
    await api.delete(`/games/${id}`);
  },
};

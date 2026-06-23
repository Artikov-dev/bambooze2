import fs from 'fs/promises';
import path from 'path';
import { Game } from '../models/game';

const dataDir = path.join(__dirname, '../../data');
const dbPath = path.join(dataDir, 'games.json');

export class DbService {
  private static async ensureDbExists() {
    try {
      await fs.access(dataDir);
    } catch {
      await fs.mkdir(dataDir, { recursive: true });
    }
    
    try {
      await fs.access(dbPath);
    } catch {
      await fs.writeFile(dbPath, JSON.stringify([]));
    }
  }

  public static async getGames(): Promise<Game[]> {
    await this.ensureDbExists();
    const data = await fs.readFile(dbPath, 'utf-8');
    return JSON.parse(data) as Game[];
  }

  public static async getGameById(id: string): Promise<Game | undefined> {
    const games = await this.getGames();
    return games.find((g) => g.id === id);
  }

  public static async createGame(game: Game): Promise<Game> {
    const games = await this.getGames();
    games.push(game);
    await fs.writeFile(dbPath, JSON.stringify(games, null, 2));
    return game;
  }

  public static async updateGame(id: string, updatedGame: Game): Promise<Game | null> {
    const games = await this.getGames();
    const index = games.findIndex((g) => g.id === id);
    if (index === -1) return null;
    
    games[index] = updatedGame;
    await fs.writeFile(dbPath, JSON.stringify(games, null, 2));
    return updatedGame;
  }

  public static async deleteGame(id: string): Promise<boolean> {
    const games = await this.getGames();
    const index = games.findIndex((g) => g.id === id);
    if (index === -1) return false;
    
    games.splice(index, 1);
    await fs.writeFile(dbPath, JSON.stringify(games, null, 2));
    return true;
  }
}

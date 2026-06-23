import { Request, Response } from 'express';
import { DbService } from '../services/db.service';
import { Game } from '../models/game';
import { v4 as uuidv4 } from 'uuid';

export class GameController {
  public static async getGames(req: Request, res: Response) {
    try {
      const games = await DbService.getGames();
      res.json(games);
    } catch (error) {
      res.status(500).json({ error: 'Failed to retrieve games' });
    }
  }

  public static async getGame(req: Request, res: Response) {
    try {
      const game = await DbService.getGameById(req.params.id as string);
      if (!game) {
        return res.status(404).json({ error: 'Game not found' });
      }
      res.json(game);
    } catch (error) {
      res.status(500).json({ error: 'Failed to retrieve game' });
    }
  }

  public static async createGame(req: Request, res: Response) {
    try {
      const { title, questions } = req.body;
      
      if (!title || !questions || !Array.isArray(questions)) {
        return res.status(400).json({ error: 'Invalid game data' });
      }

      const newGame: Game = {
        id: uuidv4(),
        title,
        createdAt: new Date().toISOString(),
        questions: questions.map((q: any) => ({
          ...q,
          id: uuidv4()
        }))
      };

      const savedGame = await DbService.createGame(newGame);
      res.status(201).json(savedGame);
    } catch (error) {
      res.status(500).json({ error: 'Failed to create game' });
    }
  }

  public static async updateGame(req: Request, res: Response) {
    try {
      const id = req.params.id as string;
      const { title, questions } = req.body;

      if (!title || !questions || !Array.isArray(questions)) {
        return res.status(400).json({ error: 'Invalid game data' });
      }

      const existingGame = await DbService.getGameById(id);
      if (!existingGame) {
        return res.status(404).json({ error: 'Game not found' });
      }

      const updatedGame: Game = {
        ...existingGame,
        title,
        questions: questions.map((q: any) => ({
          ...q,
          id: q.id || uuidv4()
        }))
      };

      const result = await DbService.updateGame(id, updatedGame);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update game' });
    }
  }

  public static async deleteGame(req: Request, res: Response) {
    try {
      const success = await DbService.deleteGame(req.params.id as string);
      if (!success) {
        return res.status(404).json({ error: 'Game not found' });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete game' });
    }
  }
}

import { Request, Response } from 'express';
import { CharacterService } from '../services/character-service';

export class CharacterController {
  private characterService: CharacterService;

  constructor() {
    this.characterService = new CharacterService();
  }

  getAllCharacters = async (req: Request, res: Response): Promise<void> => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const lastKey = req.query.lastKey as string;

      console.log('Request params:', { limit, lastKey });
      
      const result = await this.characterService.getAllCharacters(limit, lastKey);

      res.status(200).json({
        data: result.items,
        count: result.count,
        lastKey: result.lastKey,
      });
    } catch (error) {
      console.error('Error in getAllCharacters:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';

      res.status(500).json({ 
        message: 'Error fetching characters', 
        error: errorMessage 
      });
    }
  };

  getCharacterByAlias = async (req: Request, res: Response): Promise<void> => {
    try {
      // Express automaticamente faz URL decode dos parâmetros
      const { alias } = req.params;
      
      console.log('Requested alias:', alias);

      const character = await this.characterService.getCharacterByAlias(alias);
      
      res.status(200).json(character);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      if (errorMessage === 'Character not found') {
        res.status(404).json({ message: errorMessage });
      } else {
        res.status(400).json({ message: errorMessage });
      }
    }
  };

  getCharactersByTeam = async (req: Request, res: Response): Promise<void> => {
    try {
      console.log("here");
      const teamName = req.params['teamName'];
      
      console.log('Requested team:', teamName);
      
      const result = await this.characterService.getCharactersByTeam(teamName);
      
      res.status(200).json(result);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ message: errorMessage });
    }
  };

  getCharactersByPower = async (req: Request, res: Response): Promise<void> => {
    try {
      const powerName = req.params['powerName'];
      
      console.log('Requested power:', powerName);

      const result = await this.characterService.getCharactersByPower(powerName);
      
      res.status(200).json(result);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ message: errorMessage });
    }
  };

  getCharactersByCreator = async (req: Request, res: Response): Promise<void> => {
    try {
      const creatorName = req.params['creatorName'];
      
      console.log('Requested creator:', creatorName);

      const result = await this.characterService.getCharactersByCreator(creatorName);
      
      res.status(200).json(result);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ message: errorMessage });
    }
  };

  createCharacter = async (req: Request, res: Response): Promise<void> => {
    try {
      const characterData = req.body;

      const newCharacter = await this.characterService.createCharacter(characterData);
      
      res.status(201).json(newCharacter);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      if (errorMessage.includes('already exists')) {
        res.status(409).json({ message: errorMessage });
      } else if (errorMessage.includes('required')) {
        res.status(400).json({ message: errorMessage });
      } else {
        res.status(500).json({ 
          message: 'Error creating character', 
          error: errorMessage 
        });
      }
    }
  };
}
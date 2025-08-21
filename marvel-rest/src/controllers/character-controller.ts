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

      const filters: any = {};
      if (req.query.alias) {
        filters.alias = decodeURIComponent(req.query.alias as string);
      }
      if (req.query.teamName) {
        filters.teamName = decodeURIComponent(req.query.teamName as string);
      }
      if (req.query.powerName) {
        filters.powerName = decodeURIComponent(req.query.powerName as string);
      }
      if (req.query.creatorName) {
        filters.creatorName = decodeURIComponent(req.query.creatorName as string);
      }

      console.log('Request params (decoded):', { limit, lastKey, filters });

      const result = await this.characterService.getAllCharacters(limit, lastKey, Object.keys(filters).length > 0 ? filters : undefined);
      
      res.status(200).json({
        characters: result.items,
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

  getCharacterById = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      
      console.log('Requested character ID:', id);

      const character = await this.characterService.getCharacterById(id);
      
      res.status(200).json(character);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      if (errorMessage.includes('not found') || errorMessage.includes('No character found')) {
        res.status(404).json({ message: errorMessage });
      } else {
        res.status(400).json({ message: errorMessage });
      }
    }
  };

  createCharacter = async (req: Request, res: Response): Promise<void> => {
    try {
      const characterData = req.body;
      console.log(`Creating character with alias: ${characterData.alias}`);
      
      const newCharacter = await this.characterService.createCharacter(characterData);
      
      res.status(201).json(newCharacter);
    } catch (error) {
      console.error('Error in createCharacter:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      if (errorMessage.includes('already exists')) {
        res.status(400).json({ message: errorMessage });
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
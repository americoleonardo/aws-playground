import { CharacterRepository } from '../repositories/character-repository';
import { MarvelCharacter, CreateCharacterRequest, PaginatedResponse } from '../domain/character';

export class CharacterService {
  private characterRepository: CharacterRepository;

  constructor() {
    this.characterRepository = new CharacterRepository();
  }

  async getAllCharacters(
    limit?: number,
    lastKey?: string,
    filters?: {
      alias?: string;
      teamName?: string;
      powerName?: string;
      creatorName?: string;
    }
  ): Promise<PaginatedResponse<MarvelCharacter>> {
    const parsedLimit = limit ? Math.min(Math.max(1, limit), 100) : 10;
    return await this.characterRepository.findAll(parsedLimit, lastKey, filters);
  }

  async getCharacterById(id: string): Promise<MarvelCharacter> {
    if (!id || id.trim() === '') {
      throw new Error('Character ID is required');
    }

    console.log(`Searching for character with ID: "${id}"`);
    const character = await this.characterRepository.findById(id);
    if (!character) {
      throw new Error(`No character found with ID "${id}"`);
    }

    return character;
  }

  async createCharacter(characterData: CreateCharacterRequest): Promise<MarvelCharacter> {
    if (!characterData.name || characterData.name.trim() === '') {
      throw new Error('Character name is required');
    }

    if (!characterData.alias || characterData.alias.trim() === '') {
      throw new Error('Character alias is required');
    }

    if (!characterData.powers || characterData.powers.length === 0) {
      throw new Error('At least one power is required');
    }

    console.log(`Checking if alias "${characterData.alias}" already exists`);
    const existingCharacter = await this.characterRepository.findByAlias(characterData.alias);
    if (existingCharacter) {
      throw new Error(`Character with alias "${characterData.alias}" already exists`);
    }

    return await this.characterRepository.create(characterData);
  }
}
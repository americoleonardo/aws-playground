import { CharacterRepository } from '../repositories/character-repository';
import { MarvelCharacter, CreateCharacterRequest, PaginatedResponse, CharactersByAttributeResponse } from '../domain/character';

export class CharacterService {
  private characterRepository: CharacterRepository;

  constructor() {
    this.characterRepository = new CharacterRepository();
  }

  async getAllCharacters(limit?: number, lastKey?: string): Promise<PaginatedResponse<MarvelCharacter>> {
    const parsedLimit = limit ? Math.min(Math.max(1, limit), 100) : 10;
    return await this.characterRepository.findAll(parsedLimit, lastKey);
  }

  async getCharacterByAlias(alias: string): Promise<MarvelCharacter> {
    if (!alias || alias.trim() === '') {
      throw new Error('Alias is required');
    }

    console.log(`Searching for character with alias containing: "${alias}" (case-insensitive)`);
    const character = await this.characterRepository.findByAlias(alias);
    if (!character) {
      throw new Error(`No character found with alias containing "${alias}"`);
    }

    return character;
  }

  async getCharactersByTeam(teamName: string): Promise<CharactersByAttributeResponse> {
    if (!teamName || teamName.trim() === '') {
      throw new Error('Team name is required');
    }

    console.log(`Searching for characters in team containing: "${teamName}" (case-insensitive)`);
    const characters = await this.characterRepository.findByTeam(teamName);
    
    return {
      data: characters,
      count: characters.length,
    };
  }

  async getCharactersByPower(powerName: string): Promise<CharactersByAttributeResponse> {
    if (!powerName || powerName.trim() === '') {
      throw new Error('Power name is required');
    }

    console.log(`Searching for characters with power containing: "${powerName}" (case-insensitive)`);
    const characters = await this.characterRepository.findByPower(powerName);
    
    return {
      data: characters,
      count: characters.length,
    };
  }

  async getCharactersByCreator(creatorName: string): Promise<CharactersByAttributeResponse> {
    if (!creatorName || creatorName.trim() === '') {
      throw new Error('Creator name is required');
    }

    console.log(`Searching for characters by creator containing: "${creatorName}" (case-insensitive)`);
    const characters = await this.characterRepository.findByCreator(creatorName);
    
    return {
      data: characters,
      count: characters.length,
    };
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

    const existingCharacter = await this.characterRepository.findByAlias(characterData.alias);
    if (existingCharacter) {
      throw new Error('Character with this alias already exists');
    }

    return await this.characterRepository.create(characterData);
  }
}
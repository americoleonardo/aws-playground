import { DynamoDB } from 'aws-sdk';
import { v4 as uuidv4 } from 'uuid';
import { MarvelCharacter, CreateCharacterRequest, PaginatedResponse } from '../domain/character';

export class CharacterRepository {
  private dynamodb: DynamoDB.DocumentClient;
  private tableName: string;

  constructor() {
    // Configure DynamoDB for local development
    const config: any = {
      region: process.env.AWS_REGION || 'us-east-1',
    };

    // If running locally, use local DynamoDB
    if (process.env.AWS_ENDPOINT_URL) {
      config.endpoint = process.env.AWS_ENDPOINT_URL;
      config.accessKeyId = process.env.AWS_ACCESS_KEY_ID || 'dummy';
      config.secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY || 'dummy';
    }

    this.dynamodb = new DynamoDB.DocumentClient(config);
    this.tableName = process.env.TABLE_NAME!;
  }

  async findAll(limit: number = 10, lastKey?: string): Promise<PaginatedResponse<MarvelCharacter>> {
    const params: any = {
      TableName: this.tableName,
      Limit: limit,
    };

    // Adicionar paginação se lastKey for fornecido
    if (lastKey && lastKey.trim() !== '') {
      try {
        const decodedKey = JSON.parse(decodeURIComponent(lastKey));
        if (decodedKey && typeof decodedKey === 'object' && decodedKey.id) {
          params.ExclusiveStartKey = decodedKey;
        }
      } catch (error) {
        console.warn('Failed to parse lastKey, ignoring pagination:', error);
      }
    }

    const result = await this.dynamodb.scan(params).promise();

    return {
      items: result.Items as MarvelCharacter[],
      count: result.Items?.length || 0,
      lastKey: result.LastEvaluatedKey ? encodeURIComponent(JSON.stringify(result.LastEvaluatedKey)) : undefined,
    };
  }

  async findByAlias(alias: string): Promise<MarvelCharacter | null> {
    console.log(`Repository: Searching for alias containing "${alias}"`);

    const params = {
      TableName: this.tableName,
    };

    const result = await this.dynamodb.scan(params).promise();
    console.log(`Found ${result.Items?.length || 0} character records`);

    // Busca case-insensitive no resultado
    const character = result.Items?.find(item => {
      const itemAlias = item.alias ? item.alias.toLowerCase() : '';
      const searchAlias = alias.toLowerCase();
      const matches = itemAlias.includes(searchAlias);

      if (matches) {
        console.log(`Match found: "${item.alias}" contains "${alias}"`);
      }

      return matches;
    });

    if (!character) {
      console.log(`No character found with alias containing "${alias}"`);
      console.log('Available characters:', result.Items?.map(item => item.alias));
    }

    return character ? character as MarvelCharacter : null;
  }

  async findByTeam(teamName: string): Promise<MarvelCharacter[]> {
    console.log(`Repository: Searching for characters in team containing "${teamName}"`);

    const params = {
      TableName: this.tableName,
    };

    const result = await this.dynamodb.scan(params).promise();

    // Filtrar personagens que têm o team (case-insensitive e like)
    const characters = result.Items?.filter(item => {
      if (item.teams && Array.isArray(item.teams)) {
        return item.teams.some((team: string) =>
          team.toLowerCase().includes(teamName.toLowerCase())
        );
      }
      return false;
    }) || [];

    console.log(`Found ${characters.length} characters in team containing "${teamName}"`);
    return characters as MarvelCharacter[];
  }

  async findByPower(powerName: string): Promise<MarvelCharacter[]> {
    console.log(`Repository: Searching for characters with power containing "${powerName}"`);

    const params = {
      TableName: this.tableName,
    };

    const result = await this.dynamodb.scan(params).promise();

    // Filtrar personagens que têm o power (case-insensitive e like)
    const characters = result.Items?.filter(item => {
      if (item.powers && Array.isArray(item.powers)) {
        return item.powers.some((power: string) =>
          power.toLowerCase().includes(powerName.toLowerCase())
        );
      }
      return false;
    }) || [];

    console.log(`Found ${characters.length} characters with power containing "${powerName}"`);
    return characters as MarvelCharacter[];
  }

  async findByCreator(creatorName: string): Promise<MarvelCharacter[]> {
    console.log(`Repository: Searching for characters by creator containing "${creatorName}"`);

    const params = {
      TableName: this.tableName,
    };

    const result = await this.dynamodb.scan(params).promise();

    // Filtrar personagens que têm o creator (case-insensitive e like)
    const characters = result.Items?.filter(item => {
      if (item.creators && Array.isArray(item.creators)) {
        return item.creators.some((creator: string) =>
          creator.toLowerCase().includes(creatorName.toLowerCase())
        );
      }
      return false;
    }) || [];

    console.log(`Found ${characters.length} characters by creator containing "${creatorName}"`);
    return characters as MarvelCharacter[];
  }

  async create(characterData: CreateCharacterRequest): Promise<MarvelCharacter> {
    const newCharacter: MarvelCharacter = {
      ...characterData,
      id: uuidv4(),
    };

    // Simplesmente salvar o personagem principal
    const params = {
      TableName: this.tableName,
      Item: newCharacter
    };

    await this.dynamodb.put(params).promise();
    console.log(`Created character: ${newCharacter.alias}`);
    return newCharacter;
  }
}
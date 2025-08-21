import { DynamoDB } from 'aws-sdk';
import { v4 as uuidv4 } from 'uuid';
import { MarvelCharacter, CreateCharacterRequest, PaginatedResponse } from '../domain/character';

export class CharacterRepository {
  private dynamodb: DynamoDB.DocumentClient;
  private tableName: string;

  constructor() {
    const config: any = {
      region: process.env.AWS_REGION || 'us-east-1',
    };

    if (process.env.AWS_ENDPOINT_URL) {
      config.endpoint = process.env.AWS_ENDPOINT_URL;
      config.accessKeyId = process.env.AWS_ACCESS_KEY_ID || 'dummy';
      config.secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY || 'dummy';
    }

    this.dynamodb = new DynamoDB.DocumentClient(config);
    this.tableName = process.env.TABLE_NAME!;
  }

  async findAll(
    limit: number = 10, 
    lastKey?: string,
    filters?: {
      alias?: string;
      teamName?: string;
      powerName?: string;
      creatorName?: string;
    }
  ): Promise<PaginatedResponse<MarvelCharacter>> {
    const params: any = {
      TableName: this.tableName,
      Limit: limit,
    };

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
    let filteredItems = result.Items as MarvelCharacter[];

    if (filters) {
      console.log('Applying filters:', filters);
      filteredItems = filteredItems.filter(item => {
        let matches = true;

        if (filters.alias) {
          const itemAlias = item.alias ? item.alias.toLowerCase() : '';
          matches = matches && itemAlias.includes(filters.alias.toLowerCase());
        }

        if (filters.teamName && item.teams) {
          matches = matches && item.teams.some((team: string) => 
            team.toLowerCase().includes(filters.teamName!.toLowerCase())
          );
        }

        if (filters.powerName && item.powers) {
          matches = matches && item.powers.some((power: string) => 
            power.toLowerCase().includes(filters.powerName!.toLowerCase())
          );
        }

        if (filters.creatorName && item.creators) {
          matches = matches && item.creators.some((creator: string) => 
            creator.toLowerCase().includes(filters.creatorName!.toLowerCase())
          );
        }

        return matches;
      });
    }

    console.log(`Found ${filteredItems.length} characters after filtering`);

    return {
      items: filteredItems,
      count: filteredItems.length,
      lastKey: result.LastEvaluatedKey ? encodeURIComponent(JSON.stringify(result.LastEvaluatedKey)) : undefined,
    };
  }

  async findById(id: string): Promise<MarvelCharacter | null> {
    console.log(`Repository: Searching for character with ID "${id}"`);
    
    const params = {
      TableName: this.tableName,
      Key: { id }
    };

    const result = await this.dynamodb.get(params).promise();
    
    if (!result.Item) {
      console.log(`No character found with ID "${id}"`);
      return null;
    }

    console.log(`Character found: ${result.Item.alias}`);
    return result.Item as MarvelCharacter;
  }

  async findByAlias(alias: string): Promise<MarvelCharacter | null> {
    console.log(`Repository: Searching for character with alias "${alias}"`);
    
    const params = {
      TableName: this.tableName,
    };

    const result = await this.dynamodb.scan(params).promise();
    
    const character = result.Items?.find(item => {
      const itemAlias = item.alias ? item.alias.toLowerCase() : '';
      return itemAlias === alias.toLowerCase();
    });
    
    if (character) {
      console.log(`Character found with alias: ${character.alias}`);
      return character as MarvelCharacter;
    }

    console.log(`No character found with alias "${alias}"`);
    return null;
  }

  async create(characterData: CreateCharacterRequest): Promise<MarvelCharacter> {
    const newCharacter: MarvelCharacter = {
      ...characterData,
      id: uuidv4(),
    };

    const params = {
      TableName: this.tableName,
      Item: newCharacter
    };

    await this.dynamodb.put(params).promise();
    console.log(`Created character: ${newCharacter.alias}`);
    return newCharacter;
  }
}
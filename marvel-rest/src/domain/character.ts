export interface MarvelCharacter {
  id: string;
  name: string;
  alias: string;
  universe: string;
  publisher: string;
  powers: string[];
  teams: string[];
  firstAppearance: string;
  creators: string[];
  status: string;
  image: string;
  description: string;
}

export interface CreateCharacterRequest {
  name: string;
  alias: string;
  universe: string;
  publisher: string;
  powers: string[];
  teams: string[];
  firstAppearance: string;
  creators: string[];
  status: string;
  image: string;
  description: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  count: number;
  lastKey?: string;
}

export interface CharactersByAttributeResponse {
  data: any[];
  count: number;
}
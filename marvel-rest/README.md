# Marvel REST API

API REST para gerenciar personagens da Marvel usando AWS CDK, Lambda e DynamoDB.

## Estrutura do Projeto

```
marvel-rest/
├── cdk/                    # Infraestrutura AWS CDK
│   ├── bin/
│   ├── lib/
│   ├── package.json
│   ├── cdk.json
│   └── tsconfig.json
├── src/                    # Código da Lambda Function
│   ├── index.ts
│   ├── package.json
│   └── tsconfig.json
├── package.json
└── README.md
```

## Endpoints da API

### GET /characters/v1/characters
Lista todos os personagens com paginação
- Query params: `limit` (default: 10), `lastKey` (para paginação)

### POST /characters/v1/characters
Cria um novo personagem
- Body: JSON com dados do personagem (ID será gerado automaticamente)

### GET /characters/v1/characters/{alias}
Busca personagem por alias (ex: Spider-Man)

### GET /characters/marvel/team/{team-name}
Lista personagens por equipe (ex: Avengers)

### GET /characters/marvel/powers/{power-name}
Lista personagens por poder específico

### GET /characters/marvel/creator/{creator-name}
Lista personagens por criador

## Exemplo de Payload

```json
{
  "name": "Peter Parker",
  "alias": "Spider-Man",
  "universe": "Earth-616",
  "publisher": "Marvel Comics",
  "powers": ["Spider-Sense", "Wall-Crawling", "Superhuman Strength", "Web-Shooting"],
  "teams": ["Avengers", "Fantastic Four"],
  "firstAppearance": "Amazing Fantasy #15 (1962)",
  "creators": ["Stan Lee", "Steve Ditko"],
  "status": "active",
  "image": "https://example.com/spider-man.jpg",
  "description": "Friendly neighborhood superhero with spider powers, gained after being bitten by a radioactive spider."
}
```

## Deploy

1. Instalar dependências:
```bash
cd marvel-rest
npm install
cd cdk && npm install
cd ../src && npm install
```

2. Build e deploy:
```bash
cd cdk
npm run deploy
```

3. Para destruir a stack:
```bash
cd cdk
npm run destroy
```

## Infraestrutura AWS

- **API Gateway**: Endpoint público REST
- **Lambda Function**: Processamento das requisições
- **DynamoDB**: Armazenamento dos dados com GSIs para consultas otimizadas
- **IAM Roles**: Permissões necessárias

## GSIs (Global Secondary Indexes)

- `alias-index`: Para busca por alias
- `teams-index`: Para busca por equipe
- `powers-index`: Para busca por poder
- `creators-index`: Para busca por criador
## De
senvolvimento Local com DynamoDB

### Subir DynamoDB Local

Para testar a aplicação localmente, você pode usar o DynamoDB Local via Docker:

```bash
# Subir DynamoDB Local e DynamoDB Admin
npm run docker:up

# Criar tabela e inserir dados de exemplo
npm run setup-local-db

# Ou fazer tudo de uma vez
npm run dev:start
```

### Acessar DynamoDB Admin

Após subir os containers, você pode acessar o DynamoDB Admin em:
- **DynamoDB Admin UI**: http://localhost:8001
- **DynamoDB Local Endpoint**: http://localhost:8000

### Executar API Localmente

Após subir o DynamoDB local, você pode executar a API:

```bash
# Terminal 1: Subir DynamoDB e criar tabela
npm run dev:start

# Terminal 2: Executar API em modo desenvolvimento
cd src
npm install
npm run dev
```

A API estará disponível em:
- **API Base**: http://localhost:3000
- **Health Check**: http://localhost:3000/health
- **Characters**: http://localhost:3000/characters/v1/characters

### Configuração para Desenvolvimento Local

As variáveis de ambiente são configuradas automaticamente no `nodemon.json`:
- AWS_ENDPOINT_URL=http://localhost:8000
- AWS_REGION=us-east-1
- TABLE_NAME=marvel-characters

### Parar os Containers

```bash
npm run docker:down
```

### Dados de Exemplo

O script de setup cria automaticamente:
- **Spider-Man** (Peter Parker)
- **Iron Man** (Tony Stark)

Com todos os GSIs configurados para testes das consultas por equipe, poderes e criadores.
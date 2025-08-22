# marvel-rest

This is a marvel rest sample API serverless to deploy in AWS environment using AWS CDK. 


# Project Structure

```
marvel-rest
  ├── cdk #CDK Infrastructure
  │   ├── bin
  │   └── lib
  ├── scripts
  └── src
      ├── controllers
      ├── domain
      ├── repositories
      ├── routes
      └── services
```


# AWS Services

```mermaid
architecture-beta
    group aws(logos:aws)[east 1]
    service gateway(logos:aws-api-gateway)[API Gateway] in aws
    service lambda(logos:aws-lambda)[Marvel RestAPI] in aws 
    service database(logos:aws-dynamodb)[Characters DB] in aws

    gateway:R --> L:lambda
    lambda:R --> L:database
```


# How to deploy

## Prerequisites

Before deploying, ensure you have the following installed and configured:

1. **Node.js** (version 18 or later)
2. **AWS CLI** configured with appropriate credentials
3. **AWS CDK** installed globally
4. **npm** package manager

### Install Prerequisites

```bash
npm install -g aws-cdk
```

## AWS Configuration

### 1. Configure AWS Credentials

```bash
# Configure AWS CLI with your credentials
aws configure

# Or set environment variables
export AWS_ACCESS_KEY_ID=your-access-key
export AWS_SECRET_ACCESS_KEY=your-secret-key
export AWS_DEFAULT_REGION=us-east-1
```

### 2. Bootstrap CDK (First-time setup)

```bash
cdk bootstrap
```

## Deployment Steps

### Step 1: Install Dependencies

```bash
# Navigate to project root
cd marvel-rest

# Install root dependencies
npm install

# Install CDK dependencies
cd cdk
npm install

# Install source code dependencies
cd ../src
npm install

# Return to project root
cd ..
```

### Step 2: Build the Application

```bash
# Build the Lambda function
cd src
npm run build

# Verify dist folder was created
ls -la dist/

# Return to project root
cd ..
```

### Step 3: Deploy Infrastructure

```bash
# Navigate to CDK directory
cd cdk

# Preview what will be deployed
cdk diff

cdk deploy
```

### Step 4: Verify Deployment

After successful deployment, you'll see outputs similar to:

```
Outputs:
MarvelRestStack.ApiGatewayUrl = https://xxxxxxxxxx.execute-api.us-east-1.amazonaws.com/api/
MarvelRestStack.DynamoDBTableName = marvel-characters
```


### Remove AWS Resources

```bash
cd cdk

cdk destroy
```


## API Endpoints

### POST /characters/v1/characters

```sh
curl --location --globoff '{{baseURL}}/characters/v1/characters' \
--header 'Content-Type: application/json' \
--data '{
  "name": "Bruce Banner",
  "alias": "Hulk",
  "universe": "Earth-616",
  "publisher": "Marvel Comics",
  "powers": [
    "Superhuman Strength",
    "Superhuman Durability",
    "Regenerative Healing Factor",
    "Superhuman Speed",
    "Superhuman Stamina",
    "Gamma Radiation Immunity"
  ],
  "teams": [
    "Avengers",
    "Defenders",
    "Fantastic Four"
  ],
  "firstAppearance": "The Incredible Hulk #1 (1962)",
  "creators": [
    "Stan Lee",
    "Jack Kirby"
  ],
  "status": "active",
  "image": "https://example.com/hulk.jpg",
  "description": "A brilliant scientist who transforms into a powerful green monster when angry or stressed, possessing incredible strength and near-invulnerability."
}'
```


### GET /characters/v1/characters - List all characters by query params

```sh
curl --location '{{baseURL}}/characters/v1/characters?teamName=Avengers&alias=Spider-Man&powerName=Spider-Sense'
```

### Payload example

```json
{
    "characters": [
        {
            "firstAppearance": "Amazing Fantasy #15 (1962)",
            "image": "https://example.com/spider-man.jpg",
            "teams": [
                "Avengers",
                "Fantastic Four"
            ],
            "creators": [
                "Stan Lee",
                "Steve Ditko"
            ],
            "universe": "Earth-616",
            "name": "Peter Parker",
            "alias": "Spider-Man",
            "publisher": "Marvel Comics",
            "description": "Friendly neighborhood superhero with spider powers, gained after being bitten by a radioactive spider.",
            "id": "550e8400-e29b-41d4-a716-446655440000",
            "powers": [
                "Spider-Sense",
                "Wall-Crawling",
                "Superhuman Strength",
                "Web-Shooting"
            ],
            "status": "active"
        }
    ],
    "count": 1
}
```



### Local development

You need to use DynamoDB via docker to work locally:

```bash
npm run docker:up
npm run setup-local-db
```

### DynamoDB Admin
- **DynamoDB Admin UI**: http://localhost:8001
- **DynamoDB Local Endpoint**: http://localhost:8000

API default environment:
- **API Base**: http://localhost:3000
- **Health Check**: http://localhost:3000/health
- **Characters**: http://localhost:3000/characters/v1/characters

### Execute the backend

```bash
cd src
cp .env.example .env
npm install
npm run dev
```

Check API locally

```bash
curl --location 'http://localhost:3000/health'
```
import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Construct } from 'constructs';
import * as path from 'path';

export class MarvelRestStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // DynamoDB Table
    const charactersTable = new dynamodb.Table(this, 'MarvelCharactersTable', {
      tableName: 'marvel-characters',
      partitionKey: {
        name: 'id',
        type: dynamodb.AttributeType.STRING,
      },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // Não precisamos mais de GSIs - usaremos scan com filtros

    // Lambda Function
    const marvelApiLambda = new lambda.Function(this, 'MarvelApiLambda', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../../src')),
      environment: {
        TABLE_NAME: charactersTable.tableName,
      },
      timeout: cdk.Duration.seconds(30),
    });

    // Grant Lambda permissions to access DynamoDB
    charactersTable.grantReadWriteData(marvelApiLambda);

    // API Gateway
    const api = new apigateway.RestApi(this, 'MarvelRestApi', {
      restApiName: 'Marvel Characters API',
      description: 'REST API for Marvel Characters',
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ['Content-Type', 'X-Amz-Date', 'Authorization', 'X-Api-Key'],
      },
    });

    // Lambda Integration
    const lambdaIntegration = new apigateway.LambdaIntegration(marvelApiLambda, {
      requestTemplates: { 'application/json': '{ "statusCode": "200" }' },
    });

    // API Routes
    const charactersResource = api.root.addResource('characters');
    const v1Resource = charactersResource.addResource('v1');
    const charactersV1Resource = v1Resource.addResource('characters');

    // GET /characters/v1/characters
    charactersV1Resource.addMethod('GET', lambdaIntegration);

    // POST /characters/v1/characters
    charactersV1Resource.addMethod('POST', lambdaIntegration);

    // GET /characters/v1/characters/{alias}
    const aliasResource = charactersV1Resource.addResource('{alias}');
    aliasResource.addMethod('GET', lambdaIntegration);

    // Marvel specific routes
    const marvelResource = charactersResource.addResource('marvel');

    // GET /characters/marvel/team/{team-name}
    const teamResource = marvelResource.addResource('team');
    const teamNameResource = teamResource.addResource('{team-name}');
    teamNameResource.addMethod('GET', lambdaIntegration);

    // GET /characters/marvel/powers/{power-name}
    const powersResource = marvelResource.addResource('powers');
    const powerNameResource = powersResource.addResource('{power-name}');
    powerNameResource.addMethod('GET', lambdaIntegration);

    // GET /characters/marvel/creator/{creator-name}
    const creatorResource = marvelResource.addResource('creator');
    const creatorNameResource = creatorResource.addResource('{creator-name}');
    creatorNameResource.addMethod('GET', lambdaIntegration);

    // Outputs
    new cdk.CfnOutput(this, 'ApiGatewayUrl', {
      value: api.url,
      description: 'API Gateway URL',
    });

    new cdk.CfnOutput(this, 'DynamoDBTableName', {
      value: charactersTable.tableName,
      description: 'DynamoDB Table Name',
    });
  }
}
import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';

import { Construct } from 'constructs';
import * as path from 'path';

export class MarvelRestStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const charactersTable = new dynamodb.Table(this, 'MarvelCharactersTable', {
      tableName: 'marvel-characters',
      partitionKey: {
        name: 'id',
        type: dynamodb.AttributeType.STRING,
      },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    const marvelApiLambda = new lambda.Function(this, 'MarvelApiLambda', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../../src/dist')),
      environment: {
        TABLE_NAME: charactersTable.tableName,
      },
      timeout: cdk.Duration.seconds(30),
    });

    charactersTable.grantReadWriteData(marvelApiLambda);

    const api = new apigateway.RestApi(this, 'MarvelRestApi', {
      restApiName: 'Marvel Characters API',
      description: 'REST API for Marvel Characters',
      deployOptions: {
        stageName: 'api',
        loggingLevel: apigateway.MethodLoggingLevel.INFO,
        dataTraceEnabled: true,
        metricsEnabled: true,
      },
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ['Content-Type', 'X-Amz-Date', 'Authorization', 'X-Api-Key'],
      },
    });

    const lambdaIntegration = new apigateway.LambdaIntegration(marvelApiLambda, {
      requestTemplates: { 'application/json': '{ "statusCode": "200" }' },
    });

    // GET /health
    const healthResource = api.root.addResource('health');
    healthResource.addMethod('GET', lambdaIntegration)

    const charactersResource = api.root.addResource('characters');
    const v1Resource = charactersResource.addResource('v1');
    const charactersV1Resource = v1Resource.addResource('characters');

    // GET /characters/v1/characters
    charactersV1Resource.addMethod('GET', lambdaIntegration);

    // POST /characters/v1/characters
    charactersV1Resource.addMethod('POST', lambdaIntegration);

    // GET /characters/v1/character/{id}/details
    const characterResource = charactersResource.addResource('character');
    const characterIdResource = characterResource.addResource('{id}');
    const detailsResource = characterIdResource.addResource('details');
    detailsResource.addMethod('GET', lambdaIntegration);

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
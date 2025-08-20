import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import serverless from 'serverless-http';
import { app } from './app';

// Lambda handler using serverless-http
export const handler = serverless(app);
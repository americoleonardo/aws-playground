// Load environment variables
import dotenv from 'dotenv';
dotenv.config();

// Configure AWS SDK for local development BEFORE importing app
if (process.env.NODE_ENV === 'development' || !process.env.AWS_REGION) {
    process.env.AWS_REGION = process.env.AWS_REGION || 'us-east-1';
    process.env.AWS_ENDPOINT_URL = process.env.AWS_ENDPOINT_URL || 'http://localhost:8000';
    process.env.AWS_ACCESS_KEY_ID = process.env.AWS_ACCESS_KEY_ID || 'dummy';
    process.env.AWS_SECRET_ACCESS_KEY = process.env.AWS_SECRET_ACCESS_KEY || 'dummy';
    process.env.TABLE_NAME = process.env.TABLE_NAME || 'marvel-characters';
}

import { app } from './app';

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`🚀 Marvel Characters API running on port ${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/health`);
    console.log(`🦸 Characters API: http://localhost:${PORT}/characters/v1/characters`);
    console.log(`🗄️  DynamoDB endpoint: ${process.env.AWS_ENDPOINT_URL}`);
    console.log(`📋 Table name: ${process.env.TABLE_NAME}`);
});
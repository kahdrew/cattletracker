const { NestFactory } = require('@nestjs/core');
const { ValidationPipe } = require('@nestjs/common');
const { ExpressAdapter } = require('@nestjs/platform-express');
const express = require('express');

let cachedApp;
const server = express();

async function bootstrap() {
  if (cachedApp) return cachedApp;

  // Import the compiled AppModule from the NestJS build output
  const { AppModule } = require('../packages/api/dist/app.module');

  const app = await NestFactory.create(AppModule, new ExpressAdapter(server));
  app.setGlobalPrefix('api');
  app.enableCors();
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
  await app.init();

  cachedApp = server;
  return cachedApp;
}

module.exports = async function handler(req, res) {
  const app = await bootstrap();
  app(req, res);
};

//src/main.ts
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import helmet from 'helmet';
import { IoAdapter } from '@nestjs/platform-socket.io';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Security middleware
  app.use(helmet());

  // Validation
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  // >>> IMPORTANT: Register WebSocket Adapter <<<
  app.useWebSocketAdapter(new IoAdapter(app));

  await app.listen(3000);
  console.log('Fast Food Simulator API running on http://localhost:3000');
  console.log('WebSocket Gateway running on ws://localhost:3000');
}
bootstrap();

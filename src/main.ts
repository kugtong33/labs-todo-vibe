import 'reflect-metadata';
import { NestFactory, Reflector } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, ClassSerializerInterceptor } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ThrottlerGuard } from '@nestjs/throttler';
import { GraphQLSchemaHost } from '@nestjs/graphql';
import { useContainer } from 'class-validator';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bufferLogs: true,
  });

  // Allow class-validator to use Nest's DI container
  useContainer(app.select(AppModule), { fallbackOnErrors: true });

  // Global pipes
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
      validationError: { target: false },
    }),
  );

  // Global interceptors
  const reflector = app.get(Reflector);
  app.useGlobalInterceptors(new ClassSerializerInterceptor(reflector));

  // Global guards (throttling)
  app.useGlobalGuards(app.get(ThrottlerGuard));

  // Global prefix (REST endpoints /health, etc.)
  app.setGlobalPrefix('api');

  // Graceful shutdown hooks
  app.enableShutdownHooks();

  // Expose GraphQL schema if needed (placeholder for future usage)
  try {
    const gqlHost = app.get(GraphQLSchemaHost);
    if (gqlHost?.schema) {
      // Example: console.log for visibility during first boot
      // console.log('GraphQL Schema initialized');
    }
  } catch (e) {
    // Ignore if GraphQL not yet wired
  }

  const port = parseInt(process.env.PORT || '3000', 10);
  await app.listen(port);
}

bootstrap();

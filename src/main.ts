import { NestFactory, Reflector } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, ClassSerializerInterceptor, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);

  // Set global prefix for all API routes (except docs)
  app.setGlobalPrefix('api', { exclude: ['/'] });

  // Apply Global Exception Filter for standardized error responses
  app.useGlobalFilters(new AllExceptionsFilter());

  // Strict Validation logic: drop non-whitelisted properties and transform types
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  // Automatic response serialization (hides sensitive fields like passwordHash)
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));

  // Global Interceptors: Response Transformation & Logging
  app.useGlobalInterceptors(new TransformInterceptor());
  app.useGlobalInterceptors(new LoggingInterceptor());

  // Enhanced Swagger Configuration
  const config = new DocumentBuilder()
    .setTitle('Elite Tasks API')
    .setDescription('Professional-grade NestJS Backend for Task Management. Features include RBAC (Admin/User), pagination, search, status filtering, and secure JWT auth.')
    .setVersion('3.0')
    .addBearerAuth({
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      name: 'JWT',
      description: 'Enter JWT token',
      in: 'header',
    })
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  // Handle root redirect for convenience
  const server = app.getHttpServer();
  app.getHttpAdapter().get('/', (req, res) => {
    res.redirect('/api/docs');
  });

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  
  logger.log(`Application is running on: http://localhost:${port}`);
  logger.log(`Swagger documentation available at: http://localhost:${port}/api/docs`);
}
bootstrap();

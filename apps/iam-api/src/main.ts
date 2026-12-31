import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { GLOBAL_PREFIX, HttpExceptionFilter, SWAGGER_PATH, createValidationPipe } from './common';
import type { Env } from './config.schema';
import { OauthProviderService } from './modules/oauth/oauth-provider.service';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.enableShutdownHooks();
  // `iam-web` forwards the client IP, which limits the login attempts.
  app.set('trust proxy', 'loopback, linklocal, uniquelocal');
  app.use(app.get(OauthProviderService).createMiddleware());
  app.setGlobalPrefix(GLOBAL_PREFIX);
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalPipes(createValidationPipe());
  const swaggerConfig = new DocumentBuilder().setTitle('Tomato IAM API').setVersion('1.0').build();
  SwaggerModule.setup(SWAGGER_PATH, app, SwaggerModule.createDocument(app, swaggerConfig), { useGlobalPrefix: true });
  await app.listen(app.get<ConfigService<Env, true>>(ConfigService).get('IAM_PORT', { infer: true }));
}

void bootstrap();

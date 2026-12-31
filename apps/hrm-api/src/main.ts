import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';
import { GLOBAL_PREFIX, HttpExceptionFilter, KafkaService, SWAGGER_PATH, createValidationPipe } from './common';
import type { Env } from './config.schema';
import { CDC_TOPICS } from './modules/cdc/cdc.constants';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.enableShutdownHooks();
  app.use(cookieParser());
  app.setGlobalPrefix(GLOBAL_PREFIX);
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalPipes(createValidationPipe());
  const swaggerConfig = new DocumentBuilder().setTitle('Tomato HRM API').setVersion('1.0').build();
  SwaggerModule.setup(SWAGGER_PATH, app, SwaggerModule.createDocument(app, swaggerConfig), { useGlobalPrefix: true });
  await app.listen(app.get<ConfigService<Env, true>>(ConfigService).get('HRM_API_PORT', { infer: true }));

  app.get(KafkaService).startConsumer(app, CDC_TOPICS);
}

void bootstrap();

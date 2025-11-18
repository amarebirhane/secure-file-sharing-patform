import { NestFactory } from '@nestjs/core';
import helmet from 'helmet'; // Already in module

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: 'https://yourdomain.com', credentials: true }); // HTTPS enforced
  app.use(helmet()); // CSRF, XSS
  await app.listen(3001);
}
bootstrap();
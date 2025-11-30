import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { UnifiedResponseInterceptor } from './Common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalInterceptors(new UnifiedResponseInterceptor());
  await app.listen(process.env.PORT ?? 5000, () => {
    console.log(`Application is running on port ${process.env.PORT || 5000}`);
  });
}
bootstrap();

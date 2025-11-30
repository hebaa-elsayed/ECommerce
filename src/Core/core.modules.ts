import { Module } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import { redisOptions } from './Config/redis.config';

@Module({
  imports: [CacheModule.registerAsync(redisOptions)],
  providers: [],
  exports: [],
})
export class CoreModule {}

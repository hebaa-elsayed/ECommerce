import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { LoggerMiddleware, TokenService } from '../Common';
import { UserModule } from 'src/User/user.module';
import { JwtService } from '@nestjs/jwt';
import { NodeMailerService } from 'src/Common/Service/node-mailer.service';

@Module({
  imports: [UserModule],
  controllers: [AuthController],
  providers: [AuthService, TokenService, JwtService, NodeMailerService],
})
export class AuthModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}

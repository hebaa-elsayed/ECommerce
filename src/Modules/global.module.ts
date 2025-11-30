import { Global, Module } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserModel } from 'src/DB/Models/user.model';
import { UserRepository } from 'src/DB/Repositories';
import { TokenService } from 'src/Common';

@Global()
@Module({
  imports: [UserModel],
  providers: [UserRepository, TokenService, JwtService],
  exports: [UserRepository, TokenService, JwtService],
})
export class GlobalModule {}

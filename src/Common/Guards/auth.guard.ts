import {
  CanActivate,
  ExecutionContext,
  Injectable,
  BadRequestException,
} from '@nestjs/common';
import { TokenService } from '../Service/token.service';
import { UserRepository } from 'src/DB/Repositories/user.repository';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly tokenService: TokenService,
    private readonly userRepository: UserRepository,
  ) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    const {
      headers: { authorization },
    } = request;
    if (!authorization) {
      throw new BadRequestException('Please login first');
    }
    const verifiedData = this.tokenService.verifyToken(authorization, {
      secret: process.env.JWT_ACCESS_SECRET as string,
    });

    const user = await this.userRepository.findOneDocument({
      _id: verifiedData.id,
    });
    if (!user) {
      throw new BadRequestException('User not found, Please sign up');
    }
    request.loggedInUser = { user, verifiedData };
    return true;
  }
}

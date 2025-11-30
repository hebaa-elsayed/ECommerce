import {
  createParamDecorator,
  ExecutionContext,
  applyDecorators,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';
import { RolesGuard, AuthGuard } from 'src/Common';

export const AuthUser = createParamDecorator((data, cxt: ExecutionContext) => {
  const req = cxt.switchToHttp().getRequest();
  return req.loggedInUser.user;
});

export const Roles = (roles: string[]) => SetMetadata('roles', roles);

export function Auth(roles: string[]) {
  return applyDecorators(Roles(roles), UseGuards(AuthGuard, RolesGuard));
}

import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UserType } from 'src/DB/Models/user.model';
import { AuthUser, Auth, SystemRole } from 'src/Common';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(@Body() body: object) {
    console.log(body);
    return await this.authService.register(body);
  }

  @Post('login')
  @HttpCode(200)
  async login(@Body() body: object) {
    return await this.authService.login(body);
  }

  @Get('profile')
  @Auth([SystemRole.USER])
  Profile(@AuthUser() user: Partial<UserType>) {
    return user;
  }

  @Post('confirm-email')
  @HttpCode(200)
  async confirmEmail(@Body('email') email: string, @Body('otp') otp: string) {
    return await this.authService.confirmEmail(email, otp);
  }

  @Post('forgot-password')
  @HttpCode(200)
  async forgotPassword(@Body('email') email: string) {
    return await this.authService.forgotPassword(email);
  }

  @Post('reset-password')
  @HttpCode(200)
  async resetPassword(
    @Body('email') email: string,
    @Body('otp') otp: string,
    @Body('newPassword') newPassword: string,
  ) {
    return await this.authService.resetPassword(email, otp, newPassword);
  }

  @Post('login-with-google')
  @HttpCode(200)
  async loginWithGoogle(@Body('idToken') idToken: string) {
    return await this.authService.loginOrSignUpWithGoogle(idToken);
  }
}

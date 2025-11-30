import {
  Injectable,
  ConflictException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { UserType } from 'src/DB/Models/user.model';
import { UserRepository } from 'src/DB/Repositories/user.repository';
import { encrypt, generateHash, compareHash, TokenService } from 'src/Common';
import { NodeMailerService } from 'src/Common/Service/node-mailer.service';
import { OAuth2Client } from 'google-auth-library';

@Injectable()
export class AuthService {
  private client: OAuth2Client;

  constructor(
    private readonly userRepository: UserRepository,
    private readonly tokenService: TokenService,
    private readonly nodeMailerService: NodeMailerService,
  ) {
    this.client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
  }

  private generateOtp(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  async register(body: object) {
    const {
      firstName,
      lastName,
      email,
      password,
      age,
      phoneNumber,
      gender,
    }: Partial<UserType> = body;

    const isEmailExist = await this.userRepository.findOneDocument({
      email,
    });
    if (isEmailExist) {
      throw new ConflictException('Email already exists');
    }

    const hashedPassword = generateHash(password as string);
    const encryptedPhoneNumber = encrypt(phoneNumber as string);

    const otp = this.generateOtp();

    const user = this.userRepository.createDocument({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      age,
      phoneNumber: encryptedPhoneNumber,
      gender,
      otp,
      otpExpiresAt: new Date(Date.now() + 60 * 60 * 1000),
    });
    await this.nodeMailerService.sendOtp(email as string, otp);
    return user;
  }

  async login(body: object) {
    const { email, password }: Partial<UserType> = body;
    const user = await this.userRepository.findOneDocument({ email });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    const isPasswordMatch = compareHash(password as string, user.password);
    if (!isPasswordMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const accessToken = this.tokenService.generateToken(
      { id: user._id },
      { secret: process.env.JWT_ACCESS_SECRET, expiresIn: '30d' },
    );
    const refreshToken = this.tokenService.generateToken(
      { id: user._id },
      { secret: process.env.JWT_REFRESH_SECRET, expiresIn: '30d' },
    );
    return { accessToken, refreshToken };
  }

  async confirmEmail(email: string, otp: string) {
    const user = await this.userRepository.findOneDocument({ email });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    if (user.otp !== otp) {
      throw new ConflictException('Invalid OTP');
    }
    if (!user.otpExpiresAt || user.otpExpiresAt < new Date()) {
      throw new ConflictException('OTP expired');
    }
    await this.userRepository.updateDocument(user._id, {
      isConfirmed: true,
      otp: null,
      otpExpiresAt: null,
    });
    return { message: 'Email confirmed successfully' };
  }

  async forgotPassword(email: string) {
    const user = await this.userRepository.findOneDocument({ email });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    const otp = this.generateOtp();
    await this.userRepository.updateDocument(user._id, {
      otp,
      otpExpiresAt: new Date(Date.now() + 60 * 60 * 1000),
    });
    await this.nodeMailerService.sendOtp(email, otp);
    return { message: 'OTP sent to your email' };
  }

  async resetPassword(email: string, otp: string, newPassword: string) {
    const user = await this.userRepository.findOneDocument({ email });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    if (user.otp !== otp) {
      throw new ConflictException('Invalid OTP');
    }
    if (!user.otpExpiresAt || user.otpExpiresAt < new Date()) {
      throw new ConflictException('OTP expired');
    }
    const hashedPassword = generateHash(newPassword);
    await this.userRepository.updateDocument(user._id, {
      password: hashedPassword,
      otp: null,
      otpExpiresAt: null,
    });
    return { message: 'Password reset successfully' };
  }

  async loginOrSignUpWithGoogle(idToken: string) {
    const ticket = await this.client.verifyIdToken({
      idToken,
      // audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    if (!payload) {
      throw new NotFoundException('Invalid token');
    }

    const { email, given_name, family_name } = payload;

    let user = await this.userRepository.findOneDocument({
      email,
    });
    if (!user) {
      user = await this.userRepository.createDocument({
        email,
        firstName: given_name,
        lastName: family_name,
        password: generateHash(Math.random().toString(36)),
        isConfirmed: true,
      });
    }
    const accessToken = this.tokenService.generateToken(
      { id: user._id },
      { secret: process.env.JWT_ACCESS_SECRET, expiresIn: '30d' },
    );
    const refreshToken = this.tokenService.generateToken(
      { id: user._id },
      { secret: process.env.JWT_REFRESH_SECRET, expiresIn: '30d' },
    );
    return { user, accessToken, refreshToken };
  }
}

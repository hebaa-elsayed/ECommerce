import {
  Controller,
  Post,
  Body,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { BrandService } from './brand.service';
import { UserType } from 'src/DB/Models/user.model';
import { AuthUser, multerConfig, Auth, SystemRole } from 'src/Common';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('brand')
export class BrandController {
  constructor(private readonly brandService: BrandService) {}

  @Post('add')
  @Auth([SystemRole.ADMIN])
  @UseInterceptors(FileInterceptor('logo', multerConfig))
  async addBrand(
    @Body() body: object,
    @AuthUser() user: Partial<UserType>,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return await this.brandService.addBrand(body, user, file);
  }
}

import { Controller, Post, Body, UseInterceptors, Get } from '@nestjs/common';
import { CategoryService } from './category.service';
import { Auth, AuthUser, SystemRole, multerConfig } from 'src/Common';
import { UserType } from 'src/DB/Models/user.model';
import { FileInterceptor } from '@nestjs/platform-express';
import { UploadedFile } from '@nestjs/common';
import { Types } from 'mongoose';

@Controller('category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Post('add')
  @Auth([SystemRole.ADMIN])
  @UseInterceptors(FileInterceptor('logo', multerConfig))
  async addCategory(
    @Body('name') name: string,
    @Body('brands') brands: Types.ObjectId[],
    @AuthUser() user: Partial<UserType>,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return await this.categoryService.addCategory(name, brands, user, file);
  }

  @Get('list')
  async listAllCategories() {
    return this.categoryService.listAllCategories();
  }
}

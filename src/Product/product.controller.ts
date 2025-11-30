import {
  Controller,
  Post,
  Body,
  UseInterceptors,
  UploadedFiles,
  Get,
  Query,
} from '@nestjs/common';
import { ProductService } from './product.service';
import { Auth, AuthUser, multerConfig, SystemRole } from 'src/Common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { UserType } from 'src/DB/Models';

@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post('add')
  @Auth([SystemRole.ADMIN])
  @UseInterceptors(FilesInterceptor('images', 4, multerConfig))
  create(
    @Body() body: object,
    @AuthUser() user: Partial<UserType>,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    return this.productService.create(body, user, files);
  }

  @Get('all')
  listAllProducts(@Query() query: object) {
    return this.productService.listAllProducts(query);
  }
}

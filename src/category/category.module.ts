import { Module } from '@nestjs/common';
import { CategoryModel } from 'src/DB/Models';
import { CategoryController } from './category.controller';
import { CategoryService } from './category.service';
import { CategoryRepository, BrandRepository } from 'src/DB/Repositories';
import { S3ClientService } from 'src/Common';
import { BrandModel } from 'src/DB/Models';

@Module({
  imports: [CategoryModel, BrandModel],
  controllers: [CategoryController],
  providers: [
    CategoryService,
    CategoryRepository,
    S3ClientService,
    BrandRepository,
  ],
})
export class CategoryModule {}

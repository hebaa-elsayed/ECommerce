import { Module } from '@nestjs/common';
import { ProductController } from './product.controller';
import { ProductService } from './product.service';
import { CategoryModel, ProductModel } from 'src/DB/Models';
import { ProductRepository, CategoryRepository } from 'src/DB/Repositories';
import { S3ClientService } from 'src/Common';

@Module({
  imports: [CategoryModel, ProductModel],
  controllers: [ProductController],
  providers: [
    ProductService,
    CategoryRepository,
    ProductRepository,
    S3ClientService,
  ],
})
export class ProductModule {}

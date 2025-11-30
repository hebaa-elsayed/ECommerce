import { Module } from '@nestjs/common';
import { CartModel, ProductModel } from 'src/DB/Models';
import { CartController } from './cart.controller';
import { CartService } from './cart.service';
import { CartRepository, ProductRepository } from 'src/DB/Repositories';

@Module({
  imports: [CartModel, ProductModel],
  controllers: [CartController],
  providers: [CartService, CartRepository, ProductRepository],
})
export class CartModule {}

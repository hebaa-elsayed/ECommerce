import { OrderController } from './order.controller';
import { OrderService } from './order.service';
import {
  CartRepository,
  OrderRepository,
  ProductRepository,
} from '../DB/Repositories';
import { OrderModel, ProductModel, CartModel } from '../DB/Models';
import { Module } from '@nestjs/common';
import { CartService } from 'src/Cart/cart.service';
import { PaymentModule } from 'src/Payment/payment.module';
import { StripeService } from 'src/Payment/Services/stripe.service';

@Module({
  imports: [OrderModel, ProductModel, CartModel, PaymentModule],
  controllers: [OrderController],
  providers: [
    OrderService,
    OrderRepository,
    CartService,
    ProductRepository,
    CartRepository,
    StripeService,
  ],
  exports: [
    OrderService,
    OrderRepository,
    CartService,
    ProductRepository,
    CartRepository,
    StripeService,
  ],
})
export class OrderModule {}

import { Controller, Post, Body, Get } from '@nestjs/common';
import { OrderService } from './order.service';
import { Auth, AuthUser, SystemRole } from 'src/Common';
import { UserType } from 'src/DB/Models';
import { Types } from 'mongoose';

@Controller('order')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post('create')
  @Auth([SystemRole.USER])
  async createOrder(
    @AuthUser() authUser: Partial<UserType>,
    @Body() order: object,
  ) {
    return await this.orderService.createOrder({ user: authUser, order });
  }

  @Post('pay')
  @Auth([SystemRole.USER])
  async payOrder(
    @AuthUser() authUser: Partial<UserType>,
    @Body('orderId') orderId: string,
  ) {
    return await this.orderService.payOrder({ user: authUser, orderId });
  }

  @Post('webhook')
  webhook(@Body() body) {
    return this.orderService.webhook(body);
  }

  @Post('cancel')
  @Auth([SystemRole.USER])
  async cancelOrder(
    @AuthUser() authUser: Partial<UserType>,
    @Body('orderId') orderId: Types.ObjectId,
  ) {
    return await this.orderService.cancelOrder({
      user: authUser,
      orderId,
    });
  }

  @Get('list')
  @Auth([SystemRole.USER])
  async listOrders(@AuthUser() authUser: Partial<UserType>) {
    return await this.orderService.listOrders();
  }
}

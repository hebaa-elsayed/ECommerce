import {
  Controller,
  Post,
  Body,
  Patch,
  Param,
  Get,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { Auth, AuthUser, SystemRole } from 'src/Common';
import { UserType } from 'src/DB/Models/user.model';

@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Post('add-to-cart')
  @Auth([SystemRole.USER])
  async addToCart(
    @Body() body: object,
    @AuthUser() authUser: Partial<UserType>,
  ) {
    return await this.cartService.addToCart({ body, authUser });
  }

  @Patch('remove-from-cart')
  @Auth([SystemRole.USER])
  async removeFromCart(
    @Param('productId') productId: string,
    @AuthUser() authUser: Partial<UserType>,
  ) {
    return await this.cartService.removeFromCart({ productId, authUser });
  }

  @Get('get-cart')
  @Auth([SystemRole.USER])
  async getCart(@AuthUser() authUser: Partial<UserType>) {
    const cart = await this.cartService.getCart(authUser);
    if (!cart) return new NotFoundException('Cart not found');
    return cart;
  }

  @Patch('update-quantity/:productId')
  @Auth([SystemRole.USER])
  async updateCart(
    @Param('productId') productId: string,
    @Body('quantity') quantity: number,
    @AuthUser() authUser: Partial<UserType>,
  ) {
    if (quantity < 1)
      return new BadRequestException('Quantity must be greater than 0');
    return await this.cartService.updateProductQuantity({
      productId,
      quantity,
      authUser,
    });
  }
}

import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { ProductRepository, CartRepository } from '../DB/Repositories';
import { UserType } from 'src/DB/Models/user.model';

@Injectable()
export class CartService {
  constructor(
    private readonly cartRepository: CartRepository,
    private readonly productRepository: ProductRepository,
  ) {}

  async addToCart({ body, authUser }) {
    const { productId, quantity } = body;
    const userId = authUser._id;

    const product = await this.productRepository.findOneDocument({
      _id: productId,
    });
    if (!product) return new NotFoundException('Product not found');

    const cart = await this.cartRepository.findOneDocument({ userId });
    if (!cart) {
      return await this.cartRepository.createDocument({
        userId,
        products: [{ id: productId, finalPrice: product.finalPrice, quantity }],
      });
    }

    const productInCart = cart.products.find((product) =>
      product.id.equals(productId),
    );
    if (productInCart) throw new BadRequestException('Product already in cart');
    cart.products.push({
      id: productId,
      finalPrice: product.finalPrice,
      quantity,
    });
    return await cart.save();
  }

  async removeFromCart({ productId, authUser }) {
    const userId = authUser._id;

    const product = await this.productRepository.findOneDocument({
      _id: productId,
    });
    if (!product) return new NotFoundException('Product not found');

    const cart = await this.cartRepository.findOneDocument({
      userId,
      'products.id': productId,
    });
    if (!cart || !cart?.products?.length)
      return new NotFoundException('Cart not found');

    cart.products = cart.products.filter(
      (product) => !product.id.equals(productId),
    );
    return await cart.save();
  }

  async getCart(authUser: Partial<UserType>) {
    return await this.cartRepository.findOneDocument({
      userId: authUser._id,
    });
  }

  async updateProductQuantity({ productId, quantity, authUser }) {
    const userId = authUser._id;

    const product = await this.productRepository.findOneDocument({
      _id: productId,
    });
    if (!product) return new NotFoundException('Product not found');

    const cart = await this.cartRepository.findOneDocument({
      userId,
      'products.id': productId,
    });
    if (!cart || !cart?.products?.length)
      return new NotFoundException('Cart not found');

    cart.products.find((product) => {
      if (product.id.equals(productId)) {
        product.quantity = quantity;
        product.finalPrice = product.finalPrice * quantity;
        return product;
      }
    });
    return await cart.save();
  }
}

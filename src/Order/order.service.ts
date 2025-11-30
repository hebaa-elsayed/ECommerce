import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { OrderRepository } from '../DB/Repositories';
import { CartService } from 'src/Cart/cart.service';
import { Types } from 'mongoose';
import { UserType } from 'src/DB/Models';
import { orderStatusEnum } from 'src/Common';
import { StripeService } from 'src/Payment/Services/stripe.service';

@Injectable()
export class OrderService {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly cartService: CartService,
    private readonly stripeService: StripeService,
  ) {}

  async createOrder({ user, order }) {
    const cart = await this.cartService.getCart(user);
    if (!cart) return new NotFoundException('Cart not found');
    return await this.orderRepository.createOrder({
      userId: user._id.toString(),
      cart,
      ...order,
    });
  }

  async cancelOrder({
    user,
    orderId,
  }: {
    user: Partial<UserType>;
    orderId: Types.ObjectId;
  }) {
    const order = await this.orderRepository.findOneDocument(
      {
        userId: user._id,
        _id: orderId,
      },
      {},
      {
        populate: [
          {
            path: 'cartId',
            select: 'products',
            populate: {
              path: 'products.id',
              select: 'title finalPrice images',
            },
          },
        ],
      },
    );
    if (!order) return new NotFoundException('Order not found');

    if (!['pending', 'paid', 'placed'].includes(order.orderStatus)) {
      throw new BadRequestException('Order is not placed to be cancelled');
    }

    const timeDiff = new Date().getTime() - order['createdAt'].getTime();
    const diffInDays = timeDiff / (1000 * 60 * 60 * 24);
    if (diffInDays > 1)
      throw new BadRequestException('Order can only be cancelled within 1 day');

    await this.orderRepository.updateDocument(
      { _id: orderId, userId: user._id },
      {
        orderStatus: 'cancelled',
        orderChanges: { cancelledAt: new Date(), cancelledBy: user._id },
      },
    );
    if (order?.paymentMethod === 'card') {
      const refund = await this.stripeService.refundPayment(
        order.paymentIntentId,
        'requested_by_customer',
      );
      await this.orderRepository.updateDocument(
        { _id: orderId, userId: user._id },
        {
          orderStatus: 'refunded',
          orderChanges: { refundedAt: new Date(), refundedBy: user._id },
        },
      );
    }
    return 'Order cancelled if you pay with card please check your bank account for refund';
  }

  async listOrders() {
    return await this.orderRepository.findDocuments({});
  }

  async payOrder({ orderId, user }) {
    const order = await this.orderRepository.findOneDocument(
      {
        userId: user._id,
        _id: orderId,
        orderStatus: orderStatusEnum.PENDING,
      },
      {},
      {
        populate: [
          {
            path: 'cartId',
            select: 'products',
            populate: {
              path: 'products.id',
              select: 'title finalPrice images',
            },
          },
        ],
      },
    );
    if (!order) return new NotFoundException('Order not found');

    const line_items = order.cartId['products'].map((product) => ({
      price_data: {
        currency: 'EGP',
        product_data: {
          name: product.id.title,
          images: product.id.images,
        },
        unit_amount: product.id.finalPrice * 100,
      },
      quantity: product.quantity,
    }));

    const testCoupon = await this.stripeService.createCoupon({
      name: 'White-Friday',
      percent_off: 10,
    });

    return this.stripeService.createCheckoutSession({
      line_items,
      customer_email: user.email,
      metadata: { orderId: order._id.toString() },
      discounts: [{ coupon: testCoupon.id }],
    });
  }

  async webhook(body) {
    const orderId = body.data.object.metadata.orderId;
    const paymentIntentId = body.data.object.payment_intent;

    await this.orderRepository.updateDocument(
      { _id: orderId },
      {
        orderStatus: orderStatusEnum.PLACED,
        orderChanges: { placedAt: new Date() },
        paymentIntentId,
      },
    );
  }

  async getOrders() {
    return await this.orderRepository.findDocuments({});
  }
}

import { Injectable } from '@nestjs/common';
import { Model } from 'mongoose';
import { OrderType, Order } from '../Models/order.model';
import { BaseRepository } from './base.repository';
import { InjectModel } from '@nestjs/mongoose';
import { ProductRepository } from './product.repository';
import { Types } from 'mongoose';

@Injectable()
export class OrderRepository extends BaseRepository<OrderType> {
  constructor(
    @InjectModel(Order.name)
    private readonly OrderModel: Model<OrderType>,
    private readonly ProductRepository: ProductRepository,
  ) {
    super(OrderModel);
  }

  async createOrder(data) {
    const total = data.cart.subTotal;

    const order = new this.OrderModel({
      userId: Types.ObjectId.createFromHexString(data.userId),
      cartId: data.cart._id,
      total,
      address: data.address,
      phone: data.phone,
      orderStatus: 'pending',
      paymentMethod: data.paymentMethod,
    });

    if (data.arriveAt) order.arriveAt = data.arriveAt;
    if (data.paymentMethod == 'cash') order.orderStatus = 'placed';

    const newOrder = await order.save();

    this.ProductRepository.decrementStock(data.cart);

    return newOrder;
  }
}

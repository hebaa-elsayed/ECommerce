import { Prop, Schema, SchemaFactory, MongooseModule } from '@nestjs/mongoose';
import { Types, HydratedDocument } from 'mongoose';
import { User } from './user.model';
import { Cart } from './cart.model';
import { orderStatusEnum, paymentMethodEnum } from 'src/Common';

@Schema({ timestamps: true })
export class Order {
  @Prop({ type: Types.ObjectId, ref: User.name, required: true })
  userId: string;

  @Prop({ type: Types.ObjectId, ref: Cart.name, required: true })
  cartId: string;

  @Prop({ type: Date, default: Date.now() + 3 * 24 * 60 * 60 * 1000 })
  arriveAt: Date;

  @Prop({ type: Number })
  total: number;

  @Prop({ type: String, required: true })
  address: string;

  @Prop({ type: String, required: true })
  phone: string;

  @Prop({ type: String, enum: orderStatusEnum })
  orderStatus: string;

  @Prop({ type: String, enum: paymentMethodEnum })
  paymentMethod: string;

  @Prop({ type: String })
  paymentIntentId: string;

  @Prop({
    type: {
      paidAt: Date,
      deliveredAt: Date,
      deliveredBy: { type: Types.ObjectId, ref: User.name },
      cancelledAt: Date,
      cancelledBy: { type: Types.ObjectId, ref: User.name },
      refundedAt: Date,
      refundedBy: { type: Types.ObjectId, ref: User.name },
    },
  })
  orderChanges: object;
}

export const OrderSchema = SchemaFactory.createForClass(Order);

export const OrderModel = MongooseModule.forFeature([
  { name: Order.name, schema: OrderSchema },
]);

export type OrderType = HydratedDocument<Order> & Document;

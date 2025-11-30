import { Field, ID, ObjectType, registerEnumType } from '@nestjs/graphql';
import { Types } from 'mongoose';
import { paymentMethodEnum, orderStatusEnum } from 'src/Common';
import { OrderType } from 'src/DB/Models';

registerEnumType(paymentMethodEnum, { name: 'paymentMethodEnum' });
registerEnumType(orderStatusEnum, { name: 'orderStatusEnum' });

@ObjectType()
export class OrderObject implements Partial<OrderType> {
  @Field(() => ID, { nullable: false })
  _id: Types.ObjectId;
  @Field(() => ID, { nullable: false })
  userId: string;
  @Field(() => ID, { nullable: true })
  cartId?: string;
  // orderChanges?: any;
  @Field(() => String, { nullable: true })
  paymentIntentId?: string;
  @Field(() => String, { nullable: false })
  address?: string;
  @Field(() => String, { nullable: false })
  phone?: string;
  @Field(() => Number, { nullable: false })
  totalAmount?: number;
  @Field(() => orderStatusEnum, { nullable: false })
  orderStatus?: string;
  @Field(() => paymentMethodEnum, { nullable: false })
  paymentMethod?: string;
}

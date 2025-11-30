import { Query, Resolver } from '@nestjs/graphql';
import { OrderService } from 'src/Order/order.service';
import { OrderObject } from '../Types/order.types';

@Resolver()
export class OrderResolver {
  constructor(private orderService: OrderService) {}

  @Query(() => String, { name: 'RootQueryResolver', description: 'Test Query' })
  RootQueryResolver() {
    return 'Hello World';
  }

  @Query(() => [OrderObject], {
    name: 'ListOrders',
    description: 'List all orders',
  })
  ListOrders() {
    return this.orderService.getOrders();
  }
}

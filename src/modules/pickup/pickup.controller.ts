//src/modules/pickup/pickup.controller.ts
import {
  Controller,
  Get,
  Post,
  Param,
  NotFoundException,
} from '@nestjs/common';
import { OrderService } from '../order/order.service';

@Controller('pickup')
export class PickupController {
  constructor(private readonly orders: OrderService) {}

  // Show ready orders
  @Get('ready')
  ready() {
    return this.orders.getReadyOrders();
  }

  // ✅ Manual pickup
  @Post(':orderId/pick')
  pick(@Param('orderId') orderId: string) {
    const readyOrders = this.orders.getReadyOrders();
    const order = readyOrders.find((o) => o.id === orderId);

    if (!order) {
      throw new NotFoundException('Order not ready or not found');
    }

    this.orders.markDelivered(orderId);
    return { message: 'order picked up', orderId };
  }
}

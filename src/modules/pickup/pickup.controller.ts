//src/modules/pickup/pickup.controller.ts
import { Controller, Get, Post, Param } from '@nestjs/common';
import { OrderService } from '../order/order.service';

@Controller('pickup')
export class PickupController {
  constructor(private readonly orderService: OrderService) {}

  @Get('ready')
  ready() {
    return this.orderService.getReadyOrders();
  }

  @Post(':orderId/pick')
  pick(@Param('orderId') orderId: string) {
    this.orderService.markDelivered(orderId);
    return { message: 'picked', orderId };
  }
}

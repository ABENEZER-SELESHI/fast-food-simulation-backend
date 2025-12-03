//src/modules/order/order.controller.ts
import { Controller, Get, Post, Body, Delete } from '@nestjs/common';
import { OrderService } from './order.service';

@Controller('orders')
export class OrderController {
  constructor(private readonly svc: OrderService) {}

  @Post()
  createManual() {
    const o = this.svc.createOrder(null);
    return o;
  }

  @Get()
  all() {
    return this.svc.getAll();
  }

  @Get('queue')
  queue() {
    return this.svc.getQueue();
  }

  @Get('ready')
  ready() {
    return this.svc.getReadyOrders();
  }

  @Delete('reset')
  reset() {
    this.svc.reset();
    return { message: 'orders reset' };
  }
}

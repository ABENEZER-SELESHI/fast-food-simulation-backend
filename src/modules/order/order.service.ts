//src/modules/order/order.service.ts
import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { Order } from './entities/order.entity';
import { EventBusService } from '../events/event-bus.service';

@Injectable()
export class OrderService {
  private orders: Order[] = [];
  private nextTicket = 1;

  constructor(private readonly events: EventBusService) {}

  createOrder(customerId: string | null): Order {
    const order = new Order(uuidv4(), this.nextTicket++, customerId);
    this.orders.push(order);
    this.events.emit('order.created', order);
    return order;
  }

  startPreparing(orderId: string) {
    const order = this.orders.find((o) => o.id === orderId);
    if (order) {
      order.status = 'preparing';
      this.events.emit('order.preparing', order);
    }
  }

  markReady(orderId: string) {
    const order = this.orders.find((o) => o.id === orderId);
    if (order) {
      order.status = 'ready';
      order.preparedAt = Date.now();
      this.events.emit('order.ready', order);
    }
  }

  markDelivered(orderId: string) {
    const order = this.orders.find((o) => o.id === orderId);
    if (order) {
      order.status = 'delivered';
      order.deliveredAt = Date.now();
      this.events.emit('order.delivered', order);
    }
  }

  getQueue() {
    return this.orders.filter((o) => o.status === 'preparing');
  }

  getReadyOrders() {
    return this.orders.filter((o) => o.status === 'ready');
  }

  getAll() {
    return [...this.orders];
  }

  reset() {
    this.orders = [];
    this.nextTicket = 1;
    this.events.emit('orders.reset', {});
  }
}

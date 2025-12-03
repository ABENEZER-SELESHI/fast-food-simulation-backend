import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { Order } from './entities/order.entity';
import { EventBusService } from '../events/event-bus.service';

@Injectable()
export class OrderService {
  private orders: Order[] = [];
  private nextTicket = 1;

  constructor(private readonly events: EventBusService) {}

  createOrder(customerId: string | null = null): Order {
    const o = new Order(uuidv4(), this.nextTicket++, customerId);
    this.orders.push(o);
    this.events.emit('order.created', o);
    return o;
  }

  startPreparing(orderId: string) {
    const o = this.orders.find((x) => x.id === orderId);
    if (o) {
      o.status = 'preparing';
      this.events.emit('order.preparing', o);
    }
  }

  markReady(orderId: string) {
    const o = this.orders.find((x) => x.id === orderId);
    if (o) {
      o.status = 'ready';
      o.preparedAt = Date.now();
      this.events.emit('order.ready', o);
    }
  }

  markDelivered(orderId: string) {
    const o = this.orders.find((x) => x.id === orderId);
    if (o) {
      o.status = 'delivered';
      o.deliveredAt = Date.now();
      this.events.emit('order.delivered', o);
    }
  }

  getQueue() {
    return this.orders.filter(
      (o) => o.status === 'created' || o.status === 'preparing',
    );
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

import { Injectable } from '@nestjs/common';
import { Customer } from './entities/customer.entity';
import { v4 as uuidv4 } from 'uuid';
import { EventBusService } from '../events/event-bus.service';

@Injectable()
export class CustomerService {
  private customers: Customer[] = [];

  constructor(private readonly events: EventBusService) {}

  createCustomer(): Customer {
    const c = new Customer(uuidv4(), Date.now());
    this.customers.push(c);
    this.events.emit('customer.created', c);
    return c;
  }

  getWaitingCount(): number {
    return this.customers.filter((c) => c.status === 'waiting').length;
  }

  getAll(): Customer[] {
    return [...this.customers];
  }

  setStatus(customerId: string, status: Customer['status']) {
    const c = this.customers.find((x) => x.id === customerId);
    if (c) {
      c.status = status;
      this.events.emit('customer.status.changed', { customerId, status });
    }
  }

  associateOrder(customerId: string, orderId: string) {
    const c = this.customers.find((x) => x.id === customerId);
    if (c) {
      c.orderId = orderId;
      c.status = 'ordered';
      this.events.emit('customer.order.associated', { customerId, orderId });
    }
  }

  markPickedUpByOrder(orderId: string) {
    const c = this.customers.find((x) => x.orderId === orderId);
    if (c) {
      c.status = 'picked_up';
      this.events.emit('customer.picked_up', { orderId, customerId: c.id });
    }
  }

  reset() {
    this.customers = [];
    this.events.emit('customers.reset', {});
  }
}

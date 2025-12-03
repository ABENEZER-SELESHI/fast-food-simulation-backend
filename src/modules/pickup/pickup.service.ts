import { Injectable } from '@nestjs/common';
import { EventBusService } from '../events/event-bus.service';
import { OrderService } from '../order/order.service';
import { CustomerService } from '../customer/customer.service';

@Injectable()
export class PickupService {
  constructor(private readonly events: EventBusService) {}

  // For now pickup logic handled by simulation service.
}

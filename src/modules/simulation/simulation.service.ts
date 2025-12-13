//src/modules/simulation/simulation.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { TimerManager } from '../../utils/timer-manager';
import { EventBusService } from '../events/event-bus.service';
import { CustomerService } from '../customer/customer.service';
import { OrderService } from '../order/order.service';
import { StartSimulationDto } from './dto/start-simulation.dto';

@Injectable()
export class SimulationService {
  private readonly logger = new Logger(SimulationService.name);
  private timer = new TimerManager();
  private running = false;

  private customerArrivalInterval = 2000;
  private orderFulfillmentInterval = 5000;
  private orderTakerTime = 0;
  private runtimeLimitMs = 0;
  private runtimeTimeoutRef: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private readonly events: EventBusService,
    private readonly customers: CustomerService,
    private readonly orders: OrderService,
  ) {}

  start(config: StartSimulationDto) {
    if (this.running) {
      return { message: 'already running' };
    }

    this.customerArrivalInterval = config.customerArrivalInterval;
    this.orderFulfillmentInterval = config.orderFulfillmentInterval;
    this.orderTakerTime = config.orderTakerTime || 0;
    this.runtimeLimitMs = config.runtimeLimitMs || 0;

    this.running = true;
    this.events.emit('simulation.state', this.getState());

    // Customer arrivals
    this.timer.createInterval(() => {
      const customer = this.customers.createCustomer();
      this.events.emit('simulation.state', this.getState());
      this.handleOrderTaker(customer.id);
    }, this.customerArrivalInterval);

    // Cook processing
    this.timer.createInterval(() => {
      this.handleCookTick();
    }, this.orderFulfillmentInterval);

    if (this.runtimeLimitMs > 0) {
      this.runtimeTimeoutRef = setTimeout(
        () => this.stop(),
        this.runtimeLimitMs,
      );
    }

    this.logger.log('simulation started');
    return { message: 'simulation started', state: this.getState() };
  }

  stop() {
    if (!this.running) return { message: 'not running' };

    this.timer.clearAll();
    if (this.runtimeTimeoutRef) {
      clearTimeout(this.runtimeTimeoutRef);
      this.runtimeTimeoutRef = null;
    }

    this.running = false;
    this.events.emit('simulation.state', this.getState());
    this.logger.log('simulation stopped');

    return { message: 'stopped', state: this.getState() };
  }

  getState() {
    return {
      isRunning: this.running,
      waitingCustomers: this.customers.getWaitingCount(),
      waitingOrders: this.orders.getQueue().length,
      readyOrders: this.orders.getReadyOrders().length,
    };
  }

  private handleOrderTaker(customerId: string) {
    this.customers.setStatus(customerId, 'ordering');

    if (this.orderTakerTime > 0) {
      this.timer.createTimeout(() => {
        this.createOrder(customerId);
      }, this.orderTakerTime);
    } else {
      this.createOrder(customerId);
    }
  }

  private createOrder(customerId: string) {
    const order = this.orders.createOrder(customerId);
    this.customers.associateOrder(customerId, order.id);
    this.orders.startPreparing(order.id);
    this.events.emit('simulation.state', this.getState());
  }

  // ✅ Cook ONLY moves order to READY
  private handleCookTick() {
    const queue = this.orders.getQueue();

    if (queue.length === 0) return;

    const order = queue[0];
    this.orders.markReady(order.id);

    this.events.emit('order.prepared-by-cook', order);
    this.events.emit('simulation.state', this.getState());
  }
}

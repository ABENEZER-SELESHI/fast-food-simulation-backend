import { Injectable, Logger } from '@nestjs/common';
import { TimerManager } from '../../utils/timer-manager';
import { EventBusService } from '../events/event-bus.service';
import { CustomerService } from '../customer/customer.service';
import { OrderService } from '../order/order.service';
import { StartSimulationDto } from './dto/start-simulation.dto';
import { v4 as uuidv4 } from 'uuid';

/**
 * SimulationService
 *
 * Orchestrates customer arrivals, order creation (order taker), cook preparation,
 * and server delivery. Uses TimerManager to manage intervals and EventBus to emit events.
 *
 * Key simulation concepts:
 * - Customers arrive at fixed interval.
 * - Order creation may take orderTakerTime (optional).
 * - Cook prepares orders at fixed fulfillment interval.
 * - Server delivers ready orders with serverDeliveryTime (optional).
 *
 * All data stored in-memory.
 */

@Injectable()
export class SimulationService {
  private readonly logger = new Logger(SimulationService.name);
  private timer = new TimerManager();
  private running = false;

  // configuration and runtime
  private customerArrivalInterval = 2000;
  private orderFulfillmentInterval = 5000;
  private orderTakerTime = 0;
  private serverDeliveryTime = 0;
  private runtimeLimitMs = 0;
  private runtimeTimeoutRef: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private events: EventBusService,
    private customers: CustomerService,
    private orders: OrderService,
  ) {}

  start(config: StartSimulationDto) {
    if (this.running) {
      return { message: 'already running' };
    }

    // set config
    this.customerArrivalInterval = config.customerArrivalInterval;
    this.orderFulfillmentInterval = config.orderFulfillmentInterval;
    this.orderTakerTime = config.orderTakerTime || 0;
    this.serverDeliveryTime = config.serverDeliveryTime || 0;
    this.runtimeLimitMs = config.runtimeLimitMs || 0;

    this.running = true;
    this.events.emit('simulation.state', this.getState());

    // Start customer generator
    this.timer.createInterval(() => {
      const c = this.customers.createCustomer();
      this.events.emit('simulation.state', this.getState());
      // Immediately try to take order (Order Taker)
      this.handleOrderTaker(c.id);
    }, this.customerArrivalInterval);

    // Start cook interval
    this.timer.createInterval(() => {
      this.handleCookTick();
    }, this.orderFulfillmentInterval);

    // optional runtime limit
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
      customerArrivalInterval: this.customerArrivalInterval,
      orderFulfillmentInterval: this.orderFulfillmentInterval,
      orderTakerTime: this.orderTakerTime,
      serverDeliveryTime: this.serverDeliveryTime,
      waitingCustomers: this.customers.getWaitingCount(),
      waitingOrders: this.orders.getQueue().length,
      readyOrders: this.orders.getReadyOrders().length,
    };
  }

  private handleOrderTaker(customerId: string) {
    // mark ordering
    this.customers.setStatus(customerId, 'ordering');

    // Simulate order taker time using timeout
    if (this.orderTakerTime > 0) {
      this.timer.createTimeout(() => {
        this.createOrderForCustomer(customerId);
      }, this.orderTakerTime);
    } else {
      // immediate
      this.createOrderForCustomer(customerId);
    }
  }

  private createOrderForCustomer(customerId: string) {
    const order = this.orders.createOrder(customerId);
    this.customers.associateOrder(customerId, order.id);
    // mark preparing immediately — actual "cook" will process at cook ticks
    this.orders.startPreparing(order.id);
    this.events.emit('simulation.state', this.getState());
  }

  // cook tick: completes one order from preparing/created queue and moves it to ready
  private handleCookTick() {
    const queue = this.orders
      .getQueue()
      .filter((o) => o.status === 'preparing' || o.status === 'created');
    if (queue.length === 0) {
      return;
    }
    // Take first
    const order = queue[0];
    // Simulate cook preparing and marking ready
    this.orders.markReady(order.id);
    this.events.emit('order.prepared-by-cook', order);
    // After order becomes ready, schedule server delivery after serverDeliveryTime
    if (this.serverDeliveryTime > 0) {
      this.timer.createTimeout(
        () => this.handleServerDelivery(order.id),
        this.serverDeliveryTime,
      );
    } else {
      this.handleServerDelivery(order.id);
    }
    this.events.emit('simulation.state', this.getState());
  }

  private handleServerDelivery(orderId: string) {
    // Server "announces" ready and marks delivered, then customer picks up
    this.orders.markDelivered(orderId);
    // notify customer
    this.customers.markPickedUpByOrder(orderId);
    this.events.emit('simulation.state', this.getState());
  }
}

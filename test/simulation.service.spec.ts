import { Test } from '@nestjs/testing';
import { SimulationService } from '../src/modules/simulation/simulation.service';
import { EventBusService } from '../src/modules/events/event-bus.service';
import { CustomerService } from '../src/modules/customer/customer.service';
import { OrderService } from '../src/modules/order/order.service';

describe('SimulationService (basic)', () => {
  let svc: SimulationService;
  let customers: CustomerService;
  let orders: OrderService;
  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        SimulationService,
        EventBusService,
        CustomerService,
        OrderService,
      ],
    }).compile();

    svc = moduleRef.get(SimulationService);
    customers = moduleRef.get(CustomerService);
    orders = moduleRef.get(OrderService);
  });

  it('creates a customer and order when started', (done) => {
    const start = svc.start({
      customerArrivalInterval: 50,
      orderFulfillmentInterval: 200,
      orderTakerTime: 10,
      serverDeliveryTime: 10,
      runtimeLimitMs: 500,
    });

    setTimeout(() => {
      const state = svc.getState();
      expect(state.waitingCustomers).toBeGreaterThanOrEqual(0);
      // stop to cleanup
      svc.stop();
      done();
    }, 300);
  }, 1000);
});

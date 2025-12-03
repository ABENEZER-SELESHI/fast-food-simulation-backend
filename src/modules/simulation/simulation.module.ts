import { Module } from '@nestjs/common';
import { SimulationService } from './simulation.service';
import { SimulationController } from './simulation.controller';
import { EventsModule } from '../events/events.module';
import { CustomerModule } from '../customer/customer.module';
import { OrderModule } from '../order/order.module';
import { PickupModule } from '../pickup/pickup.module';
import { WebsocketModule } from '../websocket/websocket.module';

@Module({
  imports: [
    EventsModule,
    CustomerModule,
    OrderModule,
    PickupModule,
    WebsocketModule,
  ],
  providers: [SimulationService],
  controllers: [SimulationController],
  exports: [SimulationService],
})
export class SimulationModule {}

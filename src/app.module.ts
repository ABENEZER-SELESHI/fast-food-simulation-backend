//src/app.module.ts
import { Module } from '@nestjs/common';
import { SimulationModule } from './modules/simulation/simulation.module';
import { CustomerModule } from './modules/customer/customer.module';
import { OrderModule } from './modules/order/order.module';
import { PickupModule } from './modules/pickup/pickup.module';
import { EventsModule } from './modules/events/events.module';
import { WebsocketModule } from './modules/websocket/websocket.module';

@Module({
  imports: [
    EventsModule,
    WebsocketModule,
    SimulationModule,
    CustomerModule,
    OrderModule,
    PickupModule,
  ],
})
export class AppModule {}

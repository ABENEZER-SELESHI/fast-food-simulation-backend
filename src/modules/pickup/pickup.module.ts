//src/modules/order/order.module.ts
import { Module } from '@nestjs/common';
import { PickupService } from './pickup.service';
import { PickupController } from './pickup.controller';
import { EventsModule } from '../events/events.module';
import { OrderModule } from '../order/order.module'; // <-- ADD THIS

@Module({
  imports: [EventsModule, OrderModule], // <-- ADD HERE
  providers: [PickupService],
  controllers: [PickupController],
  exports: [PickupService],
})
export class PickupModule {}

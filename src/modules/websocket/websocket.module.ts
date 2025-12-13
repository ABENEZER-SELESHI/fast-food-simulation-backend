//src/modules/websocket/websocket.module.ts
import { Module } from '@nestjs/common';
import { WebsocketGateway } from './websocket.gateway';
import { EventsModule } from '../events/events.module';

@Module({
  imports: [EventsModule],
  providers: [WebsocketGateway],
  exports: [],
})
export class WebsocketModule {}

//src/modules/websocket/websocket.gateway.ts
import { Logger } from '@nestjs/common';
import { OnModuleInit } from '@nestjs/common';
import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { EventBusService } from '../events/event-bus.service';

@WebSocketGateway({ cors: { origin: '*' } })
export class WebsocketGateway implements OnModuleInit {
  private readonly logger = new Logger(WebsocketGateway.name);

  @WebSocketServer()
  server: Server;

  constructor(private readonly events: EventBusService) {}

  onModuleInit() {
    // subscribe to event bus and forward to ws clients
    this.events.onAny((event: string, payload: any) => {
      // EventEmitter2 passes event as first arg; to normalize:
      // In onAny callback signature, 'this' is emitter, args vary. We'll listen specific events instead.
    });

    // subscribe to many known events
    const known = [
      'customer.created',
      'customer.status.changed',
      'order.created',
      'order.preparing',
      'order.ready',
      'order.delivered',
      'simulation.state',
    ];

    known.forEach((e) => {
      this.events.on(e, (payload) => {
        try {
          this.server.emit(e, payload);
        } catch (err) {
          this.logger.error('WS emit error', err);
        }
      });
    });

    this.logger.log('WebsocketGateway initialized and subscribed to event bus');
  }
}

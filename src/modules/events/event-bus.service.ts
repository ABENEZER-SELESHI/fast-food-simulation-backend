import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { EventEmitter2 } from 'eventemitter2';

@Injectable()
export class EventBusService implements OnModuleDestroy {
  private emitter = new EventEmitter2({ wildcard: true });

  emit(event: string, payload?: any) {
    this.emitter.emit(event, payload);
  }

  on(event: string, handler: (...args: any[]) => void) {
    this.emitter.on(event, handler);
    return () => this.emitter.off(event, handler);
  }

  once(event: string, handler: (...args: any[]) => void) {
    this.emitter.once(event, handler);
  }

  onAny(handler: (event: string, value: any) => void) {
    // EventEmitter2 passes: (eventName, eventData)
    this.emitter.onAny((event, value) => handler(event as string, value));
  }

  removeListener(event: string, handler: (...args: any[]) => void) {
    this.emitter.off(event, handler);
  }

  onModuleDestroy() {
    this.emitter.removeAllListeners();
  }
}

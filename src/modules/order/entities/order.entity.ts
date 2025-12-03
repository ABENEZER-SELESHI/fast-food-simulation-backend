export type OrderStatus = 'created' | 'preparing' | 'ready' | 'delivered';

export class Order {
  id: string;
  customerId: string | null;
  createdAt: number;
  preparedAt: number | null;
  deliveredAt: number | null;
  status: OrderStatus;
  ticketNumber: number;

  constructor(
    id: string,
    ticketNumber: number,
    customerId: string | null = null,
  ) {
    this.id = id;
    this.customerId = customerId;
    this.createdAt = Date.now();
    this.preparedAt = null;
    this.deliveredAt = null;
    this.status = 'created';
    this.ticketNumber = ticketNumber;
  }
}

export type CustomerStatus =
  | 'waiting'
  | 'ordering'
  | 'ordered'
  | 'waiting_pickup'
  | 'picked_up';

export class Customer {
  id: string;
  status: CustomerStatus;
  arrivalTime: number;
  orderId?: string | null;

  constructor(id: string, arrivalTime: number) {
    this.id = id;
    this.arrivalTime = arrivalTime;
    this.status = 'waiting';
    this.orderId = null;
  }
}

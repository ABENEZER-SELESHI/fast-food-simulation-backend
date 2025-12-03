import { Controller, Get, Delete } from '@nestjs/common';
import { CustomerService } from './customer.service';

@Controller('customers')
export class CustomerController {
  constructor(private readonly svc: CustomerService) {}

  @Get()
  all() {
    return this.svc.getAll();
  }

  @Get('waiting/count')
  waitingCount() {
    return { waiting: this.svc.getWaitingCount() };
  }

  @Delete('reset')
  reset() {
    this.svc.reset();
    return { message: 'customers reset' };
  }
}

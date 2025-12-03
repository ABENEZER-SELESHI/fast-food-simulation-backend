import { Body, Controller, Post, Get } from '@nestjs/common';
import { SimulationService } from './simulation.service';
import { StartSimulationDto } from './dto/start-simulation.dto';

@Controller('simulation')
export class SimulationController {
  constructor(private readonly svc: SimulationService) {}

  @Post('start')
  start(@Body() dto: StartSimulationDto) {
    return this.svc.start(dto);
  }

  @Post('stop')
  stop() {
    return this.svc.stop();
  }

  @Get('state')
  state() {
    return this.svc.getState();
  }
}

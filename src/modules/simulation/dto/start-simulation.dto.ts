import { IsInt, IsOptional, Min } from 'class-validator';

export class StartSimulationDto {
  @IsInt()
  @Min(50)
  customerArrivalInterval: number; // ms

  @IsInt()
  @Min(50)
  orderFulfillmentInterval: number; // ms

  @IsOptional()
  @IsInt()
  @Min(0)
  orderTakerTime?: number; // ms

  @IsOptional()
  @IsInt()
  @Min(0)
  serverDeliveryTime?: number; // ms

  @IsOptional()
  @IsInt()
  @Min(0)
  runtimeLimitMs?: number; // ms
}

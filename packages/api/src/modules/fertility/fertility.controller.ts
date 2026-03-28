import { Controller, Get, Param } from '@nestjs/common';
import { FertilityService } from './fertility.service';

@Controller('fertility')
export class FertilityController {
  constructor(private readonly fertilityService: FertilityService) {}

  @Get('herd-summary')
  getHerdSummary() {
    return this.fertilityService.getHerdSummary();
  }

  @Get(':animalId')
  predict(@Param('animalId') animalId: string) {
    return this.fertilityService.predict(animalId);
  }
}

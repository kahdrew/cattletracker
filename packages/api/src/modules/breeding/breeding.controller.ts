import { Controller, Get, Post, Param, Query } from '@nestjs/common';
import { BreedingService } from './breeding.service';

@Controller('breeding-events')
export class BreedingController {
  constructor(private readonly breedingService: BreedingService) {}

  @Post('detect')
  detect() {
    return this.breedingService.detectBreedingEvents();
  }

  @Get()
  findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('confirmed') confirmed?: string,
  ) {
    return this.breedingService.findAll({
      page: page ? +page : undefined,
      limit: limit ? +limit : undefined,
      confirmed,
    });
  }

  @Post(':id/confirm')
  confirm(@Param('id') id: string) {
    return this.breedingService.confirm(id);
  }

  @Post(':id/dismiss')
  dismiss(@Param('id') id: string) {
    return this.breedingService.dismiss(id);
  }
}

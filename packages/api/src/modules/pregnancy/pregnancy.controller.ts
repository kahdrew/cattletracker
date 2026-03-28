import { Controller, Get, Post, Put, Body, Param, Query } from '@nestjs/common';
import { PregnancyService } from './pregnancy.service';

@Controller('pregnancies')
export class PregnancyController {
  constructor(private readonly pregnancyService: PregnancyService) {}

  @Post()
  create(@Body() body: { breedingEventId: string; cowId: string; conceptionDate: string }) {
    return this.pregnancyService.createFromBreeding(
      body.breedingEventId,
      body.cowId,
      new Date(body.conceptionDate),
    );
  }

  @Get()
  findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string,
  ) {
    return this.pregnancyService.findAll({
      page: page ? +page : undefined,
      limit: limit ? +limit : undefined,
      status,
    });
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.pregnancyService.findById(id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.pregnancyService.update(id, body);
  }

  @Post(':id/checkup')
  addCheckup(@Param('id') id: string, @Body() body: { date: string; notes: string }) {
    return this.pregnancyService.addCheckup(id, {
      date: new Date(body.date),
      notes: body.notes,
    });
  }
}

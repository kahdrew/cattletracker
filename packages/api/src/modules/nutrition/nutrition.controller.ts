import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { NutritionService } from './nutrition.service';
import { Types } from 'mongoose';

@Controller('nutrition')
export class NutritionController {
  constructor(private readonly nutritionService: NutritionService) {}

  @Post(':animalId')
  create(
    @Param('animalId') animalId: string,
    @Body() body: any,
  ) {
    return this.nutritionService.create({
      ...body,
      animal: new Types.ObjectId(animalId),
      date: body.date ? new Date(body.date) : new Date(),
    });
  }

  @Get(':animalId')
  findByAnimal(
    @Param('animalId') animalId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.nutritionService.findByAnimal(animalId, {
      page: page ? +page : undefined,
      limit: limit ? +limit : undefined,
    });
  }

  @Get(':animalId/summary')
  getSummary(
    @Param('animalId') animalId: string,
    @Query('period') period?: 'week' | 'month',
  ) {
    return this.nutritionService.getSummary(animalId, period);
  }
}

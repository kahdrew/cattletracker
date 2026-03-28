import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ScheduleModule } from '@nestjs/schedule';
import { CattleModule } from './modules/cattle/cattle.module';
import { BreedingModule } from './modules/breeding/breeding.module';
import { PregnancyModule } from './modules/pregnancy/pregnancy.module';
import { FertilityModule } from './modules/fertility/fertility.module';
import { NutritionModule } from './modules/nutrition/nutrition.module';
import { ProximityModule } from './modules/proximity/proximity.module';

@Module({
  imports: [
    MongooseModule.forRoot(
      process.env.MONGODB_URI || 'mongodb://localhost:27017/cattletracker',
    ),
    ScheduleModule.forRoot(),
    CattleModule,
    BreedingModule,
    PregnancyModule,
    FertilityModule,
    NutritionModule,
    ProximityModule,
  ],
})
export class AppModule {}

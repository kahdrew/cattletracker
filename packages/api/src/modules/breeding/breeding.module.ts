import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BreedingEvent, BreedingEventSchema } from './breeding.schema';
import { BreedingService } from './breeding.service';
import { BreedingController } from './breeding.controller';
import { ProximityModule } from '../proximity/proximity.module';
import { CattleModule } from '../cattle/cattle.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: BreedingEvent.name, schema: BreedingEventSchema },
    ]),
    ProximityModule,
    CattleModule,
  ],
  controllers: [BreedingController],
  providers: [BreedingService],
  exports: [BreedingService, MongooseModule],
})
export class BreedingModule {}

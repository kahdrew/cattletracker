import { Module } from '@nestjs/common';
import { FertilityService } from './fertility.service';
import { FertilityController } from './fertility.controller';
import { CattleModule } from '../cattle/cattle.module';

@Module({
  imports: [CattleModule],
  controllers: [FertilityController],
  providers: [FertilityService],
  exports: [FertilityService],
})
export class FertilityModule {}

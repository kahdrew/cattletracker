import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Cattle, CattleSchema } from './cattle.schema';
import { CattleService } from './cattle.service';
import { CattleController } from './cattle.controller';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Cattle.name, schema: CattleSchema }]),
  ],
  controllers: [CattleController],
  providers: [CattleService],
  exports: [CattleService, MongooseModule],
})
export class CattleModule {}

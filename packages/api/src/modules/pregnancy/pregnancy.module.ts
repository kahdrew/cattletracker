import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Pregnancy, PregnancySchema } from './pregnancy.schema';
import { PregnancyService } from './pregnancy.service';
import { PregnancyController } from './pregnancy.controller';
import { CattleModule } from '../cattle/cattle.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Pregnancy.name, schema: PregnancySchema },
    ]),
    CattleModule,
  ],
  controllers: [PregnancyController],
  providers: [PregnancyService],
  exports: [PregnancyService],
})
export class PregnancyModule {}

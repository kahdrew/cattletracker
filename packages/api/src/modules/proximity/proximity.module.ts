import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ProximityEvent, ProximityEventSchema } from './proximity.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ProximityEvent.name, schema: ProximityEventSchema },
    ]),
  ],
  exports: [MongooseModule],
})
export class ProximityModule {}

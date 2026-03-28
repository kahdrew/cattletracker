import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ProximityEventDocument = ProximityEvent & Document;

@Schema({ timestamps: true })
export class ProximityEvent {
  @Prop({ type: Types.ObjectId, ref: 'Cattle', required: true })
  animalA: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Cattle', required: true })
  animalB: Types.ObjectId;

  @Prop({ required: true })
  distanceMeters: number;

  @Prop({ required: true })
  timestamp: Date;

  @Prop({ type: { lat: Number, lng: Number } })
  location: { lat: number; lng: number };
}

export const ProximityEventSchema = SchemaFactory.createForClass(ProximityEvent);
ProximityEventSchema.index({ animalA: 1, animalB: 1, timestamp: 1 });
ProximityEventSchema.index({ timestamp: 1 });
ProximityEventSchema.index({ distanceMeters: 1 });

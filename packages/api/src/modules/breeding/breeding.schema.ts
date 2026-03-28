import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type BreedingEventDocument = BreedingEvent & Document;

@Schema({ timestamps: true })
export class BreedingEvent {
  @Prop({ type: Types.ObjectId, ref: 'Cattle', required: true })
  bull: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Cattle', required: true })
  cow: Types.ObjectId;

  @Prop({ required: true })
  startTime: Date;

  @Prop({ required: true })
  endTime: Date;

  @Prop({ required: true })
  durationMinutes: number;

  @Prop({ required: true, enum: ['high', 'medium'], default: 'high' })
  confidence: string;

  @Prop({ default: false })
  confirmed: boolean;

  @Prop({ default: false })
  dismissed: boolean;
}

export const BreedingEventSchema = SchemaFactory.createForClass(BreedingEvent);

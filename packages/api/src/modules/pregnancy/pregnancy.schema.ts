import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PregnancyDocument = Pregnancy & Document;

@Schema({ timestamps: true })
export class Pregnancy {
  @Prop({ type: Types.ObjectId, ref: 'Cattle', required: true })
  cow: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'BreedingEvent' })
  breedingEvent: Types.ObjectId;

  @Prop({ required: true })
  conceptionDate: Date;

  @Prop({ required: true })
  expectedDueDate: Date;

  @Prop()
  actualCalvingDate: Date;

  @Prop({ required: true, enum: ['active', 'delivered', 'lost'], default: 'active' })
  status: string;

  @Prop({
    type: [{ date: Date, notes: String }],
    default: [],
  })
  checkups: { date: Date; notes: string }[];
}

export const PregnancySchema = SchemaFactory.createForClass(Pregnancy);

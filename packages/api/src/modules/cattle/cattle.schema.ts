import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type CattleDocument = Cattle & Document;

@Schema({ timestamps: true })
export class Cattle {
  @Prop({ required: true, unique: true })
  tag: string;

  @Prop()
  name: string;

  @Prop({ required: true })
  breed: string;

  @Prop({ required: true, enum: ['bull', 'cow', 'heifer', 'steer'] })
  sex: string;

  @Prop({ required: true })
  dateOfBirth: Date;

  @Prop({ required: true })
  weight: number;

  @Prop({
    required: true,
    enum: ['open', 'bred', 'pregnant', 'lactating'],
    default: 'open',
  })
  reproductiveStatus: string;

  @Prop({
    type: [{ date: Date, calfTag: String }],
    default: [],
  })
  calvingHistory: { date: Date; calfTag: string }[];

  @Prop({
    type: [{ estrusStart: Date, estrusEnd: Date }],
    default: [],
  })
  cycleLog: { estrusStart: Date; estrusEnd?: Date }[];

  @Prop()
  notes: string;
}

export const CattleSchema = SchemaFactory.createForClass(Cattle);

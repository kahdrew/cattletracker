import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type NutritionLogDocument = NutritionLog & Document;

@Schema({ timestamps: true })
export class NutritionLog {
  @Prop({ type: Types.ObjectId, ref: 'Cattle', required: true })
  animal: Types.ObjectId;

  @Prop({ required: true })
  date: Date;

  @Prop({ required: true })
  feedType: string;

  @Prop({ required: true })
  quantityKg: number;

  @Prop({
    type: [{ name: String, amountG: Number }],
    default: [],
  })
  supplements: { name: string; amountG: number }[];

  @Prop({ min: 1, max: 9 })
  bodyConditionScore: number;
}

export const NutritionLogSchema = SchemaFactory.createForClass(NutritionLog);
NutritionLogSchema.index({ animal: 1, date: -1 });

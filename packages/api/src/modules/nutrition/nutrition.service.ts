import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { NutritionLog, NutritionLogDocument } from './nutrition.schema';

@Injectable()
export class NutritionService {
  constructor(
    @InjectModel(NutritionLog.name)
    private nutritionModel: Model<NutritionLogDocument>,
  ) {}

  async create(data: Partial<NutritionLog>): Promise<NutritionLogDocument> {
    return this.nutritionModel.create(data);
  }

  async findByAnimal(
    animalId: string,
    query: { page?: number; limit?: number },
  ): Promise<{ data: NutritionLogDocument[]; total: number; page: number; pages: number }> {
    const { page = 1, limit = 25 } = query;
    const filter = { animal: new Types.ObjectId(animalId) };

    const total = await this.nutritionModel.countDocuments(filter);
    const pages = Math.ceil(total / limit);
    const data = await this.nutritionModel
      .find(filter)
      .sort({ date: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .exec();

    return { data, total, page, pages };
  }

  async getSummary(
    animalId: string,
    period: 'week' | 'month' = 'month',
  ): Promise<any> {
    const daysBack = period === 'week' ? 7 : 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysBack);

    const logs = await this.nutritionModel
      .find({
        animal: new Types.ObjectId(animalId),
        date: { $gte: startDate },
      })
      .sort({ date: 1 })
      .exec();

    const totalFeedKg = logs.reduce((sum, l) => sum + l.quantityKg, 0);
    const avgDailyFeedKg = logs.length > 0 ? totalFeedKg / daysBack : 0;

    const feedTypes: Record<string, number> = {};
    for (const log of logs) {
      feedTypes[log.feedType] = (feedTypes[log.feedType] || 0) + log.quantityKg;
    }

    const bcsHistory = logs
      .filter((l) => l.bodyConditionScore != null)
      .map((l) => ({ date: l.date, bcs: l.bodyConditionScore }));

    return {
      period,
      totalFeedKg: Math.round(totalFeedKg * 100) / 100,
      avgDailyFeedKg: Math.round(avgDailyFeedKg * 100) / 100,
      feedTypes,
      bcsHistory,
      logCount: logs.length,
    };
  }
}

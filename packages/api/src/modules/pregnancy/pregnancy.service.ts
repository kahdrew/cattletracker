import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Pregnancy, PregnancyDocument } from './pregnancy.schema';
import { Cattle, CattleDocument } from '../cattle/cattle.schema';

const GESTATION_DAYS = 283;

@Injectable()
export class PregnancyService {
  constructor(
    @InjectModel(Pregnancy.name) private pregnancyModel: Model<PregnancyDocument>,
    @InjectModel(Cattle.name) private cattleModel: Model<CattleDocument>,
  ) {}

  async createFromBreeding(breedingEventId: string, cowId: string, conceptionDate: Date): Promise<PregnancyDocument> {
    const expectedDueDate = new Date(conceptionDate);
    expectedDueDate.setDate(expectedDueDate.getDate() + GESTATION_DAYS);

    const pregnancy = await this.pregnancyModel.create({
      cow: new Types.ObjectId(cowId),
      breedingEvent: new Types.ObjectId(breedingEventId),
      conceptionDate,
      expectedDueDate,
    });

    await this.cattleModel.findByIdAndUpdate(cowId, {
      reproductiveStatus: 'pregnant',
    });

    return pregnancy;
  }

  async findAll(query: {
    page?: number;
    limit?: number;
    status?: string;
  }): Promise<{ data: PregnancyDocument[]; total: number; page: number; pages: number }> {
    const { page = 1, limit = 25, status } = query;
    const filter: any = {};
    if (status) filter.status = status;

    const total = await this.pregnancyModel.countDocuments(filter);
    const pages = Math.ceil(total / limit);
    const data = await this.pregnancyModel
      .find(filter)
      .populate('cow', 'tag name breed')
      .sort({ expectedDueDate: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .exec();

    return { data, total, page, pages };
  }

  async findById(id: string): Promise<PregnancyDocument> {
    const pregnancy = await this.pregnancyModel
      .findById(id)
      .populate('cow', 'tag name breed')
      .exec();
    if (!pregnancy) throw new NotFoundException('Pregnancy not found');
    return pregnancy;
  }

  async update(id: string, data: Partial<Pregnancy>): Promise<PregnancyDocument> {
    const pregnancy = await this.pregnancyModel
      .findByIdAndUpdate(id, data, { new: true })
      .exec();
    if (!pregnancy) throw new NotFoundException('Pregnancy not found');

    if (data.status === 'delivered' && data.actualCalvingDate) {
      await this.cattleModel.findByIdAndUpdate(pregnancy.cow, {
        reproductiveStatus: 'lactating',
        $push: {
          calvingHistory: { date: data.actualCalvingDate, calfTag: '' },
        },
      });
    }

    return pregnancy;
  }

  async addCheckup(id: string, checkup: { date: Date; notes: string }): Promise<PregnancyDocument> {
    const pregnancy = await this.pregnancyModel.findByIdAndUpdate(
      id,
      { $push: { checkups: checkup } },
      { new: true },
    );
    if (!pregnancy) throw new NotFoundException('Pregnancy not found');
    return pregnancy;
  }

  async findByCow(cowId: string): Promise<PregnancyDocument[]> {
    return this.pregnancyModel
      .find({ cow: new Types.ObjectId(cowId) })
      .sort({ conceptionDate: -1 })
      .exec();
  }
}

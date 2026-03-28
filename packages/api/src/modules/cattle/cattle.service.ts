import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, FilterQuery } from 'mongoose';
import { Cattle, CattleDocument } from './cattle.schema';

@Injectable()
export class CattleService {
  constructor(
    @InjectModel(Cattle.name) private cattleModel: Model<CattleDocument>,
  ) {}

  async create(data: Partial<Cattle>): Promise<CattleDocument> {
    return this.cattleModel.create(data);
  }

  async findAll(query: {
    page?: number;
    limit?: number;
    sex?: string;
    breed?: string;
    status?: string;
    search?: string;
  }): Promise<{ data: CattleDocument[]; total: number; page: number; pages: number }> {
    const { page = 1, limit = 25, sex, breed, status, search } = query;
    const filter: FilterQuery<CattleDocument> = {};

    if (sex) filter.sex = sex;
    if (breed) filter.breed = { $regex: breed, $options: 'i' };
    if (status) filter.reproductiveStatus = status;
    if (search) {
      filter.$or = [
        { tag: { $regex: search, $options: 'i' } },
        { name: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await this.cattleModel.countDocuments(filter);
    const pages = Math.ceil(total / limit);
    const data = await this.cattleModel
      .find(filter)
      .sort({ tag: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .exec();

    return { data, total, page, pages };
  }

  async findById(id: string): Promise<CattleDocument> {
    const cattle = await this.cattleModel.findById(id).exec();
    if (!cattle) throw new NotFoundException('Cattle not found');
    return cattle;
  }

  async update(id: string, data: Partial<Cattle>): Promise<CattleDocument> {
    const cattle = await this.cattleModel
      .findByIdAndUpdate(id, data, { new: true })
      .exec();
    if (!cattle) throw new NotFoundException('Cattle not found');
    return cattle;
  }

  async delete(id: string): Promise<void> {
    const result = await this.cattleModel.findByIdAndDelete(id).exec();
    if (!result) throw new NotFoundException('Cattle not found');
  }
}

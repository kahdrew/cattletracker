import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { BreedingEvent, BreedingEventDocument } from './breeding.schema';
import { ProximityEvent, ProximityEventDocument } from '../proximity/proximity.schema';
import { Cattle, CattleDocument } from '../cattle/cattle.schema';

const PROXIMITY_THRESHOLD_METERS = 2;
const CONTACT_DURATION_MINUTES = 10;
const MAX_GAP_MINUTES = 5; // max gap between consecutive readings in a session

@Injectable()
export class BreedingService {
  constructor(
    @InjectModel(BreedingEvent.name)
    private breedingModel: Model<BreedingEventDocument>,
    @InjectModel(ProximityEvent.name)
    private proximityModel: Model<ProximityEventDocument>,
    @InjectModel(Cattle.name)
    private cattleModel: Model<CattleDocument>,
  ) {}

  async detectBreedingEvents(): Promise<{ detected: number }> {
    // Find all close-proximity events between bulls and cows/heifers
    const bulls = await this.cattleModel.find({ sex: 'bull' }).select('_id').exec();
    const bullIds = bulls.map((b) => b._id);

    const females = await this.cattleModel
      .find({ sex: { $in: ['cow', 'heifer'] } })
      .select('_id')
      .exec();
    const femaleIds = females.map((f) => f._id);

    // Get close proximity events
    const closeEvents = await this.proximityModel
      .find({
        distanceMeters: { $lte: PROXIMITY_THRESHOLD_METERS },
        $or: [
          { animalA: { $in: bullIds }, animalB: { $in: femaleIds } },
          { animalA: { $in: femaleIds }, animalB: { $in: bullIds } },
        ],
      })
      .sort({ timestamp: 1 })
      .exec();

    // Group by bull-cow pair
    const pairMap = new Map<string, ProximityEventDocument[]>();
    for (const evt of closeEvents) {
      const aIsBull = bullIds.some((id) => id.equals(evt.animalA));
      const bull = aIsBull ? evt.animalA : evt.animalB;
      const cow = aIsBull ? evt.animalB : evt.animalA;
      const key = `${bull}-${cow}`;
      if (!pairMap.has(key)) pairMap.set(key, []);
      pairMap.get(key)!.push(evt);
    }

    let detected = 0;

    for (const [key, events] of pairMap) {
      const [bullId, cowId] = key.split('-');
      // Find contiguous sessions
      const sessions: { start: Date; end: Date }[] = [];
      let sessionStart = events[0].timestamp;
      let sessionEnd = events[0].timestamp;

      for (let i = 1; i < events.length; i++) {
        const gap =
          (events[i].timestamp.getTime() - sessionEnd.getTime()) / 60000;
        if (gap <= MAX_GAP_MINUTES) {
          sessionEnd = events[i].timestamp;
        } else {
          sessions.push({ start: sessionStart, end: sessionEnd });
          sessionStart = events[i].timestamp;
          sessionEnd = events[i].timestamp;
        }
      }
      sessions.push({ start: sessionStart, end: sessionEnd });

      for (const session of sessions) {
        const durationMinutes =
          (session.end.getTime() - session.start.getTime()) / 60000;
        if (durationMinutes >= CONTACT_DURATION_MINUTES) {
          // Check if we already recorded this event
          const existing = await this.breedingModel.findOne({
            bull: new Types.ObjectId(bullId),
            cow: new Types.ObjectId(cowId),
            startTime: session.start,
          });
          if (!existing) {
            await this.breedingModel.create({
              bull: new Types.ObjectId(bullId),
              cow: new Types.ObjectId(cowId),
              startTime: session.start,
              endTime: session.end,
              durationMinutes: Math.round(durationMinutes),
              confidence: durationMinutes >= 20 ? 'high' : 'medium',
            });
            detected++;
          }
        }
      }
    }

    return { detected };
  }

  async findAll(query: {
    page?: number;
    limit?: number;
    confirmed?: string;
  }): Promise<{ data: BreedingEventDocument[]; total: number; page: number; pages: number }> {
    const { page = 1, limit = 25, confirmed } = query;
    const filter: any = { dismissed: { $ne: true } };
    if (confirmed === 'true') filter.confirmed = true;
    if (confirmed === 'false') filter.confirmed = false;

    const total = await this.breedingModel.countDocuments(filter);
    const pages = Math.ceil(total / limit);
    const data = await this.breedingModel
      .find(filter)
      .populate('bull', 'tag name breed')
      .populate('cow', 'tag name breed')
      .sort({ startTime: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .exec();

    return { data, total, page, pages };
  }

  async confirm(id: string): Promise<BreedingEventDocument> {
    const event = await this.breedingModel.findByIdAndUpdate(
      id,
      { confirmed: true },
      { new: true },
    );
    if (!event) throw new NotFoundException('Breeding event not found');
    // Update cow status to bred
    await this.cattleModel.findByIdAndUpdate(event.cow, {
      reproductiveStatus: 'bred',
    });
    return event;
  }

  async dismiss(id: string): Promise<BreedingEventDocument> {
    const event = await this.breedingModel.findByIdAndUpdate(
      id,
      { dismissed: true },
      { new: true },
    );
    if (!event) throw new NotFoundException('Breeding event not found');
    return event;
  }
}

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Cattle, CattleDocument } from '../cattle/cattle.schema';
import { FertilityPredictor, FertilityScore } from './fertility-predictor.interface';

const BREED_FERTILITY: Record<string, number> = {
  Angus: 0.85,
  Hereford: 0.82,
  Brahman: 0.78,
  Charolais: 0.80,
  Simmental: 0.83,
  Limousin: 0.81,
  'Red Angus': 0.84,
  Shorthorn: 0.80,
  default: 0.80,
};

@Injectable()
export class FertilityService implements FertilityPredictor {
  constructor(
    @InjectModel(Cattle.name) private cattleModel: Model<CattleDocument>,
  ) {}

  async predict(animalId: string): Promise<FertilityScore> {
    const animal = await this.cattleModel.findById(animalId).exec();
    if (!animal) throw new Error('Animal not found');
    if (!['cow', 'heifer'].includes(animal.sex)) {
      return { score: 0, category: 'Not Ready', breakdown: [{ factor: 'Sex', score: 0, weight: 0, notes: 'Only cows and heifers are evaluated' }] };
    }

    const breakdown: FertilityScore['breakdown'] = [];
    const now = new Date();

    // Age factor (weight 25%)
    const ageMonths = (now.getTime() - animal.dateOfBirth.getTime()) / (1000 * 60 * 60 * 24 * 30.44);
    let ageScore: number;
    let ageNotes: string;
    if (ageMonths < 12) {
      ageScore = 10;
      ageNotes = 'Too young for breeding';
    } else if (ageMonths >= 12 && ageMonths <= 15) {
      ageScore = 90;
      ageNotes = 'Prime first breeding age';
    } else if (ageMonths <= 24) {
      ageScore = 85;
      ageNotes = 'Good breeding age';
    } else if (ageMonths <= 96) {
      ageScore = 75;
      ageNotes = 'Mature breeding age';
    } else {
      ageScore = 50;
      ageNotes = 'Aging, declining fertility';
    }
    breakdown.push({ factor: 'Age', score: ageScore, weight: 25, notes: `${Math.round(ageMonths)} months old. ${ageNotes}` });

    // Breed factor (weight 15%)
    const breedCoeff = BREED_FERTILITY[animal.breed] || BREED_FERTILITY.default;
    const breedScore = Math.round(breedCoeff * 100);
    breakdown.push({ factor: 'Breed', score: breedScore, weight: 15, notes: `${animal.breed} breed fertility coefficient: ${breedCoeff}` });

    // Estrus cycle regularity (weight 25%)
    let cycleScore: number;
    let cycleNotes: string;
    const cycles = animal.cycleLog || [];
    if (cycles.length < 2) {
      cycleScore = 50;
      cycleNotes = 'Insufficient cycle data';
    } else {
      const intervals: number[] = [];
      for (let i = 1; i < cycles.length; i++) {
        const interval = (new Date(cycles[i].estrusStart).getTime() - new Date(cycles[i - 1].estrusStart).getTime()) / (1000 * 60 * 60 * 24);
        intervals.push(interval);
      }
      const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      const variance = intervals.reduce((sum, v) => sum + Math.pow(v - avgInterval, 2), 0) / intervals.length;
      const stdDev = Math.sqrt(variance);
      // Ideal cycle is 21 days with low variance
      const intervalDeviation = Math.abs(avgInterval - 21);
      if (intervalDeviation < 3 && stdDev < 3) {
        cycleScore = 95;
        cycleNotes = `Regular cycles (avg ${avgInterval.toFixed(1)} days, SD ${stdDev.toFixed(1)})`;
      } else if (intervalDeviation < 5 && stdDev < 5) {
        cycleScore = 75;
        cycleNotes = `Somewhat regular cycles (avg ${avgInterval.toFixed(1)} days, SD ${stdDev.toFixed(1)})`;
      } else {
        cycleScore = 40;
        cycleNotes = `Irregular cycles (avg ${avgInterval.toFixed(1)} days, SD ${stdDev.toFixed(1)})`;
      }
    }
    breakdown.push({ factor: 'Cycle Regularity', score: cycleScore, weight: 25, notes: cycleNotes });

    // Calving history (weight 20%)
    let calvingScore: number;
    let calvingNotes: string;
    const calvings = animal.calvingHistory || [];
    if (animal.sex === 'heifer' && calvings.length === 0) {
      calvingScore = 70;
      calvingNotes = 'Heifer, no calving history yet';
    } else if (calvings.length === 0) {
      calvingScore = 60;
      calvingNotes = 'No calving history';
    } else if (calvings.length >= 2) {
      const intervals: number[] = [];
      for (let i = 1; i < calvings.length; i++) {
        const interval = (new Date(calvings[i].date).getTime() - new Date(calvings[i - 1].date).getTime()) / (1000 * 60 * 60 * 24);
        intervals.push(interval);
      }
      const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      if (avgInterval < 370) {
        calvingScore = 95;
        calvingNotes = `Excellent calving interval: ${Math.round(avgInterval)} days avg`;
      } else if (avgInterval < 400) {
        calvingScore = 80;
        calvingNotes = `Good calving interval: ${Math.round(avgInterval)} days avg`;
      } else {
        calvingScore = 55;
        calvingNotes = `Long calving interval: ${Math.round(avgInterval)} days avg`;
      }
    } else {
      calvingScore = 70;
      calvingNotes = 'Only one calving on record';
    }
    breakdown.push({ factor: 'Calving History', score: calvingScore, weight: 20, notes: calvingNotes });

    // Body condition / weight factor (weight 15%)
    let bcsScore: number;
    let bcsNotes: string;
    // Use weight as a proxy -- breed/age-appropriate weight scoring
    const weight = animal.weight;
    if (weight >= 450 && weight <= 650) {
      bcsScore = 90;
      bcsNotes = `Weight ${weight}kg in ideal range`;
    } else if (weight >= 350 && weight < 450) {
      bcsScore = 65;
      bcsNotes = `Weight ${weight}kg slightly underweight`;
    } else if (weight > 650 && weight <= 800) {
      bcsScore = 70;
      bcsNotes = `Weight ${weight}kg slightly overweight`;
    } else {
      bcsScore = 40;
      bcsNotes = `Weight ${weight}kg outside ideal range`;
    }
    breakdown.push({ factor: 'Body Condition', score: bcsScore, weight: 15, notes: bcsNotes });

    // Calculate weighted score
    const totalScore = breakdown.reduce((sum, b) => sum + (b.score * b.weight) / 100, 0);
    const roundedScore = Math.round(totalScore);

    let category: FertilityScore['category'];
    if (roundedScore >= 75) category = 'High';
    else if (roundedScore >= 55) category = 'Moderate';
    else if (roundedScore >= 30) category = 'Low';
    else category = 'Not Ready';

    return { score: roundedScore, category, breakdown };
  }

  async getHerdSummary(): Promise<{
    total: number;
    high: number;
    moderate: number;
    low: number;
    notReady: number;
    averageScore: number;
  }> {
    const females = await this.cattleModel
      .find({ sex: { $in: ['cow', 'heifer'] } })
      .select('_id')
      .exec();

    let high = 0,
      moderate = 0,
      low = 0,
      notReady = 0,
      totalScore = 0;

    for (const female of females) {
      const result = await this.predict(female._id.toString());
      totalScore += result.score;
      switch (result.category) {
        case 'High': high++; break;
        case 'Moderate': moderate++; break;
        case 'Low': low++; break;
        case 'Not Ready': notReady++; break;
      }
    }

    return {
      total: females.length,
      high,
      moderate,
      low,
      notReady,
      averageScore: females.length > 0 ? Math.round(totalScore / females.length) : 0,
    };
  }
}

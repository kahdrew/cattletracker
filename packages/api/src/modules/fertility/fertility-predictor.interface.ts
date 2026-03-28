export interface FertilityScore {
  score: number; // 0-100
  category: 'High' | 'Moderate' | 'Low' | 'Not Ready';
  breakdown: {
    factor: string;
    score: number;
    weight: number;
    notes: string;
  }[];
}

export interface FertilityPredictor {
  predict(animalId: string): Promise<FertilityScore>;
}

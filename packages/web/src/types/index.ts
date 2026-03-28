export interface Cattle {
  _id: string;
  tag: string;
  name?: string;
  breed: string;
  sex: 'bull' | 'cow' | 'heifer' | 'steer';
  dateOfBirth: string;
  weight: number;
  reproductiveStatus: 'open' | 'bred' | 'pregnant' | 'lactating';
  calvingHistory: { date: string; calfTag: string }[];
  cycleLog: { estrusStart: string; estrusEnd?: string }[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BreedingEvent {
  _id: string;
  bull: { _id: string; tag: string; name?: string; breed: string } | string;
  cow: { _id: string; tag: string; name?: string; breed: string } | string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  confidence: 'high' | 'medium';
  confirmed: boolean;
  dismissed: boolean;
}

export interface Pregnancy {
  _id: string;
  cow: { _id: string; tag: string; name?: string; breed: string } | string;
  breedingEvent?: string;
  conceptionDate: string;
  expectedDueDate: string;
  actualCalvingDate?: string;
  status: 'active' | 'delivered' | 'lost';
  checkups: { date: string; notes: string }[];
}

export interface FertilityScore {
  score: number;
  category: 'High' | 'Moderate' | 'Low' | 'Not Ready';
  breakdown: {
    factor: string;
    score: number;
    weight: number;
    notes: string;
  }[];
}

export interface HerdFertilitySummary {
  total: number;
  high: number;
  moderate: number;
  low: number;
  notReady: number;
  averageScore: number;
}

export interface NutritionLog {
  _id: string;
  animal: string;
  date: string;
  feedType: string;
  quantityKg: number;
  supplements: { name: string; amountG: number }[];
  bodyConditionScore?: number;
}

export interface NutritionSummary {
  period: string;
  totalFeedKg: number;
  avgDailyFeedKg: number;
  feedTypes: Record<string, number>;
  bcsHistory: { date: string; bcs: number }[];
  logCount: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pages: number;
}

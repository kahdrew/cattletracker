import * as mongoose from 'mongoose';
import { CattleSchema } from './modules/cattle/cattle.schema';
import { ProximityEventSchema } from './modules/proximity/proximity.schema';
import { NutritionLogSchema } from './modules/nutrition/nutrition.schema';
import { BreedingEventSchema } from './modules/breeding/breeding.schema';
import { PregnancySchema } from './modules/pregnancy/pregnancy.schema';

const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://localhost:27017/cattletracker';

const BREEDS = [
  'Angus',
  'Hereford',
  'Brahman',
  'Charolais',
  'Simmental',
  'Limousin',
  'Red Angus',
  'Shorthorn',
];

const FEED_TYPES = [
  'Hay',
  'Silage',
  'Grain Mix',
  'Pasture Grass',
  'Alfalfa',
  'Corn',
  'Barley',
];

const SUPPLEMENTS = [
  'Mineral Block',
  'Salt',
  'Calcium',
  'Phosphorus',
  'Vitamin A',
  'Vitamin D',
  'Selenium',
];

function rand(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function randInt(min: number, max: number): number {
  return Math.floor(rand(min, max + 1));
}

function pick<T>(arr: T[]): T {
  return arr[randInt(0, arr.length - 1)];
}

function randomDate(start: Date, end: Date): Date {
  return new Date(
    start.getTime() + Math.random() * (end.getTime() - start.getTime()),
  );
}

async function seed() {
  console.log('Connecting to MongoDB...');
  await mongoose.connect(MONGODB_URI);
  console.log('Connected.');

  const CattleModel = mongoose.model('Cattle', CattleSchema);
  const ProximityModel = mongoose.model('ProximityEvent', ProximityEventSchema);
  const NutritionModel = mongoose.model('NutritionLog', NutritionLogSchema);
  const BreedingModel = mongoose.model('BreedingEvent', BreedingEventSchema);
  const PregnancyModel = mongoose.model('Pregnancy', PregnancySchema);

  // Clear existing data
  console.log('Clearing existing data...');
  await Promise.all([
    CattleModel.deleteMany({}),
    ProximityModel.deleteMany({}),
    NutritionModel.deleteMany({}),
    BreedingModel.deleteMany({}),
    PregnancyModel.deleteMany({}),
  ]);

  // Generate cattle
  console.log('Generating 2200 cattle...');
  const cattleData: any[] = [];
  const now = new Date();

  // Distribution: ~100 bulls, ~1200 cows, ~600 heifers, ~300 steers
  const distribution = [
    { sex: 'bull', count: 100 },
    { sex: 'cow', count: 1200 },
    { sex: 'heifer', count: 600 },
    { sex: 'steer', count: 300 },
  ];

  let tagCounter = 1;

  for (const { sex, count } of distribution) {
    for (let i = 0; i < count; i++) {
      const breed = pick(BREEDS);
      const ageMonths =
        sex === 'heifer'
          ? randInt(8, 24)
          : sex === 'bull'
            ? randInt(18, 120)
            : sex === 'cow'
              ? randInt(24, 144)
              : randInt(6, 36);

      const dob = new Date(now);
      dob.setMonth(dob.getMonth() - ageMonths);
      dob.setDate(randInt(1, 28));

      const baseWeight =
        sex === 'bull'
          ? rand(600, 1000)
          : sex === 'cow'
            ? rand(400, 700)
            : sex === 'heifer'
              ? rand(250, 500)
              : rand(200, 550);

      // Generate calving history for cows
      const calvingHistory: any[] = [];
      if (sex === 'cow' && ageMonths > 30) {
        const numCalvings = Math.min(randInt(0, 6), Math.floor((ageMonths - 24) / 12));
        let lastCalvingDate = new Date(dob);
        lastCalvingDate.setMonth(lastCalvingDate.getMonth() + randInt(24, 30));
        for (let c = 0; c < numCalvings; c++) {
          if (lastCalvingDate > now) break;
          calvingHistory.push({
            date: new Date(lastCalvingDate),
            calfTag: `C${String(tagCounter + c * 1000).padStart(5, '0')}`,
          });
          lastCalvingDate = new Date(lastCalvingDate);
          lastCalvingDate.setDate(
            lastCalvingDate.getDate() + randInt(340, 420),
          );
        }
      }

      // Generate cycle log for cows and heifers
      const cycleLog: any[] = [];
      if (['cow', 'heifer'].includes(sex) && ageMonths >= 12) {
        const numCycles = randInt(3, 12);
        let cycleDate = new Date(now);
        cycleDate.setMonth(cycleDate.getMonth() - numCycles);
        for (let c = 0; c < numCycles; c++) {
          const estrusStart = new Date(cycleDate);
          const estrusEnd = new Date(estrusStart);
          estrusEnd.setHours(estrusEnd.getHours() + randInt(12, 36));
          cycleLog.push({ estrusStart, estrusEnd });
          cycleDate = new Date(cycleDate);
          cycleDate.setDate(cycleDate.getDate() + randInt(18, 24)); // ~21 day cycle
        }
      }

      const statuses: string[] =
        sex === 'bull' || sex === 'steer'
          ? ['open']
          : ['open', 'open', 'bred', 'pregnant', 'lactating'];

      cattleData.push({
        tag: `${sex.charAt(0).toUpperCase()}${String(tagCounter).padStart(4, '0')}`,
        name: ageMonths < 36 ? undefined : `${breed} ${tagCounter}`,
        breed,
        sex,
        dateOfBirth: dob,
        weight: Math.round(baseWeight),
        reproductiveStatus: pick(statuses),
        calvingHistory,
        cycleLog,
      });

      tagCounter++;
    }
  }

  const insertedCattle = await CattleModel.insertMany(cattleData);
  console.log(`Inserted ${insertedCattle.length} cattle.`);

  // Index by sex for proximity generation
  const bulls = insertedCattle.filter((c: any) => c.sex === 'bull');
  const females = insertedCattle.filter((c: any) =>
    ['cow', 'heifer'].includes(c.sex),
  );

  // Generate proximity events (30 days)
  console.log('Generating proximity events (30 days)...');
  const proximityBatch: any[] = [];
  const thirtyDaysAgo = new Date(now);
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  // Create ~40 breeding-like proximity sessions (close contact)
  for (let s = 0; s < 40; s++) {
    const bull = pick(bulls);
    const female = pick(females);
    const sessionStart = randomDate(thirtyDaysAgo, now);
    const sessionDuration = randInt(10, 45); // minutes

    for (let m = 0; m < sessionDuration; m += 2) {
      const ts = new Date(sessionStart);
      ts.setMinutes(ts.getMinutes() + m);
      proximityBatch.push({
        animalA: bull._id,
        animalB: female._id,
        distanceMeters: rand(0.3, 1.8), // Within breeding threshold
        timestamp: ts,
        location: { lat: 32.5 + rand(-0.01, 0.01), lng: -99.7 + rand(-0.01, 0.01) },
      });
    }
  }

  // Create ~500 casual proximity events (general herd movement)
  for (let e = 0; e < 500; e++) {
    const a = pick(insertedCattle);
    let b = pick(insertedCattle);
    while (b._id.equals(a._id)) b = pick(insertedCattle);

    proximityBatch.push({
      animalA: a._id,
      animalB: b._id,
      distanceMeters: rand(3, 50),
      timestamp: randomDate(thirtyDaysAgo, now),
      location: { lat: 32.5 + rand(-0.05, 0.05), lng: -99.7 + rand(-0.05, 0.05) },
    });
  }

  // Batch insert proximity events
  const BATCH_SIZE = 5000;
  for (let i = 0; i < proximityBatch.length; i += BATCH_SIZE) {
    await ProximityModel.insertMany(proximityBatch.slice(i, i + BATCH_SIZE));
  }
  console.log(`Inserted ${proximityBatch.length} proximity events.`);

  // Generate nutrition logs
  console.log('Generating nutrition logs...');
  const nutritionBatch: any[] = [];

  // Generate 7 days of nutrition for a sample of 500 cattle
  const sampleCattle = insertedCattle.slice(0, 500);
  for (const animal of sampleCattle) {
    for (let d = 0; d < 7; d++) {
      const date = new Date(now);
      date.setDate(date.getDate() - d);
      date.setHours(8, 0, 0, 0);

      nutritionBatch.push({
        animal: animal._id,
        date,
        feedType: pick(FEED_TYPES),
        quantityKg: Math.round(rand(8, 25) * 10) / 10,
        supplements:
          Math.random() > 0.5
            ? [{ name: pick(SUPPLEMENTS), amountG: randInt(20, 200) }]
            : [],
        bodyConditionScore: randInt(4, 8),
      });
    }
  }

  for (let i = 0; i < nutritionBatch.length; i += BATCH_SIZE) {
    await NutritionModel.insertMany(nutritionBatch.slice(i, i + BATCH_SIZE));
  }
  console.log(`Inserted ${nutritionBatch.length} nutrition logs.`);

  console.log('Seed complete!');
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});

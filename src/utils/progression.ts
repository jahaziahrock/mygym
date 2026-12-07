import {
  BodyMeasurement,
  EquipmentMode,
  ExperienceLevel,
  Exercise,
  MuscleGroup,
  SplitId,
  UserProfile,
  WorkoutSessionLog,
} from "../types/training";
import { getNextAchievableWeight, solvePlateSetup } from "./plateCalculator";
import { EXERCISE_MAP } from "../data/exercises";

export interface ProgressionRecommendation {
  recommendedWeightKg: number;
  reason: string;
  actionType: "increase_weight" | "add_reps_tempo" | "starter";
}

export function getSmartProgression(
  exercise: Exercise,
  logs: WorkoutSessionLog[],
  level: ExperienceLevel
): ProgressionRecommendation {
  // Cari riwayat terakhir untuk latihan ini
  for (const session of logs) {
    const found = session.exercises.find((e) => e.exerciseId === exercise.id);
    if (found && found.sets.length > 0) {
      const lastSets = found.sets;
      const avgWeight =
        lastSets.reduce((sum, s) => sum + s.weightKg, 0) / lastSets.length;
      const minReps = Math.min(...lastSets.map((s) => s.reps));
      const avgRir =
        lastSets.reduce((sum, s) => sum + s.rir, 0) / lastSets.length;

      // Parse target max reps from repRange e.g. "10–15" -> 15
      const numbers = exercise.repRange.match(/\d+/g)?.map(Number) ?? [10, 12];
      const upperRep = numbers[numbers.length - 1] ?? 12;

      const snappedCurrent = solvePlateSetup(avgWeight, exercise.equipmentMode).actualWeightKg;

      if (minReps >= upperRep && avgRir >= 1.5) {
        const nextKg = getNextAchievableWeight(snappedCurrent, exercise.equipmentMode);
        if (nextKg !== null) {
          return {
            recommendedWeightKg: nextKg,
            reason: `Sesi lalu tuntas ${minReps}+ rep (RIR ${avgRir.toFixed(1)}). Naikkan beban ke ${nextKg} kg.`,
            actionType: "increase_weight",
          };
        }
        return {
          recommendedWeightKg: snappedCurrent,
          reason: `Beban sudah di puncak konfigurasi (${snappedCurrent} kg). Gunakan tempo turun 4 detik + jeda bawah 2 detik atau Lengthened Partials.`,
          actionType: "add_reps_tempo",
        };
      }

      return {
        recommendedWeightKg: snappedCurrent,
        reason: `Pertahankan ${snappedCurrent} kg dan targetkan +1–2 repetisi lebih banyak atau teknik lebih rapi dibanding sesi lalu.`,
        actionType: "add_reps_tempo",
      };
    }
  }

  const starter = solvePlateSetup(
    exercise.starterWeightKg[level],
    exercise.equipmentMode
  ).actualWeightKg;

  return {
    recommendedWeightKg: starter,
    reason: `Beban awal yang disarankan untuk level ${level} guna menjaga form sempurna (${exercise.tempo}).`,
    actionType: "starter",
  };
}

export function calculateNutritionTargets(
  weightKg: number,
  heightCm: number,
  age: number,
  gender: "male" | "female",
  activityFactor: number,
  goal: "recomp" | "lean_gain" | "fat_loss"
): { bmr: number; tdee: number; targetCalories: number; proteinG: number; fatG: number; carbsG: number } {
  // Mifflin-St Jeor Equation
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  const bmr = Math.round(gender === "male" ? base + 5 : base - 161);
  const tdee = Math.round(bmr * activityFactor);

  let targetCalories = tdee;
  if (goal === "recomp") targetCalories = Math.round(tdee - 150);
  if (goal === "fat_loss") targetCalories = Math.round(tdee - 400);
  if (goal === "lean_gain") targetCalories = Math.round(tdee + 200);

  // Protein: 1.8 - 2.0 g/kg untuk body recomposition optimal
  const proteinMultiplier = goal === "fat_loss" ? 2.1 : goal === "recomp" ? 1.9 : 1.8;
  const proteinG = Math.round(weightKg * proteinMultiplier);
  const fatG = Math.round((targetCalories * 0.25) / 9);
  const remainingCals = Math.max(0, targetCalories - proteinG * 4 - fatG * 9);
  const carbsG = Math.round(remainingCals / 4);

  return { bmr, tdee, targetCalories, proteinG, fatG, carbsG };
}

export function computeMuscleDistribution(logs: WorkoutSessionLog[]): {
  group: MuscleGroup;
  sets: number;
  volumeKg: number;
}[] {
  const groups = Object.values(MuscleGroup);
  const map = new Map<MuscleGroup, { sets: number; volumeKg: number }>();
  for (const g of groups) {
    map.set(g, { sets: 0, volumeKg: 0 });
  }

  for (const session of logs) {
    for (const ex of session.exercises) {
      const def = EXERCISE_MAP.get(ex.exerciseId);
      const group = def?.muscleGroup ?? ex.muscleGroup;
      const entry = map.get(group) ?? { sets: 0, volumeKg: 0 };
      const multiplier = ex.equipmentMode === EquipmentMode.DUMBBELL_PAIR ? 2 : 1;
      for (const s of ex.sets) {
        entry.sets += 1;
        entry.volumeKg += s.weightKg * multiplier * s.reps;
      }
      map.set(group, entry);
    }
  }

  return groups.map((group) => ({
    group,
    sets: map.get(group)?.sets ?? 0,
    volumeKg: Math.round(map.get(group)?.volumeKg ?? 0),
  }));
}

export const WEEKLY_VOLUME_TARGETS: Record<
  MuscleGroup,
  { minSets: number; optimalSets: number }
> = {
  [MuscleGroup.CHEST]: { minSets: 10, optimalSets: 14 },
  [MuscleGroup.BACK]: { minSets: 12, optimalSets: 16 },
  [MuscleGroup.SHOULDERS]: { minSets: 10, optimalSets: 16 },
  [MuscleGroup.LEGS]: { minSets: 10, optimalSets: 16 },
  [MuscleGroup.ARMS]: { minSets: 8, optimalSets: 14 },
  [MuscleGroup.CORE]: { minSets: 6, optimalSets: 10 },
};

export function getDefaultProfile(): UserProfile {
  const nutrition = calculateNutritionTargets(68, 170, 27, "male", 1.45, "recomp");
  return {
    name: "Atlet Rumah",
    level: ExperienceLevel.BEGINNER,
    activeSplit: SplitId.PRO_V_TAPER_4,
    mesocycleWeek: 1,
    heightCm: 170,
    age: 27,
    gender: "male",
    activityFactor: 1.45,
    targetGoal: "recomp",
    dailyProteinTargetG: nutrition.proteinG,
    dailyCalorieTarget: nutrition.targetCalories,
  };
}

export function getTodayDayIndex(): number {
  const jsDay = new Date().getDay(); // 0=Sun, 1=Mon...
  return jsDay === 0 ? 6 : jsDay - 1; // 0=Senin .. 6=Minggu
}

export const STORAGE_KEYS = {
  PROFILE: "bentuk20_profile_v1",
  LOGS: "bentuk20_logs_v1",
  MEASUREMENTS: "bentuk20_measurements_v1",
};

export function createInitialSeedMeasurement(): BodyMeasurement[] {
  const today = new Date().toISOString().slice(0, 10);
  return [
    {
      id: "seed-1",
      dateISO: today,
      weightKg: 68.0,
      waistCm: 80.0,
      chestCm: 95.0,
      armCm: 32.0,
      thighCm: 54.0,
      energyScore: 4,
    },
  ];
}

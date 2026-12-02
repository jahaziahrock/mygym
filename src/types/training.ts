export enum EquipmentMode {
  DUMBBELL_PAIR = "dumbbell_pair",
  DUMBBELL_SINGLE = "dumbbell_single",
  BARBELL_40CM = "barbell_40cm",
  BODYWEIGHT_WEIGHTED = "bodyweight_weighted",
}

export enum MuscleGroup {
  CHEST = "Dada",
  BACK = "Punggung",
  SHOULDERS = "Bahu",
  LEGS = "Kaki & Glutes",
  ARMS = "Lengan (Biceps & Triceps)",
  CORE = "Core & Pinggang",
}

export enum ExperienceLevel {
  BEGINNER = "Pemula",
  INTERMEDIATE = "Menengah",
}

export enum SplitId {
  UPPER_LOWER_4 = "upper_lower_4",
  FULL_BODY_3 = "full_body_3",
  RECOMP_5 = "recomp_5",
}

export interface Exercise {
  id: string;
  name: string;
  englishName: string;
  muscleGroup: MuscleGroup;
  secondaryMuscles: string[];
  equipmentMode: EquipmentMode;
  diagramKey:
    | "floor_press"
    | "overhead_press"
    | "bent_row"
    | "single_row"
    | "rdl"
    | "bulgarian_split"
    | "goblet_squat"
    | "glute_bridge"
    | "lateral_raise"
    | "rear_delt_fly"
    | "curl"
    | "overhead_triceps"
    | "pullover"
    | "dead_bug"
    | "suitcase_carry";
  impactRating: "Sangat Tinggi (Kompon)" | "Tinggi (Isolasi Strategis)";
  defaultSets: number;
  repRange: string;
  tempo: string;
  restSeconds: number;
  starterWeightKg: {
    [ExperienceLevel.BEGINNER]: number;
    [ExperienceLevel.INTERMEDIATE]: number;
  };
  scienceNote: string;
  cues: string[];
  overloadStrategy: string;
}

export interface ProgramExercise {
  exerciseId: string;
  sets: number;
  repRange: string;
  restSeconds: number;
  tempo: string;
  note?: string;
}

export interface ScheduleDay {
  dayIndex: number; // 0 = Senin .. 6 = Minggu
  dayName: string;
  isRestDay: boolean;
  title: string;
  focus: string;
  estimatedMinutes: number;
  exercises: ProgramExercise[];
  restActivity?: string;
}

export interface SplitProgram {
  id: SplitId;
  name: string;
  tagline: string;
  frequencyLabel: string;
  idealFor: string;
  days: ScheduleDay[];
}

export interface LoggedSet {
  setNumber: number;
  weightKg: number;
  reps: number;
  rir: number; // Reps in reserve (0 = failure, 2 = 2 reps left)
  completedAt: string;
}

export interface LoggedExercise {
  exerciseId: string;
  exerciseName: string;
  muscleGroup: MuscleGroup;
  equipmentMode: EquipmentMode;
  sets: LoggedSet[];
}

export interface WorkoutSessionLog {
  id: string;
  dateISO: string;
  dayTitle: string;
  splitId: SplitId;
  durationMinutes: number;
  totalVolumeKg: number;
  exercises: LoggedExercise[];
  sessionNotes?: string;
}

export interface BodyMeasurement {
  id: string;
  dateISO: string;
  weightKg: number;
  waistCm?: number;
  chestCm?: number;
  shoulderCm?: number;
  armCm?: number;
  thighCm?: number;
  hipCm?: number;
  energyScore?: number; // 1-5
}

export interface UserProfile {
  name: string;
  level: ExperienceLevel;
  activeSplit: SplitId;
  heightCm: number;
  age: number;
  gender: "male" | "female";
  activityFactor: number;
  targetGoal: "recomp" | "lean_gain" | "fat_loss";
  dailyProteinTargetG: number;
  dailyCalorieTarget: number;
}

export interface PlateCombination {
  mode: EquipmentMode;
  targetWeightKg: number;
  actualWeightKg: number; // Per dumbbell for dumbbell modes, total barbell for barbell mode
  totalSetLoadKg: number; // Total load across both hands/bar
  perSidePlates: number[]; // e.g., [2.0, 1.5, 1.25]
  barWeightKg: number;
  label: string;
  platesUsedSummary: string;
}

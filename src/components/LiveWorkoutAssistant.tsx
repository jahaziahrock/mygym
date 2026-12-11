import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronRight,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Plus,
  SkipForward,
  Timer,
  Volume2,
  VolumeX,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  EquipmentMode,
  ExperienceLevel,
  LoggedExercise,
  LoggedSet,
  ScheduleDay,
  SplitId,
  WorkoutSessionLog,
} from "../types/training";
import { EXERCISE_MAP, EXERCISES } from "../data/exercises";
import { MESOCYCLE_WEEKS } from "../data/programs";
import { getAllAchievableOptions, solvePlateSetup } from "../utils/plateCalculator";
import { getSmartProgression } from "../utils/progression";
import { playCueTone, unlockAudio } from "../utils/sound";
import { PlateRackVisualizer } from "./PlateRackVisualizer";
import { ExerciseDiagram } from "./ExerciseDiagram";

interface LiveWorkoutAssistantProps {
  day: ScheduleDay;
  splitId: SplitId;
  level: ExperienceLevel;
  mesocycleWeek: number;
  previousLogs: WorkoutSessionLog[];
  onFinishSession: (log: WorkoutSessionLog) => void;
  onCancel: () => void;
}

export const LiveWorkoutAssistant: React.FC<LiveWorkoutAssistantProps> = ({
  day,
  splitId,
  level,
  mesocycleWeek,
  previousLogs,
  onFinishSession,
  onCancel,
}) => {
  const activeMeso =
    MESOCYCLE_WEEKS.find((m) => m.week === mesocycleWeek) ?? MESOCYCLE_WEEKS[0];

  // Jika dibuka pada hari istirahat, sediakan sesi Full-Body Ringan opsional
  const sessionPlan = day.isRestDay
    ? [
        { exerciseId: "db_goblet_squat", sets: 2, repRange: "12–15", restSeconds: 75, tempo: "3-1-1-0" },
        { exerciseId: "bw_deficit_pushup", sets: 2, repRange: "10–15", restSeconds: 75, tempo: "3-1-1-0" },
        { exerciseId: "db_single_arm_row", sets: 2, repRange: "12 / sisi", restSeconds: 60, tempo: "2-1-3-1" },
        { exerciseId: "db_weighted_dead_bug", sets: 2, repRange: "10 / sisi", restSeconds: 60, tempo: "3-1-1-0" },
      ]
    : day.exercises.map((item) => ({
        ...item,
        sets: mesocycleWeek === 6 ? Math.max(1, item.sets - 1) : item.sets,
      }));

  const prefersReducedMotion = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [prepCountdown, setPrepCountdown] = useState<number | null>(5);
  const [prepTotalSeconds, setPrepTotalSeconds] = useState<number>(5);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [restRemaining, setRestRemaining] = useState<number>(0);
  const [restTotalSeconds, setRestTotalSeconds] = useState<number>(90);
  const [restModalOpen, setRestModalOpen] = useState<boolean>(true);
  const [restPaused, setRestPaused] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [sessionNotes, setSessionNotes] = useState<string>("");

  // State input set saat ini
  const currentPlanItem = sessionPlan[activeIdx];
  const currentExercise =
    EXERCISE_MAP.get(currentPlanItem?.exerciseId ?? "") ?? EXERCISES[0];
  const currentIntensityMethod =
    currentPlanItem?.intensityMethod ?? currentExercise.intensityMethodDefault;
  const progression = getSmartProgression(currentExercise, previousLogs, level);

  const [loggedByExercise, setLoggedByExercise] = useState<Record<string, LoggedSet[]>>({});
  const [inputWeight, setInputWeight] = useState<number>(progression.recommendedWeightKg);
  const [inputReps, setInputReps] = useState<number>(12);
  const [inputRir, setInputRir] = useState<number>(activeMeso.targetRir);

  // Sync inputWeight & target RIR saat berpindah gerakan
  useEffect(() => {
    const ex = EXERCISE_MAP.get(sessionPlan[activeIdx]?.exerciseId ?? "") ?? EXERCISES[0];
    const rec = getSmartProgression(ex, previousLogs, level);
    const existing = loggedByExercise[ex.id];
    if (existing && existing.length > 0) {
      const last = existing[existing.length - 1];
      setInputWeight(last.weightKg);
      setInputReps(last.reps);
      setInputRir(last.rir);
    } else {
      setInputWeight(rec.recommendedWeightKg);
      const nums = ex.repRange.match(/\d+/g)?.map(Number) ?? [10, 12];
      setInputReps(nums[0] ?? 10);
      setInputRir(activeMeso.targetRir);
    }
  }, [activeIdx, activeMeso.targetRir]);

  // Countdown persiapan sebelum latihan dimulai (5 -> 4 -> 3 -> 2 -> 1 -> MULAI!)
  useEffect(() => {
    if (prepCountdown === null) return;

    if (soundEnabled) {
      if (prepCountdown === 3 || prepCountdown === 2 || prepCountdown === 1) {
        void playCueTone("tick");
      } else if (prepCountdown === 0) {
        void playCueTone("go");
      }
    }

    const delayMs = prepCountdown === 0 ? 750 : 1000;
    const timer = window.setTimeout(() => {
      setPrepCountdown((prev) => {
        if (prev === null) return null;
        if (prev <= 0) return null;
        return prev - 1;
      });
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [prepCountdown, soundEnabled]);

  // Timer sesi total (aktif setelah countdown persiapan selesai)
  useEffect(() => {
    if (prepCountdown !== null) return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [prepCountdown]);

  // Timer istirahat
  const prevRestRef = useRef<number>(0);
  useEffect(() => {
    if (restRemaining <= 0 || restPaused) return;
    const interval = window.setInterval(() => {
      setRestRemaining((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [restRemaining, restPaused]);

  useEffect(() => {
    if (soundEnabled) {
      if (
        prevRestRef.current > restRemaining &&
        (restRemaining === 3 || restRemaining === 2 || restRemaining === 1)
      ) {
        void playCueTone("tick");
      } else if (prevRestRef.current > 0 && restRemaining === 0) {
        void playCueTone("rest_done");
      }
    }
    prevRestRef.current = restRemaining;
  }, [restRemaining, soundEnabled]);

  const achievableWeights = getAllAchievableOptions(currentExercise.equipmentMode);
  const activePlateCombo = solvePlateSetup(inputWeight, currentExercise.equipmentMode);
  const currentSets = loggedByExercise[currentExercise.id] ?? [];

  const handleLogSet = (customRestSeconds?: number) => {
    unlockAudio();
    if (soundEnabled) {
      void playCueTone("set_logged");
    }

    const newSet: LoggedSet = {
      setNumber: currentSets.length + 1,
      weightKg: activePlateCombo.actualWeightKg,
      reps: Math.max(1, inputReps),
      rir: inputRir,
      completedAt: new Date().toISOString(),
    };

    setLoggedByExercise((prev) => ({
      ...prev,
      [currentExercise.id]: [...(prev[currentExercise.id] ?? []), newSet],
    }));

    const nextRest =
      customRestSeconds ?? currentPlanItem?.restSeconds ?? currentExercise.restSeconds;
    setRestTotalSeconds(nextRest);
    setRestRemaining(nextRest);
    setRestModalOpen(true);
    setRestPaused(false);
  };

  const handleAdjustRest = (delta: number) => {
    unlockAudio();
    setRestRemaining((prev) => {
      const updated = Math.max(0, prev + delta);
      if (updated > restTotalSeconds) {
        setRestTotalSeconds(updated);
      }
      return updated;
    });
  };

  const handleStartNow = () => {
    unlockAudio();
    if (soundEnabled) {
      void playCueTone("go");
    }
    setPrepCountdown(null);
  };

  const handleTestSound = () => {
    unlockAudio();
    setSoundEnabled(true);
    void playCueTone("rest_done");
  };

  const totalSetsCompleted = Object.values(loggedByExercise).reduce(
    (sum, sets) => sum + sets.length,
    0
  );
  const totalTargetSets = sessionPlan.reduce((sum, item) => sum + item.sets, 0);

  const computeTotalVolume = () => {
    let vol = 0;
    for (const item of sessionPlan) {
      const ex = EXERCISE_MAP.get(item.exerciseId);
      const sets = loggedByExercise[item.exerciseId] ?? [];
      const mult = ex?.equipmentMode === EquipmentMode.DUMBBELL_PAIR ? 2 : 1;
      for (const s of sets) {
        vol += s.weightKg * mult * s.reps;
      }
    }
    return Math.round(vol);
  };

  const handleCompleteWorkout = () => {
    const exercises: LoggedExercise[] = sessionPlan
      .map((item) => {
        const ex = EXERCISE_MAP.get(item.exerciseId);
        const sets = loggedByExercise[item.exerciseId] ?? [];
        if (!ex || sets.length === 0) return null;
        return {
          exerciseId: ex.id,
          exerciseName: ex.name,
          muscleGroup: ex.muscleGroup,
          equipmentMode: ex.equipmentMode,
          sets,
        };
      })
      .filter((x): x is LoggedExercise => x !== null);

    const log: WorkoutSessionLog = {
      id: `sess-${Date.now()}`,
      dateISO: new Date().toISOString(),
      dayTitle: day.isRestDay ? "Sesi Pemulihan Aktif" : day.title,
      splitId,
      durationMinutes: Math.max(1, Math.round(elapsedSec / 60)),
      totalVolumeKg: computeTotalVolume(),
      exercises,
      sessionNotes: sessionNotes.trim() || undefined,
    };

    onFinishSession(log);
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const rirLabel = (rir: number) => {
    if (rir === 0) return "0 (Gagal Penuh)";
    if (rir === 1) return "1 (Berat Optimal)";
    if (rir === 2) return "2 (Ideal Hipertrofi)";
    return "3+ (Masih Ringan)";
  };

  const prepRingRadius = 64;
  const prepRingCircumference = 2 * Math.PI * prepRingRadius;
  const prepProgress =
    prepCountdown === null
      ? 1
      : prepCountdown === 0
      ? 1
      : Math.max(0, Math.min(1, prepCountdown / Math.max(1, prepTotalSeconds)));
  const prepDashOffset = prepRingCircumference * (1 - prepProgress);

  const restRingRadius = 70;
  const restRingCircumference = 2 * Math.PI * restRingRadius;
  const restProgress =
    restTotalSeconds > 0
      ? Math.max(0, Math.min(1, restRemaining / restTotalSeconds))
      : 0;
  const restDashOffset = restRingCircumference * (1 - restProgress);

  return (
    <div className="space-y-6">
      {/* Overlay Animasi Countdown Siap-Siap Sebelum Mulai Latihan */}
      <AnimatePresence>
        {prepCountdown !== null && (
          <motion.div
            key="prep-countdown-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.05 : 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-label="Hitung mundur persiapan latihan"
            className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
              animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 text-center shadow-2xl space-y-6"
            >
              <div className="space-y-1">
                <p className="text-xs font-medium text-rose-600">
                  Persiapan Sesi Latihan
                </p>
                <h2 className="text-xl font-display font-bold text-slate-950">
                  {day.isRestDay ? "Sesi Mobilitas & Penguatan Ringan" : day.title}
                </h2>
                <p className="text-xs text-slate-500">
                  Siapkan posisi tubuh, napas, dan rakitan pelat untuk gerakan pertama.
                </p>
              </div>

              {/* Lingkaran Animasi Countdown */}
              <div className="relative w-44 h-44 mx-auto flex items-center justify-center">
                <svg
                  viewBox="0 0 160 160"
                  className="w-full h-full -rotate-90"
                  aria-hidden="true"
                >
                  <circle
                    cx="80"
                    cy="80"
                    r={prepRingRadius}
                    fill="none"
                    stroke="#F1F5F9"
                    strokeWidth="10"
                  />
                  <circle
                    cx="80"
                    cy="80"
                    r={prepRingRadius}
                    fill="none"
                    stroke={prepCountdown === 0 ? "#059669" : "#E11D48"}
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={prepRingCircumference}
                    strokeDashoffset={prepDashOffset}
                    style={{
                      transition: prefersReducedMotion
                        ? "none"
                        : "stroke-dashoffset 0.9s linear, stroke 0.2s ease",
                    }}
                  />
                </svg>

                <motion.div
                  key={prepCountdown}
                  initial={
                    prefersReducedMotion ? { opacity: 0 } : { opacity: 0.4, scale: 1.2 }
                  }
                  animate={
                    prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }
                  }
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-0 flex flex-col items-center justify-center"
                >
                  <span
                    className={`font-mono-num font-bold tracking-tight ${
                      prepCountdown === 0
                        ? "text-3xl text-emerald-600"
                        : "text-6xl text-slate-950"
                    }`}
                  >
                    {prepCountdown === 0 ? "MULAI" : prepCountdown}
                  </span>
                  <span className="text-xs text-slate-500 mt-1">
                    {prepCountdown === 0 ? "Set pertama siap" : "detik lagi"}
                  </span>
                </motion.div>
              </div>

              {/* Info Gerakan Pertama & Pelat */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-left space-y-1">
                <p className="text-[11px] font-medium text-slate-500">
                  Gerakan Pertama · Target {currentPlanItem?.sets ?? 3} × {currentPlanItem?.repRange}
                </p>
                <p className="text-sm font-display font-bold text-slate-950">
                  {currentExercise.name}
                </p>
                <p className="text-xs font-mono-num text-rose-600 font-semibold">
                  {activePlateCombo.actualWeightKg} kg · {activePlateCombo.platesUsedSummary}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    unlockAudio();
                    setPrepCountdown((prev) => {
                      const next = (prev ?? 0) + 5;
                      setPrepTotalSeconds((t) => Math.max(t, next));
                      return next;
                    });
                  }}
                  className="px-4 py-3 min-h-[44px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-mono-num font-semibold text-slate-800 cursor-pointer whitespace-nowrap"
                >
                  +5 Detik
                </button>
                <button
                  type="button"
                  onClick={handleStartNow}
                  className="flex-1 px-5 py-3 min-h-[44px] rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
                >
                  Mulai Sekarang
                </button>
                <button
                  type="button"
                  onClick={onCancel}
                  className="px-4 py-3 min-h-[44px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-600 cursor-pointer whitespace-nowrap"
                >
                  Batal
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Popup Modal Countdown Istirahat Antar Set (Tampil Langsung di Layar Utama) */}
      <AnimatePresence>
        {restRemaining > 0 && restModalOpen && (
          <motion.div
            key="rest-popup-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.05 : 0.18 }}
            role="dialog"
            aria-modal="true"
            aria-label="Countdown istirahat antar set"
            className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
              animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 shadow-2xl space-y-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-rose-600">
                    Istirahat Antar Set
                  </p>
                  <h2 className="text-lg font-display font-bold text-slate-950">
                    Siapkan Napas &amp; Set Berikutnya
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setRestModalOpen(false)}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-700 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                  Perkecil
                </button>
              </div>

              {/* Ring Countdown Utama */}
              <div className="relative w-44 h-44 mx-auto flex items-center justify-center">
                <svg
                  viewBox="0 0 160 160"
                  className="w-full h-full -rotate-90"
                  aria-hidden="true"
                >
                  <circle
                    cx="80"
                    cy="80"
                    r={restRingRadius}
                    fill="none"
                    stroke="#F1F5F9"
                    strokeWidth="10"
                  />
                  <circle
                    cx="80"
                    cy="80"
                    r={restRingRadius}
                    fill="none"
                    stroke={restRemaining <= 3 ? "#E11D48" : "#0F172A"}
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={restRingCircumference}
                    strokeDashoffset={restDashOffset}
                    style={{
                      transition: prefersReducedMotion
                        ? "none"
                        : "stroke-dashoffset 0.85s linear, stroke 0.2s ease",
                    }}
                  />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span
                    className={`text-4xl font-mono-num font-bold tracking-tight ${
                      restRemaining <= 3 ? "text-rose-600" : "text-slate-950"
                    }`}
                  >
                    {formatTime(restRemaining)}
                  </span>
                  <span className="text-[11px] text-slate-500 mt-1 font-mono-num">
                    {restPaused ? "Timer Dijeda" : `Set ${currentSets.length} selesai`}
                  </span>
                </div>
              </div>

              {/* Info Target Berikutnya */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-xs space-y-1">
                <div className="flex items-center justify-between text-slate-500">
                  <span>Gerakan Aktif</span>
                  <span className="font-mono-num">
                    {currentSets.length} / {currentPlanItem?.sets ?? 3} set
                  </span>
                </div>
                <p className="font-semibold text-slate-950">{currentExercise.name}</p>
                <p className="font-mono-num text-rose-600 font-medium">
                  {activePlateCombo.actualWeightKg} kg · {activePlateCombo.platesUsedSummary}
                </p>
              </div>

              {/* Kontrol Timer */}
              <div className="grid grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => handleAdjustRest(-15)}
                  className="min-h-[44px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-mono-num font-semibold text-slate-800 cursor-pointer"
                >
                  -15s
                </button>
                <button
                  type="button"
                  onClick={() => handleAdjustRest(15)}
                  className="min-h-[44px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-mono-num font-semibold text-slate-800 cursor-pointer"
                >
                  +15s
                </button>
                <button
                  type="button"
                  onClick={() => {
                    unlockAudio();
                    setRestTotalSeconds(15);
                    setRestRemaining(15);
                    setRestPaused(false);
                  }}
                  className="min-h-[44px] rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-xs font-mono-num font-semibold text-rose-700 cursor-pointer"
                >
                  15s Myo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    unlockAudio();
                    setRestPaused((p) => !p);
                  }}
                  className="min-h-[44px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-800 flex items-center justify-center gap-1 cursor-pointer"
                >
                  {restPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                  {restPaused ? "Lanjut" : "Jeda"}
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  unlockAudio();
                  setRestRemaining(0);
                }}
                className="w-full min-h-[46px] rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <SkipForward className="w-4 h-4" />
                Lewati &amp; Lanjut Set Berikutnya
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toolbar Asisten Sesi */}
      <div className="bg-slate-950 text-white rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>Asisten Latihan Langsung</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num text-rose-400">
              {totalSetsCompleted} / {totalTargetSets} set selesai
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num text-slate-300">
              {activeMeso.label}: {activeMeso.phase} (Target RIR {activeMeso.targetRir})
            </span>
          </div>
          <h1 className="text-lg sm:text-xl font-display font-bold">
            {day.isRestDay ? "Sesi Mobilitas & Penguatan Ringan" : day.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono-num">
            Durasi: <span className="text-white font-semibold">{formatTime(elapsedSec)}</span>
          </div>

          <button
            type="button"
            onClick={() => {
              unlockAudio();
              setSoundEnabled((prev) => {
                const next = !prev;
                if (next) {
                  void playCueTone("set_logged");
                }
                return next;
              });
            }}
            className="min-h-[40px] min-w-[40px] px-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
            aria-label={soundEnabled ? "Matikan suara timer" : "Nyalakan suara timer"}
            title={soundEnabled ? "Suara Aktif" : "Suara Mati"}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={handleTestSound}
            className="px-3 py-2 min-h-[40px] rounded-xl bg-slate-900 border border-slate-800 text-xs font-medium text-slate-200 hover:text-white hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            Tes Suara
          </button>

          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-2 min-h-[40px] rounded-xl border border-slate-700 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            Keluar
          </button>

          <button
            type="button"
            onClick={handleCompleteWorkout}
            disabled={totalSetsCompleted === 0}
            className="px-4 py-2 min-h-[40px] rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            Simpan Sesi ({computeTotalVolume()} kg)
          </button>
        </div>
      </div>

      {/* Bar Timer Minimalis Saat Popup Diperkecil */}
      {restRemaining > 0 && !restModalOpen && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0">
              <Timer className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-rose-700">
                Waktu Istirahat Antar Set Berjalan
              </p>
              <p className="text-2xl font-mono-num font-bold text-slate-950">
                {formatTime(restRemaining)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setRestModalOpen(true)}
              className="px-3 py-2 min-h-[40px] rounded-xl bg-white border border-rose-200 text-xs font-semibold text-rose-700 hover:bg-rose-100 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              Buka Popup
            </button>
            <button
              type="button"
              onClick={() => handleAdjustRest(-15)}
              className="px-3 py-2 min-h-[40px] rounded-xl bg-white border border-rose-200 text-xs font-mono-num font-semibold text-slate-800 hover:bg-rose-100 cursor-pointer"
            >
              -15s
            </button>
            <button
              type="button"
              onClick={() => handleAdjustRest(15)}
              className="px-3 py-2 min-h-[40px] rounded-xl bg-white border border-rose-200 text-xs font-mono-num font-semibold text-slate-800 hover:bg-rose-100 cursor-pointer"
            >
              +15s
            </button>
            <button
              type="button"
              onClick={() => {
                unlockAudio();
                setRestPaused((p) => !p);
              }}
              className="px-3 py-2 min-h-[40px] rounded-xl bg-white border border-rose-200 text-xs font-medium text-slate-800 hover:bg-rose-100 flex items-center gap-1 cursor-pointer"
            >
              {restPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              {restPaused ? "Lanjut" : "Jeda"}
            </button>
            <button
              type="button"
              onClick={() => setRestRemaining(0)}
              className="px-3 py-2 min-h-[40px] rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              <SkipForward className="w-3.5 h-3.5" />
              Lewati
            </button>
          </div>
        </div>
      )}

      {/* Main Grid: Kiri Panduan & Input Set, Kanan Rakitan Pelat & Antrean Gerakan */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Kolom Kiri */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row gap-5 items-start">
            <ExerciseDiagram
              diagramKey={currentExercise.diagramKey}
              className="w-full sm:w-52 h-40 shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                <span>
                  Gerakan {activeIdx + 1} dari {sessionPlan.length}
                </span>
                <span aria-hidden="true">·</span>
                <span>{currentExercise.muscleGroup}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num">
                  Target {currentPlanItem?.sets ?? 3} × {currentPlanItem?.repRange}
                </span>
                {currentIntensityMethod !== "Standar" && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-rose-600">
                      Metode: {currentIntensityMethod}
                    </span>
                  </>
                )}
              </div>
              <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-950">
                {currentExercise.name}
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Rujukan Pro: {currentExercise.athleteSource}
              </p>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                {currentExercise.scienceNote}
              </p>
            </div>
          </div>

          {/* Rekomendasi Progresi Cerdas */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-700 space-y-1">
            <div>
              <span className="font-semibold text-slate-950">Saran Pelatih Hari Ini: </span>
              {progression.reason}
            </div>
            <div className="text-slate-600">
              <span className="font-semibold text-slate-800">Strategi Set Akhir: </span>
              {currentExercise.overloadStrategy}
            </div>
          </div>

          {/* Teknik Eksekusi & Tempo */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-900">Panduan Teknik &amp; Tempo</span>
              <span className="font-mono-num text-slate-500">
                Tempo {currentPlanItem?.tempo ?? currentExercise.tempo} (Turun-Jeda-Angkat)
              </span>
            </div>
            <ol className="space-y-1.5 text-xs text-slate-600 list-decimal list-inside">
              {currentExercise.cues.map((cue) => (
                <li key={cue} className="leading-relaxed">
                  {cue}
                </li>
              ))}
            </ol>
          </div>

          {/* Pencatat Set Interaktif */}
          <div className="pt-4 border-t border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-display font-bold text-slate-950">
                Catat Set ke-{currentSets.length + 1}
              </h3>
              <span className="text-xs text-slate-500 font-mono-num">
                {currentSets.length} / {currentPlanItem?.sets ?? 3} target set
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label
                  htmlFor="weight-select"
                  className="block text-xs font-medium text-slate-600 mb-1.5"
                >
                  Beban (Sesuai Pelat)
                </label>
                <select
                  id="weight-select"
                  value={activePlateCombo.actualWeightKg}
                  onChange={(e) => setInputWeight(Number(e.target.value))}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm font-mono-num font-semibold text-slate-950"
                >
                  {achievableWeights.map((opt) => (
                    <option key={opt.actualWeightKg} value={opt.actualWeightKg}>
                      {opt.actualWeightKg} kg{" "}
                      {currentExercise.equipmentMode === EquipmentMode.DUMBBELL_PAIR
                        ? "/ tangan"
                        : "total"}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  Repetisi Aktual
                </label>
                <div className="flex items-center border border-slate-300 rounded-xl bg-white min-h-[44px]">
                  <button
                    type="button"
                    onClick={() => setInputReps((r) => Math.max(1, r - 1))}
                    className="w-11 h-11 flex items-center justify-center text-slate-700 hover:bg-slate-100 rounded-l-xl font-bold cursor-pointer"
                    aria-label="Kurangi repetisi"
                  >
                    −
                  </button>
                  <span className="flex-1 text-center text-sm font-mono-num font-bold text-slate-950">
                    {inputReps}
                  </span>
                  <button
                    type="button"
                    onClick={() => setInputReps((r) => r + 1)}
                    className="w-11 h-11 flex items-center justify-center text-slate-700 hover:bg-slate-100 rounded-r-xl font-bold cursor-pointer"
                    aria-label="Tambah repetisi"
                  >
                    +
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="rir-select"
                  className="block text-xs font-medium text-slate-600 mb-1.5"
                >
                  Sisa Tenaga (RIR)
                </label>
                <select
                  id="rir-select"
                  value={inputRir}
                  onChange={(e) => setInputRir(Number(e.target.value))}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-xs font-medium text-slate-950"
                >
                  {[0, 1, 2, 3].map((r) => (
                    <option key={r} value={r}>
                      {rirLabel(r)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleLogSet()}
                className="flex-1 min-w-[200px] min-h-[46px] px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Selesai Set {currentSets.length + 1} &amp; Istirahat
              </button>

              <button
                type="button"
                onClick={() => handleLogSet(15)}
                className="min-h-[46px] px-4 py-3 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-mono-num font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Timer className="w-3.5 h-3.5" />
                15s Myo-Reps
              </button>

              {activeIdx < sessionPlan.length - 1 && (
                <button
                  type="button"
                  onClick={() => setActiveIdx((i) => i + 1)}
                  className="min-h-[46px] px-4 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-sm font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  Gerakan Berikutnya
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Riwayat Set pada Gerakan Ini */}
            {currentSets.length > 0 && (
              <div className="pt-2 space-y-1.5">
                <p className="text-xs font-medium text-slate-500">Set Tercatat:</p>
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                  {currentSets.map((s) => (
                    <div
                      key={s.setNumber}
                      className="px-3.5 py-2.5 bg-slate-50/50 flex items-center justify-between text-xs"
                    >
                      <span className="font-mono-num font-semibold text-slate-800">
                        Set {s.setNumber}
                      </span>
                      <span className="font-mono-num text-slate-700">
                        {s.weightKg} kg × {s.reps} rep · RIR {s.rir}
                      </span>
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                        <Check className="w-3.5 h-3.5" />
                        Selesai
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Kolom Kanan: Rakitan Pelat Real-Time & Daftar Gerakan */}
        <div className="lg:col-span-5 space-y-6">
          <PlateRackVisualizer combo={activePlateCombo} />

          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <h3 className="text-sm font-display font-bold text-slate-950 mb-3">
              Urutan Gerakan Sesi Ini
            </h3>
            <div className="divide-y divide-slate-100">
              {sessionPlan.map((item, idx) => {
                const ex = EXERCISE_MAP.get(item.exerciseId);
                if (!ex) return null;
                const doneSets = loggedByExercise[ex.id]?.length ?? 0;
                const isDone = doneSets >= item.sets;
                const isCurrent = idx === activeIdx;

                return (
                  <button
                    key={`${item.exerciseId}-${idx}`}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`w-full py-3 px-3 rounded-xl text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      isCurrent ? "bg-slate-100" : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        0{idx + 1}. {ex.name}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {ex.muscleGroup} · Target {item.sets} set
                      </p>
                    </div>
                    <span
                      className={`text-xs font-mono-num font-semibold shrink-0 ${
                        isDone
                          ? "text-emerald-700"
                          : isCurrent
                          ? "text-rose-600"
                          : "text-slate-500"
                      }`}
                    >
                      {doneSets}/{item.sets}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100">
              <label
                htmlFor="session-notes"
                className="block text-xs font-medium text-slate-600 mb-1.5"
              >
                Catatan Sesi (Opsional)
              </label>
              <textarea
                id="session-notes"
                rows={2}
                value={sessionNotes}
                onChange={(e) => setSessionNotes(e.target.value)}
                placeholder="Misal: Bahu terasa lebih stabil, RDL naik ke 20 kg minggu depan..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

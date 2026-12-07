import React, { useMemo, useState } from "react";
import { BookOpen, Search, Send, Sparkles } from "lucide-react";
import {
  EquipmentMode,
  ExperienceLevel,
  IntensityMethod,
  MuscleGroup,
  UserProfile,
  WorkoutSessionLog,
} from "../types/training";
import { EXERCISES } from "../data/exercises";
import { MESOCYCLE_WEEKS, PRO_ATHLETE_PRINCIPLES } from "../data/programs";
import { solvePlateSetup } from "../utils/plateCalculator";
import { ExerciseDiagram } from "./ExerciseDiagram";

interface ResearchViewProps {
  profile: UserProfile;
  logs: WorkoutSessionLog[];
  weeklyVolumeKg: number;
  bodyWeightKg?: number;
}

const SUGGESTED_QUESTIONS = [
  "Barbel RDL 20 kg sudah terasa ringan di 15 rep, teknik apa yang paling efektif selanjutnya?",
  "Rekomendasi menu makan tinggi protein lokal (~130g/hari) untuk membentuk otot tanpa buncit.",
  "Saya ingin bahu lebih lebar dan pinggang terlihat lebih ramping, gerakan mana yang wajib diprioritaskan?",
];

export const ResearchView: React.FC<ResearchViewProps> = ({
  profile,
  logs,
  weeklyVolumeKg,
  bodyWeightKg,
}) => {
  const [selectedMuscle, setSelectedMuscle] = useState<string>("Semua");
  const [selectedMode, setSelectedMode] = useState<string>("Semua");
  const [selectedMethod, setSelectedMethod] = useState<string>("Semua");
  const [query, setQuery] = useState<string>("");

  // State Pelatih AI
  const [coachQuestion, setCoachQuestion] = useState<string>("");
  const [coachAnswer, setCoachAnswer] = useState<string | null>(null);
  const [coachLoading, setCoachLoading] = useState<boolean>(false);
  const [coachError, setCoachError] = useState<string | null>(null);

  const filteredExercises = useMemo(() => {
    return EXERCISES.filter((ex) => {
      if (selectedMuscle !== "Semua" && ex.muscleGroup !== selectedMuscle) {
        return false;
      }
      if (selectedMode !== "Semua" && ex.equipmentMode !== selectedMode) {
        return false;
      }
      if (selectedMethod !== "Semua" && ex.intensityMethodDefault !== selectedMethod) {
        return false;
      }
      if (query.trim().length > 0) {
        const q = query.toLowerCase();
        return (
          ex.name.toLowerCase().includes(q) ||
          ex.englishName.toLowerCase().includes(q) ||
          ex.muscleGroup.toLowerCase().includes(q) ||
          ex.athleteSource.toLowerCase().includes(q) ||
          ex.scienceNote.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [selectedMuscle, selectedMode, selectedMethod, query]);

  const askCoach = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed) return;
    setCoachLoading(true);
    setCoachError(null);
    setCoachQuestion(trimmed);

    try {
      const recentExercises = logs
        .slice(0, 2)
        .flatMap((l) => l.exercises.map((e) => e.exerciseName));

      const res = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: trimmed,
          context: {
            splitName: profile.activeSplit,
            level: profile.level,
            totalSessions: logs.length,
            weeklyVolumeKg,
            bodyWeightKg,
            targetGoal: profile.targetGoal,
            recentExercises,
          },
        }),
      });

      const data = (await res.json()) as { answer?: string; error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Gagal menghubungi asisten pelatih.");
      }
      setCoachAnswer(data.answer ?? "");
    } catch (err: unknown) {
      setCoachError(
        err instanceof Error ? err.message : "Terjadi kendala saat meminta saran pelatih."
      );
    } finally {
      setCoachLoading(false);
    }
  };

  const modeLabel = (mode: EquipmentMode) => {
    if (mode === EquipmentMode.BARBELL_40CM) return "Barbel 40 cm";
    if (mode === EquipmentMode.DUMBBELL_PAIR) return "2 Dumbel";
    if (mode === EquipmentMode.DUMBBELL_SINGLE) return "1 Dumbel Berat";
    return "Berat Badan";
  };

  return (
    <div className="space-y-8">
      {/* Tanya Pelatih Pribadi AI */}
      <section className="bg-slate-950 text-white rounded-2xl p-6 sm:p-8 border border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="lg:w-5/12 space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Asisten Pelatih Pribadi</span>
            </div>
            <h1 className="text-2xl font-display font-bold">
              Konsultasi Teknik, Modifikasi &amp; Nutrisi
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Tanyakan apa saja mengenai form gerakan, penyesuaian cedera ringan, strategi progresi beban 20 kg, atau pengaturan pola makan sesuai target bentuk tubuh Anda.
            </p>
            <div className="pt-2 space-y-2">
              <p className="text-[11px] text-slate-400">Pertanyaan cepat:</p>
              <div className="flex flex-col gap-2">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={coachLoading}
                    onClick={() => askCoach(q)}
                    className="text-left text-xs px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:w-7/12 space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                askCoach(coachQuestion);
              }}
              className="flex flex-col sm:flex-row gap-2.5"
            >
              <input
                type="text"
                value={coachQuestion}
                onChange={(e) => setCoachQuestion(e.target.value)}
                placeholder="Contoh: Bagaimana modifikasi Bulgarian Split Squat agar lutut lebih nyaman?"
                className="flex-1 min-h-[44px] px-4 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
              <button
                type="submit"
                disabled={coachLoading || !coachQuestion.trim()}
                className="min-h-[44px] px-5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Send className="w-4 h-4" />
                {coachLoading ? "Menganalisis..." : "Tanya Pelatih"}
              </button>
            </form>

            {coachError && (
              <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-800 text-xs text-rose-200">
                {coachError}
              </div>
            )}

            {coachAnswer && (
              <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-slate-100 leading-relaxed whitespace-pre-line">
                {coachAnswer}
              </div>
            )}

            {!coachAnswer && !coachError && !coachLoading && (
              <div className="p-5 rounded-xl bg-slate-900/50 border border-slate-800/80 text-xs text-slate-400">
                Jawaban pelatih akan memperhitungkan inventaris pelat 20 kg Anda (1.25 kg × 4, 1.5 kg × 4, 2.0 kg × 4, konektor barbel 40 cm) dan riwayat latihan yang tercatat.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Metodologi Atlet Profesional & Periodisasi 6 Minggu */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-950">
            Metodologi Atlet Profesional &amp; Periodisasi 6 Minggu
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-3xl">
            Sintesis protokol hipertrofi atlet dan peneliti modern agar set dumbel &amp; barbel 20 kg mampu menghasilkan pembentukan tubuh setara fasilitas gym lengkap.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PRO_ATHLETE_PRINCIPLES.map((item) => (
            <div
              key={item.athlete}
              className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5"
            >
              <p className="text-xs font-medium text-rose-600">{item.athlete}</p>
              <h3 className="text-sm font-display font-bold text-slate-950">
                {item.principle}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {item.application20Kg}
              </p>
            </div>
          ))}
        </div>

        <div className="overflow-x-auto pt-2">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-4 font-medium">Tahap</th>
                <th className="py-2 pr-4 font-medium">Fokus Fase</th>
                <th className="py-2 pr-4 font-medium">Target RIR</th>
                <th className="py-2 font-medium">Instruksi Eksekusi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {MESOCYCLE_WEEKS.map((w) => {
                const isActive = w.week === profile.mesocycleWeek;
                return (
                  <tr key={w.week} className={isActive ? "bg-rose-50/60" : ""}>
                    <td className="py-2.5 pr-4 font-semibold text-slate-950 whitespace-nowrap">
                      {w.label}
                      {isActive && (
                        <span className="ml-1.5 text-[11px] font-medium text-rose-600">
                          · Aktif
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 pr-4 font-medium text-slate-800 whitespace-nowrap">
                      {w.phase}
                    </td>
                    <td className="py-2.5 pr-4 font-mono-num font-semibold text-rose-600 whitespace-nowrap">
                      RIR {w.targetRir}
                    </td>
                    <td className="py-2.5 text-slate-600">{w.summary}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Pustaka Riset Gerakan Berdampak Langsung */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 mb-1">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Riset Biomekanika &amp; Aktivasi EMG</span>
            </div>
            <h2 className="text-2xl font-display font-bold text-slate-950">
              {EXERCISES.length} Gerakan Efisiensi Tertinggi untuk Set 20 KG
            </h2>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">
              Dipilih berdasarkan studi aktivasi otot (EMG), kurva ketegangan puncak, dan prinsip atlet profesional untuk dampak pembentukan tubuh maksimal.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari gerakan, atlet, atau otot..."
              className="w-full min-h-[42px] pl-10 pr-4 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>
        </div>

        {/* Filter Otot, Mode Alat & Metode Intensitas */}
        <div className="space-y-3 pb-4 border-b border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {["Semua", ...Object.values(MuscleGroup)].map((group) => (
                <button
                  key={group}
                  type="button"
                  onClick={() => setSelectedMuscle(group)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    selectedMuscle === group
                      ? "bg-slate-950 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {group}
                </button>
              ))}
            </div>

            <div className="inline-flex p-1 bg-slate-100 rounded-xl self-start">
              {[
                { id: "Semua", label: "Semua Alat" },
                { id: EquipmentMode.DUMBBELL_PAIR, label: "2 Dumbel" },
                { id: EquipmentMode.DUMBBELL_SINGLE, label: "1 Dumbel" },
                { id: EquipmentMode.BARBELL_40CM, label: "Barbel 40cm" },
                { id: EquipmentMode.BODYWEIGHT_WEIGHTED, label: "Deficit" },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMode(m.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    selectedMode === m.id
                      ? "bg-white text-slate-950 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-slate-500 mr-1">Metode Pro:</span>
            {(
              [
                "Semua",
                "Myo-Reps",
                "Superset",
                "Mechanical Drop Set",
                "Lengthened Partials",
                "Standar",
              ] as ("Semua" | IntensityMethod)[]
            ).map((method) => (
              <button
                key={method}
                type="button"
                onClick={() => setSelectedMethod(method)}
                className={`px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  selectedMethod === method
                    ? "bg-rose-600 text-white"
                    : "bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200"
                }`}
              >
                {method}
              </button>
            ))}
          </div>
        </div>

        {filteredExercises.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500">
            Tidak ada gerakan yang cocok dengan filter tersebut.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredExercises.map((ex) => {
              const starterBeginner = solvePlateSetup(
                ex.starterWeightKg[ExperienceLevel.BEGINNER],
                ex.equipmentMode
              );
              const starterInter = solvePlateSetup(
                ex.starterWeightKg[ExperienceLevel.INTERMEDIATE],
                ex.equipmentMode
              );

              return (
                <article
                  key={ex.id}
                  className="border border-slate-200 rounded-2xl p-5 flex flex-col justify-between space-y-4 bg-white"
                >
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row gap-4">
                      <ExerciseDiagram
                        diagramKey={ex.diagramKey}
                        className="w-full sm:w-44 h-36 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 mb-1">
                          <span className="font-medium text-rose-600">{ex.muscleGroup}</span>
                          <span aria-hidden="true">·</span>
                          <span>{modeLabel(ex.equipmentMode)}</span>
                          <span aria-hidden="true">·</span>
                          <span>{ex.intensityMethodDefault}</span>
                        </div>
                        <h3 className="text-lg font-display font-bold text-slate-950 leading-snug">
                          {ex.name}
                        </h3>
                        <p className="text-[11px] text-slate-500 mt-1">
                          Rujukan: <span className="font-medium text-slate-700">{ex.athleteSource}</span>
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Otot pendukung: {ex.secondaryMuscles.join(", ")}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs text-slate-700 leading-relaxed">
                      <span className="font-semibold text-slate-950">Alasan Riset: </span>
                      {ex.scienceNote}
                    </p>

                    <div className="text-xs text-slate-600 space-y-1">
                      <p className="font-semibold text-slate-900">Langkah Eksekusi:</p>
                      <ul className="list-disc list-inside space-y-1">
                        {ex.cues.map((c) => (
                          <li key={c}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-slate-600">
                      <span>
                        Target:{" "}
                        <span className="font-mono-num font-semibold text-slate-900">
                          {ex.defaultSets} × {ex.repRange}
                        </span>{" "}
                        · Tempo{" "}
                        <span className="font-mono-num font-semibold text-slate-900">
                          {ex.tempo}
                        </span>
                      </span>
                      <span className="font-mono-num text-slate-900 font-semibold">
                        Pemula {starterBeginner.actualWeightKg} kg / Menengah{" "}
                        {starterInter.actualWeightKg} kg
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      <span className="font-semibold text-slate-700">Progresi Lanjut: </span>
                      {ex.overloadStrategy}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

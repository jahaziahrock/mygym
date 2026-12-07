import React, { useState } from "react";
import { Calendar, ChevronDown, Clock, Dumbbell, Play } from "lucide-react";
import {
  EquipmentMode,
  ExperienceLevel,
  SplitId,
  SplitProgram,
  UserProfile,
  WorkoutSessionLog,
} from "../types/training";
import { MESOCYCLE_WEEKS, SPLIT_PROGRAMS } from "../data/programs";
import { EXERCISE_MAP } from "../data/exercises";
import { getSmartProgression } from "../utils/progression";
import { solvePlateSetup } from "../utils/plateCalculator";
import { ExerciseDiagram } from "./ExerciseDiagram";

interface ScheduleViewProps {
  profile: UserProfile;
  logs: WorkoutSessionLog[];
  todayDayIndex: number;
  onSelectSplit: (splitId: SplitId) => void;
  onUpdateLevel: (level: ExperienceLevel) => void;
  onUpdateMesocycleWeek: (week: number) => void;
  onStartWorkout: (dayIndex: number) => void;
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  profile,
  logs,
  todayDayIndex,
  onSelectSplit,
  onUpdateLevel,
  onUpdateMesocycleWeek,
  onStartWorkout,
}) => {
  const activeProgram: SplitProgram =
    SPLIT_PROGRAMS.find((p) => p.id === profile.activeSplit) ?? SPLIT_PROGRAMS[0];

  const activeMeso =
    MESOCYCLE_WEEKS.find((m) => m.week === profile.mesocycleWeek) ??
    MESOCYCLE_WEEKS[0];

  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(todayDayIndex);
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const selectedDay =
    activeProgram.days.find((d) => d.dayIndex === selectedDayIndex) ??
    activeProgram.days[0];

  const modeBadgeText = (mode: EquipmentMode) => {
    if (mode === EquipmentMode.BARBELL_40CM) return "Barbel 40 cm";
    if (mode === EquipmentMode.DUMBBELL_PAIR) return "2 Dumbel";
    if (mode === EquipmentMode.DUMBBELL_SINGLE) return "1 Dumbel Berat";
    return "Berat Badan";
  };

  return (
    <div className="space-y-8">
      {/* Header & Pemilih Program Split */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-950">
              Jadwal &amp; Periodisasi Latihan Pro
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Pilih pola jadwal mingguan dan minggu Mesocycle 6-tahap yang dioptimalkan untuk set dumbel &amp; barbel 20 kg.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-slate-500">Level:</span>
            <div className="inline-flex p-1 bg-slate-100 rounded-xl">
              {[ExperienceLevel.BEGINNER, ExperienceLevel.INTERMEDIATE].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => onUpdateLevel(lvl)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    profile.level === lvl
                      ? "bg-white text-slate-950 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 4 Pilihan Program */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {SPLIT_PROGRAMS.map((prog) => {
            const isSelected = prog.id === profile.activeSplit;
            return (
              <button
                key={prog.id}
                type="button"
                onClick={() => onSelectSplit(prog.id)}
                className={`text-left p-5 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? "bg-slate-950 text-white border-slate-950"
                    : "bg-slate-50/70 hover:bg-slate-100 text-slate-900 border-slate-200"
                }`}
              >
                <div>
                  <p
                    className={`text-xs mb-1 ${
                      isSelected ? "text-rose-400 font-medium" : "text-slate-500"
                    }`}
                  >
                    {prog.frequencyLabel}
                  </p>
                  <h2 className="text-base font-display font-bold mb-1.5">{prog.name}</h2>
                  <p
                    className={`text-xs leading-relaxed ${
                      isSelected ? "text-slate-300" : "text-slate-600"
                    }`}
                  >
                    {prog.tagline}
                  </p>
                </div>
                <p
                  className={`text-[11px] mt-4 pt-3 border-t ${
                    isSelected
                      ? "border-slate-800 text-slate-300"
                      : "border-slate-200 text-slate-500"
                  }`}
                >
                  {isSelected ? "Program Aktif Saat Ini" : "Klik untuk memilih program ini"}
                </p>
              </button>
            );
          })}
        </div>

        {/* Selector Minggu Mesocycle (1-6) */}
        <div className="pt-5 border-t border-slate-200 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-display font-bold text-slate-950">
                Periodisasi 6 Minggu (RP Strength &amp; Atlet Pro)
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                {activeMeso.label}: <span className="font-semibold text-slate-900">{activeMeso.phase}</span> · Target RIR{" "}
                <span className="font-mono-num font-semibold text-rose-600">{activeMeso.targetRir}</span> — {activeMeso.summary}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {MESOCYCLE_WEEKS.map((m) => {
              const isCurrent = m.week === profile.mesocycleWeek;
              return (
                <button
                  key={m.week}
                  type="button"
                  onClick={() => onUpdateMesocycleWeek(m.week)}
                  className={`px-3 py-2.5 min-h-[44px] rounded-xl border text-left transition-colors cursor-pointer ${
                    isCurrent
                      ? "bg-rose-600 text-white border-rose-600"
                      : "bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200"
                  }`}
                >
                  <div className="text-xs font-semibold whitespace-nowrap">{m.label}</div>
                  <div
                    className={`text-[11px] font-mono-num mt-0.5 whitespace-nowrap ${
                      isCurrent ? "text-rose-100" : "text-slate-500"
                    }`}
                  >
                    RIR {m.targetRir} {m.week === 6 ? "· Deload" : ""}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Selector Hari Senin - Minggu */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6">
          {activeProgram.days.map((day) => {
            const isActive = day.dayIndex === selectedDayIndex;
            const isToday = day.dayIndex === todayDayIndex;
            return (
              <button
                key={day.dayIndex}
                type="button"
                onClick={() => setSelectedDayIndex(day.dayIndex)}
                className={`px-4 py-2.5 min-h-[44px] rounded-xl border text-left transition-colors cursor-pointer shrink-0 ${
                  isActive
                    ? "bg-rose-600 text-white border-rose-600"
                    : "bg-white hover:bg-slate-50 text-slate-800 border-slate-200"
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap">
                  <span>{day.dayName}</span>
                  {isToday && (
                    <span
                      className={`text-[10px] font-medium ${
                        isActive ? "text-rose-100" : "text-rose-600"
                      }`}
                    >
                      · Hari Ini
                    </span>
                  )}
                </div>
                <p
                  className={`text-[11px] mt-0.5 whitespace-nowrap ${
                    isActive ? "text-rose-100" : "text-slate-500"
                  }`}
                >
                  {day.isRestDay ? "Pemulihan" : `${day.exercises.length} gerakan`}
                </p>
              </button>
            );
          })}
        </div>

        {/* Detail Hari Terpilih */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {selectedDay.dayName}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-mono-num">
                <Clock className="w-3.5 h-3.5" />
                ~{selectedDay.estimatedMinutes} menit
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num text-rose-600 font-medium">
                {activeMeso.label} (Target RIR {activeMeso.targetRir})
              </span>
            </div>
            <h3 className="text-xl font-display font-bold text-slate-950">
              {selectedDay.title}
            </h3>
            <p className="text-sm text-slate-600 mt-1">{selectedDay.focus}</p>
            {profile.mesocycleWeek === 6 && !selectedDay.isRestDay && (
              <p className="text-xs text-amber-700 font-medium mt-1.5">
                Fase Deload: kurangi 1 set per gerakan dan berhenti di RIR 3 untuk pemulihan sendi &amp; sistem saraf.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => onStartWorkout(selectedDay.dayIndex)}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Play className="w-4 h-4 fill-current" />
            {selectedDay.isRestDay ? "Catat Sesi Opsional" : "Jalankan Sesi Ini"}
          </button>
        </div>

        {selectedDay.isRestDay ? (
          <div className="py-8 text-center max-w-xl mx-auto">
            <Dumbbell className="w-8 h-8 text-slate-300 mx-auto mb-3" />
            <h4 className="text-base font-display font-semibold text-slate-900 mb-1">
              Otot Bertumbuh Saat Anda Beristirahat
            </h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              {selectedDay.restActivity}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 mt-2">
            {selectedDay.exercises.map((item, idx) => {
              const ex = EXERCISE_MAP.get(item.exerciseId);
              if (!ex) return null;
              const rec = getSmartProgression(ex, logs, profile.level);
              const combo = solvePlateSetup(rec.recommendedWeightKg, ex.equipmentMode);
              const effectiveMethod = item.intensityMethod ?? ex.intensityMethodDefault;
              const effectiveSets =
                profile.mesocycleWeek === 6 ? Math.max(1, item.sets - 1) : item.sets;

              const rowKey = `${selectedDay.dayIndex}-${item.exerciseId}-${idx}`;
              const isExpanded = expandedKey === rowKey;

              return (
                <div key={rowKey} className="py-4 space-y-3">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono-num font-semibold text-slate-700">
                          0{idx + 1}.
                        </span>
                        <span>{ex.muscleGroup}</span>
                        <span aria-hidden="true">·</span>
                        <span>{modeBadgeText(ex.equipmentMode)}</span>
                        {effectiveMethod !== "Standar" && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-rose-600">
                              {effectiveMethod}
                            </span>
                          </>
                        )}
                      </div>
                      <h4 className="text-base font-semibold text-slate-950">{ex.name}</h4>
                      {item.note && (
                        <p className="text-xs text-slate-600">{item.note}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-3 sm:flex sm:items-center gap-4 sm:gap-6 text-xs shrink-0">
                      <div>
                        <p className="text-slate-400">Set × Rep</p>
                        <p className="font-mono-num font-semibold text-slate-900 mt-0.5">
                          {effectiveSets} × {item.repRange}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-400">Tempo / Jeda</p>
                        <p className="font-mono-num font-semibold text-slate-900 mt-0.5">
                          {item.tempo} · {item.restSeconds}s
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-400">Target Beban</p>
                        <p className="font-mono-num font-semibold text-rose-600 mt-0.5">
                          {combo.actualWeightKg} kg
                        </p>
                        <p className="text-[11px] text-slate-500">{combo.platesUsedSummary}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedKey(isExpanded ? null : rowKey)
                        }
                        className="col-span-3 sm:col-span-1 inline-flex items-center justify-center gap-1 px-3 py-2 min-h-[36px] rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-700 cursor-pointer whitespace-nowrap"
                      >
                        {isExpanded ? "Tutup Demo" : "Contoh Gerakan"}
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform ${
                            isExpanded ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="pt-2 flex flex-col sm:flex-row gap-4 items-start bg-slate-50/70 border border-slate-200 rounded-xl p-4">
                      <ExerciseDiagram
                        diagramKey={ex.diagramKey}
                        className="w-full sm:w-48 h-36 shrink-0 bg-white"
                      />
                      <div className="space-y-2 text-xs text-slate-600">
                        <p className="text-[11px] text-slate-500">
                          Referensi Riset: <span className="font-medium text-slate-800">{ex.athleteSource}</span>
                        </p>
                        <p className="font-semibold text-slate-900">
                          Cara Melakukan {ex.name}:
                        </p>
                        <ol className="list-decimal list-inside space-y-1">
                          {ex.cues.map((cue) => (
                            <li key={cue}>{cue}</li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

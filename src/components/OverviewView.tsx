import React, { useState } from "react";
import { ArrowRight, Check, Dumbbell, Flame, Play, RotateCcw, Scale } from "lucide-react";
import {
  EquipmentMode,
  ExperienceLevel,
  ScheduleDay,
  SplitProgram,
  UserProfile,
  WorkoutSessionLog,
} from "../types/training";
import { getAllAchievableOptions, solvePlateSetup } from "../utils/plateCalculator";
import { PlateRackVisualizer } from "./PlateRackVisualizer";
import { TWENTY_KG_TECHNIQUES, WARMUP_PROTOCOL } from "../data/programs";

interface OverviewViewProps {
  profile: UserProfile;
  activeProgram: SplitProgram;
  todaySchedule: ScheduleDay;
  logs: WorkoutSessionLog[];
  weeklyVolumeKg: number;
  sessionsThisWeek: number;
  onStartWorkout: (dayIndex: number) => void;
  onNavigateTab: (tab: "schedule" | "research" | "reports" | "profile") => void;
  onUpdateLevel: (level: ExperienceLevel) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  profile,
  activeProgram,
  todaySchedule,
  logs,
  weeklyVolumeKg,
  sessionsThisWeek,
  onStartWorkout,
  onNavigateTab,
  onUpdateLevel,
}) => {
  const [calcMode, setCalcMode] = useState<EquipmentMode>(EquipmentMode.DUMBBELL_PAIR);
  const achievableOptions = getAllAchievableOptions(calcMode);
  const [selectedWeight, setSelectedWeight] = useState<number>(6.0);
  const [warmupDone, setWarmupDone] = useState<number[]>([]);

  const activeCombo = solvePlateSetup(selectedWeight, calcMode);

  const handleModeSwitch = (mode: EquipmentMode) => {
    setCalcMode(mode);
    const opts = getAllAchievableOptions(mode);
    if (opts.length > 0) {
      const mid = opts[Math.floor(opts.length / 2)];
      setSelectedWeight(mid.actualWeightKg);
    }
  };

  const toggleWarmup = (idx: number) => {
    setWarmupDone((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const targetWorkoutsPerWeek = activeProgram.days.filter((d) => !d.isRestDay).length;

  return (
    <div className="space-y-10">
      {/* Hero Split Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-3">
              <span className="font-medium text-slate-700">{profile.name}</span>
              <span aria-hidden="true">·</span>
              <span>{todaySchedule.dayName}</span>
              <span aria-hidden="true">·</span>
              <span>{activeProgram.name}</span>
              <span aria-hidden="true">·</span>
              <span>Level {profile.level}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num text-rose-600 font-medium">
                Minggu {profile.mesocycleWeek}/6
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-display font-bold text-slate-950 tracking-tight leading-tight mb-3">
              {todaySchedule.isRestDay
                ? "Hari Pemulihan Aktif & Pembentukan"
                : todaySchedule.title}
            </h1>

            <p className="text-base text-slate-600 leading-relaxed max-w-2xl mb-6">
              {todaySchedule.isRestDay
                ? todaySchedule.restActivity
                : `${todaySchedule.focus}. Program ini dirancang khusus untuk set dumbel & barbel 20 kg Anda dengan teknik hipertrofi efisien (~${todaySchedule.estimatedMinutes} menit).`}
            </p>
          </div>

          <div className="space-y-5 pt-4 border-t border-slate-100">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onStartWorkout(todaySchedule.dayIndex)}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Play className="w-4 h-4 fill-current" />
                {todaySchedule.isRestDay ? "Latihan Sesi Opsional" : "Mulai Latihan Hari Ini"}
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab("schedule")}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Lihat Jadwal Mingguan
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <span>Sesuaikan Level Awal:</span>
                <div className="inline-flex p-0.5 bg-slate-100 rounded-lg">
                  {[ExperienceLevel.BEGINNER, ExperienceLevel.INTERMEDIATE].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => onUpdateLevel(lvl)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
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
              <button
                type="button"
                onClick={() => onNavigateTab("research")}
                className="text-slate-700 hover:text-rose-600 font-medium underline underline-offset-4 cursor-pointer whitespace-nowrap"
              >
                Pelajari Riset Gerakan EMG
              </button>
            </div>
          </div>
        </div>

        {/* Foto Alat Asli User + Spesifikasi Inventaris */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col">
          <div className="relative bg-slate-100 h-56 sm:h-64 lg:h-60 overflow-hidden">
            <img
              src="/assets/aistudio/WhatsApp_Image_2026-12-02_at_10.59.38_AM_146e0c2f.jpeg"
              alt="Set Dumbel dan Barbel Multifungsi 20 KG milik pengguna"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
          </div>
          <div className="p-5 flex-1 flex flex-col justify-between">
            <div>
              <h2 className="text-base font-display font-semibold text-slate-950 mb-1">
                Inventaris Set 20 KG Anda
              </h2>
              <p className="text-xs text-slate-500 mb-3">
                Setiap target beban di aplikasi dihitung tepat berdasarkan pelat Anda.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs border-t border-slate-100 pt-3">
              <div className="flex justify-between">
                <span className="text-slate-500">Pelat 1.25 kg</span>
                <span className="font-mono-num font-semibold text-slate-900">4 buah</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Pelat 1.50 kg</span>
                <span className="font-mono-num font-semibold text-slate-900">4 buah</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Pelat 2.00 kg</span>
                <span className="font-mono-num font-semibold text-slate-900">4 buah</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Konektor Barbel</span>
                <span className="font-mono-num font-semibold text-slate-900">1 × 40 cm</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Full-Width KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>Sesi Minggu Ini</span>
            <Dumbbell className="w-4 h-4 text-slate-400" />
          </div>
          <p className="text-2xl font-mono-num font-bold text-slate-950">
            {sessionsThisWeek} / {targetWorkoutsPerWeek}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Total riwayat: <span className="font-mono-num font-medium text-slate-700">{logs.length}</span> sesi
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>Volume Minggu Ini</span>
            <Flame className="w-4 h-4 text-slate-400" />
          </div>
          <p className="text-2xl font-mono-num font-bold text-slate-950">
            {weeklyVolumeKg.toLocaleString("id-ID")} kg
          </p>
          <p className="text-xs text-slate-500 mt-1">Total beban × repetisi terangkat</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>Target Protein Harian</span>
            <Scale className="w-4 h-4 text-slate-400" />
          </div>
          <p className="text-2xl font-mono-num font-bold text-slate-950">
            {profile.dailyProteinTargetG} g
          </p>
          <p className="text-xs text-slate-500 mt-1">Kunci pembentukan otot padat</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>Target Kalori Recomp</span>
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </div>
          <p className="text-2xl font-mono-num font-bold text-slate-950">
            {profile.dailyCalorieTarget.toLocaleString("id-ID")} kkal
          </p>
          <button
            type="button"
            onClick={() => onNavigateTab("profile")}
            className="text-xs text-rose-600 hover:text-rose-700 font-medium mt-1 cursor-pointer"
          >
            Isi / ubah data diri →
          </button>
        </div>
      </section>

      {/* Kalkulator Rakitan Pelat Interaktif */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-display font-bold text-slate-950">
              Kalkulator Rakitan Beban 20 KG
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Pilih mode alat dan beban target untuk melihat kombinasi pelat paling ringkas di setiap sisi batang.
            </p>
          </div>

          <div className="inline-flex flex-wrap gap-1 p-1 bg-slate-100 rounded-xl">
            {[
              { id: EquipmentMode.DUMBBELL_PAIR, label: "2 Dumbel" },
              { id: EquipmentMode.DUMBBELL_SINGLE, label: "1 Dumbel Berat" },
              { id: EquipmentMode.BARBELL_40CM, label: "Barbel 40 cm" },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => handleModeSwitch(m.id)}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  calcMode === m.id
                    ? "bg-white text-slate-950 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-3">
            <p className="text-xs font-medium text-slate-500">
              Pilih Berat Tersedia ({achievableOptions.length} kombinasi akurat):
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {achievableOptions.map((opt) => {
                const isSelected = Math.abs(opt.actualWeightKg - activeCombo.actualWeightKg) < 0.05;
                return (
                  <button
                    key={opt.actualWeightKg}
                    type="button"
                    onClick={() => setSelectedWeight(opt.actualWeightKg)}
                    className={`py-2.5 px-2 rounded-xl border text-xs font-mono-num font-semibold transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-slate-950 text-white border-slate-950"
                        : "bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200"
                    }`}
                  >
                    {opt.actualWeightKg} kg
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7">
            <PlateRackVisualizer combo={activeCombo} />
          </div>
        </div>
      </section>

      {/* Hal Penting Tambahan: Pemanasan + Strategi Menembus Batas 20 KG */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-display font-bold text-slate-950">
                Pemanasan Dinamis Wajib (5 Menit)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Centang sebelum memulai sesi untuk melindungi sendi bahu dan punggung bawah.
              </p>
            </div>
            {warmupDone.length > 0 && (
              <button
                type="button"
                onClick={() => setWarmupDone([])}
                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
          </div>

          <div className="divide-y divide-slate-100">
            {WARMUP_PROTOCOL.map((item, idx) => {
              const checked = warmupDone.includes(idx);
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => toggleWarmup(idx)}
                  className="w-full py-3.5 flex items-start gap-3 text-left cursor-pointer hover:bg-slate-50/70 rounded-lg px-2 transition-colors"
                >
                  <span
                    className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      checked
                        ? "bg-emerald-600 border-emerald-600 text-white"
                        : "border-slate-300 bg-white"
                    }`}
                  >
                    {checked && <Check className="w-3.5 h-3.5" />}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-sm font-semibold ${
                          checked ? "line-through text-slate-400" : "text-slate-900"
                        }`}
                      >
                        {item.step}
                      </span>
                      <span className="text-xs font-mono-num text-slate-500 shrink-0">
                        {item.duration}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      {item.purpose}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7">
          <h2 className="text-lg font-display font-bold text-slate-950 mb-1">
            4 Rahasia Mengoptimalkan Set 20 KG
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Agar otot terus berkembang membentuk tubuh ideal meski total beban maksimal 20 kg.
          </p>

          <div className="divide-y divide-slate-100">
            {TWENTY_KG_TECHNIQUES.map((tech) => (
              <div key={tech.title} className="py-3.5">
                <h3 className="text-sm font-semibold text-slate-900">{tech.title}</h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{tech.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

import React, { useState } from "react";
import { Download, Plus, Scale, Trash2, TrendingUp } from "lucide-react";
import {
  BodyMeasurement,
  UserProfile,
  WorkoutSessionLog,
} from "../types/training";
import {
  WEEKLY_VOLUME_TARGETS,
  calculateNutritionTargets,
  computeMuscleDistribution,
} from "../utils/progression";

interface ReportsViewProps {
  profile: UserProfile;
  logs: WorkoutSessionLog[];
  measurements: BodyMeasurement[];
  onAddMeasurement: (m: BodyMeasurement) => void;
  onUpdateNutritionProfile: (updates: Partial<UserProfile>) => void;
  onClearLogs: () => void;
  onStartTodayWorkout: () => void;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  profile,
  logs,
  measurements,
  onAddMeasurement,
  onUpdateNutritionProfile,
  onClearLogs,
  onStartTodayWorkout,
}) => {
  const latestMeasure = measurements[0];
  const oldestMeasure = measurements[measurements.length - 1];

  const [weightKg, setWeightKg] = useState<string>(
    String(latestMeasure?.weightKg ?? 68)
  );
  const [waistCm, setWaistCm] = useState<string>(
    String(latestMeasure?.waistCm ?? 80)
  );
  const [chestCm, setChestCm] = useState<string>(
    String(latestMeasure?.chestCm ?? 95)
  );
  const [armCm, setArmCm] = useState<string>(
    String(latestMeasure?.armCm ?? 32)
  );

  // Kalkulator nutrisi
  const [heightCm, setHeightCm] = useState<number>(profile.heightCm);
  const [age, setAge] = useState<number>(profile.age);
  const [gender, setGender] = useState<"male" | "female">(profile.gender);
  const [activityFactor, setActivityFactor] = useState<number>(profile.activityFactor);
  const [goal, setGoal] = useState<"recomp" | "lean_gain" | "fat_loss">(profile.targetGoal);
  const [nutritionSavedMsg, setNutritionSavedMsg] = useState<boolean>(false);

  const currentBodyWeight = Number(weightKg) || latestMeasure?.weightKg || 68;
  const nutrition = calculateNutritionTargets(
    currentBodyWeight,
    heightCm,
    age,
    gender,
    activityFactor,
    goal
  );

  const muscleStats = computeMuscleDistribution(logs);
  const nowMs = Date.now();
  const weeklyLogs = logs.filter(
    (l) => nowMs - new Date(l.dateISO).getTime() <= 7 * 24 * 60 * 60 * 1000
  );
  const weeklyMuscleStats = computeMuscleDistribution(weeklyLogs);
  const weeklyMap = new Map(weeklyMuscleStats.map((m) => [m.group, m.sets]));

  const totalVolumeAllTime = logs.reduce((sum, l) => sum + l.totalVolumeKg, 0);
  const recentChartLogs = [...logs].slice(0, 8).reverse();
  const maxChartVolume = Math.max(100, ...recentChartLogs.map((l) => l.totalVolumeKg));

  const weightDelta =
    measurements.length >= 2 && latestMeasure && oldestMeasure
      ? Number((latestMeasure.weightKg - oldestMeasure.weightKg).toFixed(1))
      : 0;
  const waistDelta =
    measurements.length >= 2 &&
    latestMeasure?.waistCm &&
    oldestMeasure?.waistCm
      ? Number((latestMeasure.waistCm - oldestMeasure.waistCm).toFixed(1))
      : 0;

  const handleSaveMeasurement = (e: React.FormEvent) => {
    e.preventDefault();
    const w = parseFloat(weightKg);
    if (Number.isNaN(w) || w <= 25 || w > 250) return;
    onAddMeasurement({
      id: `meas-${Date.now()}`,
      dateISO: new Date().toISOString().slice(0, 10),
      weightKg: w,
      waistCm: waistCm ? parseFloat(waistCm) : undefined,
      chestCm: chestCm ? parseFloat(chestCm) : undefined,
      armCm: armCm ? parseFloat(armCm) : undefined,
    });
  };

  const handleSaveNutrition = () => {
    onUpdateNutritionProfile({
      heightCm,
      age,
      gender,
      activityFactor,
      targetGoal: goal,
      dailyCalorieTarget: nutrition.targetCalories,
      dailyProteinTargetG: nutrition.proteinG,
    });
    setNutritionSavedMsg(true);
    window.setTimeout(() => setNutritionSavedMsg(false), 2500);
  };

  const handleExportCSV = () => {
    const header = "Tanggal,Sesi,Durasi(Menit),Volume(kg),Gerakan\n";
    const rows = logs
      .map((l) => {
        const exList = l.exercises.map((e) => e.exerciseName).join(" | ");
        return `"${l.dateISO.slice(0, 10)}","${l.dayTitle}",${l.durationMinutes},${l.totalVolumeKg},"${exList}"`;
      })
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `laporan-bentuk20-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Header Laporan */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-950">
            Laporan Perkembangan &amp; Nutrisi
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Pantau peningkatan volume angkatan, keseimbangan otot seluruh tubuh, perubahan ukuran tubuh, dan kebutuhan protein harian.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={logs.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 text-xs font-medium text-slate-800 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            Ekspor CSV
          </button>
          {logs.length > 0 && (
            <button
              type="button"
              onClick={onClearLogs}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[42px] rounded-xl border border-slate-200 bg-white hover:bg-rose-50 text-xs font-medium text-rose-600 cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="w-4 h-4" />
              Hapus Riwayat
            </button>
          )}
        </div>
      </div>

      {/* Ringkasan KPI Perkembangan */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs text-slate-500">Total Sesi Selesai</p>
          <p className="text-2xl font-mono-num font-bold text-slate-950 mt-1">
            {logs.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">Konsistensi latihan</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs text-slate-500">Total Volume Kumulatif</p>
          <p className="text-2xl font-mono-num font-bold text-slate-950 mt-1">
            {totalVolumeAllTime.toLocaleString("id-ID")} kg
          </p>
          <p className="text-xs text-slate-500 mt-1">Beban × repetisi tercatat</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs text-slate-500">Berat Badan Terkini</p>
          <p className="text-2xl font-mono-num font-bold text-slate-950 mt-1">
            {latestMeasure?.weightKg ?? 68} kg
          </p>
          <p className="text-xs text-slate-500 mt-1 font-mono-num">
            Selisih awal: {weightDelta > 0 ? `+${weightDelta}` : weightDelta} kg
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs text-slate-500">Lingkar Pinggang</p>
          <p className="text-2xl font-mono-num font-bold text-slate-950 mt-1">
            {latestMeasure?.waistCm ? `${latestMeasure.waistCm} cm` : "—"}
          </p>
          <p className="text-xs text-slate-500 mt-1 font-mono-num">
            Perubahan: {waistDelta > 0 ? `+${waistDelta}` : waistDelta} cm
          </p>
        </div>
      </div>

      {/* Grafik Volume + Keseimbangan Otot */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-display font-bold text-slate-950">
                Tren Volume Latihan per Sesi
              </h2>
              <p className="text-xs text-slate-500">
                Volume yang terus naik menunjukkan progresi beban/repetisi berhasil.
              </p>
            </div>
            <TrendingUp className="w-4 h-4 text-slate-400" />
          </div>

          {recentChartLogs.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-slate-200 rounded-xl">
              <p className="text-sm text-slate-600 mb-3">
                Belum ada sesi latihan yang tersimpan.
              </p>
              <button
                type="button"
                onClick={onStartTodayWorkout}
                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
              >
                Catat Sesi Pertama Sekarang
              </button>
            </div>
          ) : (
            <div className="pt-2">
              <div className="h-52 flex items-end gap-3 border-b border-slate-200 pb-2">
                {recentChartLogs.map((item) => {
                  const pct = Math.max(8, Math.round((item.totalVolumeKg / maxChartVolume) * 100));
                  return (
                    <div
                      key={item.id}
                      className="flex-1 flex flex-col items-center justify-end h-full gap-1.5"
                    >
                      <span className="text-[10px] font-mono-num text-slate-600">
                        {item.totalVolumeKg}
                      </span>
                      <div
                        className="w-full max-w-[44px] bg-rose-600 rounded-t-lg transition-all"
                        style={{ height: `${pct}%` }}
                        title={`${item.dayTitle}: ${item.totalVolumeKg} kg`}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="flex gap-3 pt-2">
                {recentChartLogs.map((item) => (
                  <div
                    key={`${item.id}-lbl`}
                    className="flex-1 text-center text-[10px] font-mono-num text-slate-500 truncate"
                  >
                    {item.dateISO.slice(5, 10)}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Distribusi Keseimbangan Otot & Target Volume Pro */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6">
          <h2 className="text-lg font-display font-bold text-slate-950 mb-1">
            Volume Mingguan vs Standar Atlet Pro
          </h2>
          <p className="text-xs text-slate-500 mb-5">
            Target mingguan (7 hari terakhir) mengacu pada zona hipertrofi efektif (MEV–MAV) per kelompok otot.
          </p>

          <div className="space-y-3.5">
            {muscleStats.map((m) => {
              const weeklySets = weeklyMap.get(m.group) ?? 0;
              const target = WEEKLY_VOLUME_TARGETS[m.group];
              const pct = Math.min(100, Math.round((weeklySets / target.optimalSets) * 100));
              const statusLabel =
                weeklySets === 0
                  ? "Belum ada set minggu ini"
                  : weeklySets < target.minSets
                  ? "Di bawah target minimum"
                  : weeklySets <= target.optimalSets
                  ? "Zona Optimal Pro"
                  : "Volume Puncak";

              return (
                <div key={m.group} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-slate-800">{m.group}</span>
                    <span className="font-mono-num text-slate-600">
                      <span className="font-semibold text-slate-950">{weeklySets}</span> /{" "}
                      {target.minSets}–{target.optimalSets} set/mgg
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        weeklySets >= target.minSets ? "bg-emerald-600" : "bg-slate-900"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span
                      className={
                        weeklySets >= target.minSets
                          ? "text-emerald-700 font-medium"
                          : "text-slate-500"
                      }
                    >
                      {statusLabel}
                    </span>
                    <span className="font-mono-num">
                      Total: {m.sets} set · {m.volumeKg.toLocaleString("id-ID")} kg
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Pengukuran Tubuh + Kalkulator Nutrisi Recomposition */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Pelacak Ukuran Tubuh */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-display font-bold text-slate-950">
                Catat Ukuran Bentuk Tubuh
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Dalam body recomposition, lingkar pinggang mengecil sementara lengan &amp; dada membesar meski timbangan stabil.
              </p>
            </div>
            <Scale className="w-4 h-4 text-slate-400 shrink-0" />
          </div>

          <form onSubmit={handleSaveMeasurement} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Berat (kg)
              </label>
              <input
                type="number"
                step="0.1"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 text-sm font-mono-num text-slate-950"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Pinggang (cm)
              </label>
              <input
                type="number"
                step="0.5"
                value={waistCm}
                onChange={(e) => setWaistCm(e.target.value)}
                className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 text-sm font-mono-num text-slate-950"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Dada (cm)
              </label>
              <input
                type="number"
                step="0.5"
                value={chestCm}
                onChange={(e) => setChestCm(e.target.value)}
                className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 text-sm font-mono-num text-slate-950"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Lengan (cm)
              </label>
              <input
                type="number"
                step="0.5"
                value={armCm}
                onChange={(e) => setArmCm(e.target.value)}
                className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 text-sm font-mono-num text-slate-950"
              />
            </div>
            <div className="col-span-2 sm:col-span-4">
              <button
                type="submit"
                className="w-full min-h-[42px] rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Simpan Pengukuran Hari Ini
              </button>
            </div>
          </form>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 font-medium">Tanggal</th>
                  <th className="py-2 font-medium text-right">Berat</th>
                  <th className="py-2 font-medium text-right">Pinggang</th>
                  <th className="py-2 font-medium text-right">Dada</th>
                  <th className="py-2 font-medium text-right">Lengan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono-num">
                {measurements.slice(0, 5).map((m) => (
                  <tr key={m.id}>
                    <td className="py-2.5 text-slate-700">{m.dateISO}</td>
                    <td className="py-2.5 text-right font-semibold text-slate-900">
                      {m.weightKg} kg
                    </td>
                    <td className="py-2.5 text-right text-slate-700">
                      {m.waistCm ? `${m.waistCm} cm` : "—"}
                    </td>
                    <td className="py-2.5 text-right text-slate-700">
                      {m.chestCm ? `${m.chestCm} cm` : "—"}
                    </td>
                    <td className="py-2.5 text-right text-slate-700">
                      {m.armCm ? `${m.armCm} cm` : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Kalkulator Nutrisi & Protein */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div>
            <h2 className="text-lg font-display font-bold text-slate-950">
              Kalkulator Nutrisi &amp; Protein Harian
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Latihan membentuk stimulus; asupan protein dan kalori menentukan hasil akhir bentuk tubuh Anda.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Tinggi (cm)
              </label>
              <input
                type="number"
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value) || 170)}
                className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 text-sm font-mono-num"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Usia (tahun)
              </label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(Number(e.target.value) || 27)}
                className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 text-sm font-mono-num"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Jenis Kelamin
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as "male" | "female")}
                className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 text-xs bg-white"
              >
                <option value="male">Laki-laki</option>
                <option value="female">Perempuan</option>
              </select>
            </div>
            <div className="col-span-2 sm:col-span-2">
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Fokus Tujuan Bentuk Tubuh
              </label>
              <select
                value={goal}
                onChange={(e) =>
                  setGoal(e.target.value as "recomp" | "lean_gain" | "fat_loss")
                }
                className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 text-xs bg-white"
              >
                <option value="recomp">Body Recomposition (Otot naik, lemak turun perlahan)</option>
                <option value="fat_loss">Cutting (Fokus susut lemak, jaga otot)</option>
                <option value="lean_gain">Lean Bulk (Fokus isi massa otot bersih)</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Aktivitas
              </label>
              <select
                value={activityFactor}
                onChange={(e) => setActivityFactor(Number(e.target.value))}
                className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 text-xs bg-white"
              >
                <option value={1.3}>Jarang gerak</option>
                <option value={1.45}>Latihan 3–4×/mgg</option>
                <option value={1.6}>Aktif + 8K langkah</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 pt-2 border-t border-slate-100 text-center">
            <div className="p-3 rounded-xl bg-slate-50">
              <p className="text-[11px] text-slate-500">Kalori</p>
              <p className="text-base font-mono-num font-bold text-slate-950 mt-0.5">
                {nutrition.targetCalories}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-rose-50">
              <p className="text-[11px] text-rose-700">Protein</p>
              <p className="text-base font-mono-num font-bold text-rose-700 mt-0.5">
                {nutrition.proteinG} g
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50">
              <p className="text-[11px] text-slate-500">Karbohidrat</p>
              <p className="text-base font-mono-num font-bold text-slate-950 mt-0.5">
                {nutrition.carbsG} g
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50">
              <p className="text-[11px] text-slate-500">Lemak</p>
              <p className="text-base font-mono-num font-bold text-slate-950 mt-0.5">
                {nutrition.fatG} g
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSaveNutrition}
            className="w-full min-h-[42px] rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
          >
            {nutritionSavedMsg
              ? "Target Nutrisi Tersimpan ke Ringkasan"
              : "Terapkan Target ke Profil Harian"}
          </button>
        </div>
      </div>

      {/* Tabel Riwayat Sesi Lengkap */}
      {logs.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <h2 className="text-lg font-display font-bold text-slate-950 mb-4">
            Riwayat Sesi Latihan
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2.5 font-medium">Tanggal</th>
                  <th className="py-2.5 font-medium">Sesi</th>
                  <th className="py-2.5 font-medium text-right">Gerakan</th>
                  <th className="py-2.5 font-medium text-right">Durasi</th>
                  <th className="py-2.5 font-medium text-right">Total Volume</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50">
                    <td className="py-3 font-mono-num text-slate-600">
                      {l.dateISO.slice(0, 10)}
                    </td>
                    <td className="py-3 font-medium text-slate-900">
                      {l.dayTitle}
                      {l.sessionNotes && (
                        <p className="text-[11px] text-slate-500 font-normal mt-0.5">
                          {l.sessionNotes}
                        </p>
                      )}
                    </td>
                    <td className="py-3 text-right font-mono-num text-slate-700">
                      {l.exercises.length}
                    </td>
                    <td className="py-3 text-right font-mono-num text-slate-700">
                      {l.durationMinutes} mnt
                    </td>
                    <td className="py-3 text-right font-mono-num font-semibold text-slate-950">
                      {l.totalVolumeKg.toLocaleString("id-ID")} kg
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState } from "react";
import { Check, Ruler, Trash2, User } from "lucide-react";
import {
  BodyMeasurement,
  ExperienceLevel,
  UserProfile,
} from "../types/training";
import { calculateNutritionTargets } from "../utils/progression";

interface ProfileViewProps {
  profile: UserProfile;
  measurements: BodyMeasurement[];
  onSaveProfileAndMeasurement: (
    updatedProfile: UserProfile,
    newMeasurement: BodyMeasurement | null
  ) => void;
  onDeleteMeasurement: (id: string) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  measurements,
  onSaveProfileAndMeasurement,
  onDeleteMeasurement,
}) => {
  const latest = measurements[0];

  const [name, setName] = useState<string>(profile.name);
  const [age, setAge] = useState<number>(profile.age);
  const [gender, setGender] = useState<"male" | "female">(profile.gender);
  const [heightCm, setHeightCm] = useState<number>(profile.heightCm);
  const [level, setLevel] = useState<ExperienceLevel>(profile.level);
  const [activityFactor, setActivityFactor] = useState<number>(
    profile.activityFactor
  );
  const [targetGoal, setTargetGoal] = useState<
    "recomp" | "lean_gain" | "fat_loss"
  >(profile.targetGoal);

  // Data antropometri (pengukuran tubuh)
  const [weightKg, setWeightKg] = useState<string>(
    String(latest?.weightKg ?? 68)
  );
  const [waistCm, setWaistCm] = useState<string>(
    latest?.waistCm !== undefined ? String(latest.waistCm) : ""
  );
  const [chestCm, setChestCm] = useState<string>(
    latest?.chestCm !== undefined ? String(latest.chestCm) : ""
  );
  const [shoulderCm, setShoulderCm] = useState<string>(
    latest?.shoulderCm !== undefined ? String(latest.shoulderCm) : ""
  );
  const [armCm, setArmCm] = useState<string>(
    latest?.armCm !== undefined ? String(latest.armCm) : ""
  );
  const [thighCm, setThighCm] = useState<string>(
    latest?.thighCm !== undefined ? String(latest.thighCm) : ""
  );
  const [hipCm, setHipCm] = useState<string>(
    latest?.hipCm !== undefined ? String(latest.hipCm) : ""
  );
  const [logMeasurementToo, setLogMeasurementToo] = useState<boolean>(true);
  const [savedNotice, setSavedNotice] = useState<boolean>(false);

  const parsedWeight = parseFloat(weightKg) || latest?.weightKg || 68;
  const parsedWaist = parseFloat(waistCm);
  const parsedChest = parseFloat(chestCm);
  const parsedShoulder = parseFloat(shoulderCm);

  const nutrition = calculateNutritionTargets(
    parsedWeight,
    heightCm || 170,
    age || 27,
    gender,
    activityFactor,
    targetGoal
  );

  const heightM = Math.max(1.2, (heightCm || 170) / 100);
  const bmi = Number((parsedWeight / (heightM * heightM)).toFixed(1));
  const bmiCategory =
    bmi < 18.5
      ? "Berat Kurang"
      : bmi < 23
      ? "Ideal (Asia)"
      : bmi < 25
      ? "Berlebih Ringan"
      : "Perlu Penurunan Lemak";

  const whtr =
    !Number.isNaN(parsedWaist) && heightCm > 0
      ? Number((parsedWaist / heightCm).toFixed(2))
      : null;

  const vTaperRatio =
    !Number.isNaN(parsedWaist) && parsedWaist > 0
      ? !Number.isNaN(parsedShoulder) && parsedShoulder > 0
        ? { label: "Bahu : Pinggang", value: (parsedShoulder / parsedWaist).toFixed(2) }
        : !Number.isNaN(parsedChest) && parsedChest > 0
        ? { label: "Dada : Pinggang", value: (parsedChest / parsedWaist).toFixed(2) }
        : null
      : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim() || "Atlet Rumah";

    const updatedProfile: UserProfile = {
      ...profile,
      name: cleanName,
      age: Math.max(13, Math.min(90, age || 27)),
      gender,
      heightCm: Math.max(120, Math.min(230, heightCm || 170)),
      level,
      activityFactor,
      targetGoal,
      dailyProteinTargetG: nutrition.proteinG,
      dailyCalorieTarget: nutrition.targetCalories,
    };

    let newMeasurement: BodyMeasurement | null = null;
    if (logMeasurementToo && !Number.isNaN(parsedWeight) && parsedWeight >= 30) {
      const toOpt = (val: string) => {
        const n = parseFloat(val);
        return !Number.isNaN(n) && n > 0 ? n : undefined;
      };
      newMeasurement = {
        id: `meas-${Date.now()}`,
        dateISO: new Date().toISOString().slice(0, 10),
        weightKg: parsedWeight,
        waistCm: toOpt(waistCm),
        chestCm: toOpt(chestCm),
        shoulderCm: toOpt(shoulderCm),
        armCm: toOpt(armCm),
        thighCm: toOpt(thighCm),
        hipCm: toOpt(hipCm),
      };
    }

    onSaveProfileAndMeasurement(updatedProfile, newMeasurement);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="space-y-8">
      {/* Header Data Diri */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-950">
            Data Diri &amp; Pengukuran Tubuh
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Lengkapi profil fisik Anda agar aplikasi menghitung target protein, kalori, rekomendasi beban awal, dan progres bentuk tubuh secara akurat.
          </p>
        </div>
      </div>

      {/* Ringkasan Kalkulasi Tubuh Real-Time */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs text-slate-500">Indeks Massa Tubuh (IMT)</p>
          <p className="text-2xl font-mono-num font-bold text-slate-950 mt-1">
            {bmi}
          </p>
          <p className="text-xs text-slate-600 mt-1">{bmiCategory}</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs text-slate-500">Rasio Pinggang / Tinggi</p>
          <p className="text-2xl font-mono-num font-bold text-slate-950 mt-1">
            {whtr !== null ? whtr : "—"}
          </p>
          <p className="text-xs text-slate-600 mt-1">
            {whtr !== null
              ? whtr < 0.5
                ? "Ideal (< 0.50)"
                : "Fokus penyusutan pinggang"
              : "Isi lingkar pinggang"}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs text-slate-500">
            {vTaperRatio ? vTaperRatio.label : "Proporsi Bentuk (V-Taper)"}
          </p>
          <p className="text-2xl font-mono-num font-bold text-slate-950 mt-1">
            {vTaperRatio ? `${vTaperRatio.value}×` : "—"}
          </p>
          <p className="text-xs text-slate-600 mt-1">
            {vTaperRatio ? "Target atletis 1.25–1.55×" : "Isi lingkar bahu/dada"}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs text-slate-500">Target Kalori &amp; Protein</p>
          <p className="text-2xl font-mono-num font-bold text-rose-600 mt-1">
            {nutrition.proteinG} g
          </p>
          <p className="text-xs text-slate-600 mt-1 font-mono-num">
            {nutrition.targetCalories.toLocaleString("id-ID")} kkal / hari
          </p>
        </div>
      </section>

      {/* Form Utama Data Diri & Antropometri */}
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        {/* Kolom Kiri: Profil Dasar */}
        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 space-y-5">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <User className="w-4 h-4 text-slate-500" />
            <h2 className="text-lg font-display font-bold text-slate-950">
              Profil Dasar &amp; Target Latihan
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="profile-name"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Nama Panggilan
              </label>
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Budi"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-slate-950 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div>
              <label
                htmlFor="profile-age"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Umur (tahun)
              </label>
              <input
                id="profile-age"
                type="number"
                min={13}
                max={90}
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm font-mono-num text-slate-950 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div>
              <label
                htmlFor="profile-gender"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Jenis Kelamin
              </label>
              <select
                id="profile-gender"
                value={gender}
                onChange={(e) => setGender(e.target.value as "male" | "female")}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-950 focus:outline-none focus:ring-2 focus:ring-rose-500"
              >
                <option value="male">Laki-laki</option>
                <option value="female">Perempuan</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="profile-height"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Tinggi Badan (cm)
              </label>
              <input
                id="profile-height"
                type="number"
                min={120}
                max={230}
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm font-mono-num text-slate-950 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div>
              <label
                htmlFor="profile-level"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Pengalaman Latihan Beban
              </label>
              <select
                id="profile-level"
                value={level}
                onChange={(e) => setLevel(e.target.value as ExperienceLevel)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-950 focus:outline-none focus:ring-2 focus:ring-rose-500"
              >
                <option value={ExperienceLevel.BEGINNER}>Pemula (Baru mulai)</option>
                <option value={ExperienceLevel.INTERMEDIATE}>
                  Menengah (Sudah terbiasa)
                </option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="profile-goal"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Tujuan Utama Pembentukan Tubuh
              </label>
              <select
                id="profile-goal"
                value={targetGoal}
                onChange={(e) =>
                  setTargetGoal(
                    e.target.value as "recomp" | "lean_gain" | "fat_loss"
                  )
                }
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-950 focus:outline-none focus:ring-2 focus:ring-rose-500"
              >
                <option value="recomp">
                  Body Recomposition (Bentuk otot padat &amp; susut lemak)
                </option>
                <option value="fat_loss">
                  Cutting (Fokus turunkan lingkar pinggang &amp; lemak)
                </option>
                <option value="lean_gain">
                  Lean Bulk (Fokus naikkan massa otot bersih)
                </option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="profile-activity"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Aktivitas Harian di Luar Latihan
              </label>
              <select
                id="profile-activity"
                value={activityFactor}
                onChange={(e) => setActivityFactor(Number(e.target.value))}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-950 focus:outline-none focus:ring-2 focus:ring-rose-500"
              >
                <option value={1.3}>Ringan (Kerja duduk / &lt; 4.000 langkah)</option>
                <option value={1.45}>Sedang (Latihan 3–4×/minggu + jalan cukup)</option>
                <option value={1.6}>Aktif (Latihan rutin + &gt; 8.000 langkah/hari)</option>
              </select>
            </div>
          </div>
        </section>

        {/* Kolom Kanan: Ukuran Lingkar Tubuh */}
        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 space-y-5">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Ruler className="w-4 h-4 text-slate-500" />
              <h2 className="text-lg font-display font-bold text-slate-950">
                Ukuran Berat &amp; Lingkar Tubuh
              </h2>
            </div>
            <span className="text-[11px] text-slate-500">Ukur pagi hari sebelum makan</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="meas-weight"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Berat Badan (kg)
              </label>
              <input
                id="meas-weight"
                type="number"
                step="0.1"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm font-mono-num text-slate-950 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div>
              <label
                htmlFor="meas-waist"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Lingkar Pinggang (cm)
              </label>
              <input
                id="meas-waist"
                type="number"
                step="0.5"
                value={waistCm}
                onChange={(e) => setWaistCm(e.target.value)}
                placeholder="80"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm font-mono-num text-slate-950 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div>
              <label
                htmlFor="meas-chest"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Lingkar Dada (cm)
              </label>
              <input
                id="meas-chest"
                type="number"
                step="0.5"
                value={chestCm}
                onChange={(e) => setChestCm(e.target.value)}
                placeholder="95"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm font-mono-num text-slate-950 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div>
              <label
                htmlFor="meas-shoulder"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Lingkar Bahu (cm)
              </label>
              <input
                id="meas-shoulder"
                type="number"
                step="0.5"
                value={shoulderCm}
                onChange={(e) => setShoulderCm(e.target.value)}
                placeholder="112"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm font-mono-num text-slate-950 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div>
              <label
                htmlFor="meas-arm"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Lingkar Lengan (cm)
              </label>
              <input
                id="meas-arm"
                type="number"
                step="0.5"
                value={armCm}
                onChange={(e) => setArmCm(e.target.value)}
                placeholder="32"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm font-mono-num text-slate-950 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div>
              <label
                htmlFor="meas-thigh"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Lingkar Paha (cm)
              </label>
              <input
                id="meas-thigh"
                type="number"
                step="0.5"
                value={thighCm}
                onChange={(e) => setThighCm(e.target.value)}
                placeholder="54"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm font-mono-num text-slate-950 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div>
              <label
                htmlFor="meas-hip"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Lingkar Pinggul (cm)
              </label>
              <input
                id="meas-hip"
                type="number"
                step="0.5"
                value={hipCm}
                onChange={(e) => setHipCm(e.target.value)}
                placeholder="94"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm font-mono-num text-slate-950 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-xs text-slate-700 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={logMeasurementToo}
              onChange={(e) => setLogMeasurementToo(e.target.checked)}
              className="w-4 h-4 accent-rose-600 rounded"
            />
            <span>Catat angka pengukuran di atas sebagai entri perkembangan hari ini</span>
          </label>

          <button
            type="submit"
            className="w-full min-h-[46px] px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Check className="w-4 h-4" />
            {savedNotice ? "Data Diri Berhasil Disimpan" : "Simpan Data Diri & Perbarui Target"}
          </button>
        </section>
      </form>

      {/* Tabel Riwayat Pengukuran */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7">
        <h2 className="text-lg font-display font-bold text-slate-950 mb-1">
          Riwayat Catatan Ukuran Tubuh
        </h2>
        <p className="text-xs text-slate-500 mb-4">
          Disarankan mencatat ulang setiap 1–2 minggu sekali pada pagi hari dengan kondisi perut kosong.
        </p>

        {measurements.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">
            Belum ada catatan ukuran tubuh. Isi formulir di atas lalu klik Simpan.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2.5 font-medium">Tanggal</th>
                  <th className="py-2.5 font-medium text-right">Berat</th>
                  <th className="py-2.5 font-medium text-right">Pinggang</th>
                  <th className="py-2.5 font-medium text-right">Dada</th>
                  <th className="py-2.5 font-medium text-right">Bahu</th>
                  <th className="py-2.5 font-medium text-right">Lengan</th>
                  <th className="py-2.5 font-medium text-right">Paha</th>
                  <th className="py-2.5 font-medium text-right">Pinggul</th>
                  <th className="py-2.5 font-medium text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono-num">
                {measurements.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50">
                    <td className="py-3 text-slate-700">{m.dateISO}</td>
                    <td className="py-3 text-right font-semibold text-slate-950">
                      {m.weightKg} kg
                    </td>
                    <td className="py-3 text-right text-slate-700">
                      {m.waistCm ? `${m.waistCm} cm` : "—"}
                    </td>
                    <td className="py-3 text-right text-slate-700">
                      {m.chestCm ? `${m.chestCm} cm` : "—"}
                    </td>
                    <td className="py-3 text-right text-slate-700">
                      {m.shoulderCm ? `${m.shoulderCm} cm` : "—"}
                    </td>
                    <td className="py-3 text-right text-slate-700">
                      {m.armCm ? `${m.armCm} cm` : "—"}
                    </td>
                    <td className="py-3 text-right text-slate-700">
                      {m.thighCm ? `${m.thighCm} cm` : "—"}
                    </td>
                    <td className="py-3 text-right text-slate-700">
                      {m.hipCm ? `${m.hipCm} cm` : "—"}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteMeasurement(m.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                        aria-label={`Hapus catatan tanggal ${m.dateISO}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

import { EquipmentMode, PlateCombination } from "../types/training";

/**
 * Inventaris resmi Set Dumbel Multifungsi 20 KG (sesuai foto produk):
 * - Pelat 1.25 kg x 4
 * - Pelat 1.50 kg x 4
 * - Pelat 2.00 kg x 4
 * Total pelat = 19.0 kg
 * - 2 Batang Halter Anti-Selip + 4 Mur Pengunci = ~0.5 kg per dumbel (total ~1.0 kg)
 * - 1 Batang Penghubung Kombinasi 40 cm = merakit 2 batang menjadi 1 barbel penuh (~1.0 kg dasar)
 */
export const SET_INVENTORY = {
  plates: [
    { weight: 2.0, count: 4 },
    { weight: 1.5, count: 4 },
    { weight: 1.25, count: 4 },
  ],
  singleDumbbellBarKg: 0.5,
  barbellAssemblyKg: 1.0,
};

function generateSideCombinations(maxPerType: { [key: number]: number }): number[][] {
  const results: number[][] = [[]];
  const counts20 = maxPerType[2.0] ?? 0;
  const counts15 = maxPerType[1.5] ?? 0;
  const counts125 = maxPerType[1.25] ?? 0;

  for (let c20 = 0; c20 <= counts20; c20++) {
    for (let c15 = 0; c15 <= counts15; c15++) {
      for (let c125 = 0; c125 <= counts125; c125++) {
        if (c20 === 0 && c15 === 0 && c125 === 0) continue;
        // Batas realistis panjang ulir satu sisi batang dumbel (maks 3-4 pelat per sisi)
        if (c20 + c15 + c125 > 4) continue;
        const side: number[] = [];
        for (let i = 0; i < c20; i++) side.push(2.0);
        for (let i = 0; i < c15; i++) side.push(1.5);
        for (let i = 0; i < c125; i++) side.push(1.25);
        results.push(side);
      }
    }
  }
  return results;
}

function summarizePlates(plates: number[]): string {
  if (plates.length === 0) return "Batang kosong (tanpa pelat)";
  const counts = new Map<number, number>();
  for (const p of plates) {
    counts.set(p, (counts.get(p) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[0] - a[0])
    .map(([w, c]) => `${c}×${w} kg`)
    .join(" + ");
}

export function getAllAchievableOptions(mode: EquipmentMode): PlateCombination[] {
  if (mode === EquipmentMode.BODYWEIGHT_WEIGHTED) {
    return [
      {
        mode,
        targetWeightKg: 0,
        actualWeightKg: 0,
        totalSetLoadKg: 0,
        perSidePlates: [],
        barWeightKg: 0,
        label: "Berat Badan Murni",
        platesUsedSummary: "Tanpa beban tambahan (atau pegang 1 pelat 2.0 kg)",
      },
    ];
  }

  // Untuk 2 dumbel simetris: ada 4 sisi total, jadi tiap sisi maks 1 pelat per ukuran (1x2.0, 1x1.5, 1x1.25)
  // Untuk 1 dumbel berat atau barbel 40cm: ada 2 sisi total, jadi tiap sisi maks 2 pelat per ukuran (2x2.0, 2x1.5, 2x1.25)
  const isFourSides = mode === EquipmentMode.DUMBBELL_PAIR;
  const maxPerSide = isFourSides
    ? { 2.0: 1, 1.5: 1, 1.25: 1 }
    : { 2.0: 2, 1.5: 2, 1.25: 2 };

  const barWeightKg =
    mode === EquipmentMode.BARBELL_40CM
      ? SET_INVENTORY.barbellAssemblyKg
      : SET_INVENTORY.singleDumbbellBarKg;

  const sideCombos = generateSideCombinations(maxPerSide);
  const byTotal = new Map<number, PlateCombination>();

  for (const side of sideCombos) {
    const sideWeight = side.reduce((acc, v) => acc + v, 0);
    const unitWeight = Number((barWeightKg + sideWeight * 2).toFixed(2));
    const totalSetLoadKg =
      mode === EquipmentMode.DUMBBELL_PAIR ? Number((unitWeight * 2).toFixed(2)) : unitWeight;

    // Pilih kombinasi dengan jumlah pelat paling sedikit untuk beban yang sama
    const existing = byTotal.get(unitWeight);
    if (!existing || side.length < existing.perSidePlates.length) {
      byTotal.set(unitWeight, {
        mode,
        targetWeightKg: unitWeight,
        actualWeightKg: unitWeight,
        totalSetLoadKg,
        perSidePlates: side,
        barWeightKg,
        label:
          mode === EquipmentMode.DUMBBELL_PAIR
            ? `${unitWeight} kg / dumbel (Total ${totalSetLoadKg} kg)`
            : `${unitWeight} kg (${mode === EquipmentMode.BARBELL_40CM ? "Barbel 40cm" : "1 Dumbel"})`,
        platesUsedSummary:
          side.length === 0
            ? "Batang kosong"
            : `${summarizePlates(side)} per sisi`,
      });
    }
  }

  return Array.from(byTotal.values()).sort((a, b) => a.actualWeightKg - b.actualWeightKg);
}

export function solvePlateSetup(targetKg: number, mode: EquipmentMode): PlateCombination {
  const options = getAllAchievableOptions(mode);
  if (options.length === 0) {
    return {
      mode,
      targetWeightKg: targetKg,
      actualWeightKg: 0,
      totalSetLoadKg: 0,
      perSidePlates: [],
      barWeightKg: 0,
      label: "0 kg",
      platesUsedSummary: "Tanpa pelat",
    };
  }

  let closest = options[0];
  let bestDiff = Math.abs(options[0].actualWeightKg - targetKg);

  for (const opt of options) {
    const diff = Math.abs(opt.actualWeightKg - targetKg);
    if (diff < bestDiff) {
      bestDiff = diff;
      closest = opt;
    }
  }

  return {
    ...closest,
    targetWeightKg: targetKg,
  };
}

export function getNextAchievableWeight(currentKg: number, mode: EquipmentMode): number | null {
  const options = getAllAchievableOptions(mode);
  const next = options.find((o) => o.actualWeightKg > currentKg + 0.05);
  return next ? next.actualWeightKg : null;
}

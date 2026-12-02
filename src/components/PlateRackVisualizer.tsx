import React from "react";
import { EquipmentMode, PlateCombination } from "../types/training";

interface PlateRackVisualizerProps {
  combo: PlateCombination;
  compact?: boolean;
}

function plateHeight(weight: number): number {
  if (weight >= 2.0) return 68;
  if (weight >= 1.5) return 56;
  return 46;
}

function plateColor(weight: number): { fill: string; stroke: string; label: string } {
  if (weight >= 2.0) {
    return { fill: "#1e293b", stroke: "#475569", label: "2" };
  }
  if (weight >= 1.5) {
    return { fill: "#334155", stroke: "#64748b", label: "1.5" };
  }
  return { fill: "#0f172a", stroke: "#475569", label: "1.25" };
}

export const PlateRackVisualizer: React.FC<PlateRackVisualizerProps> = ({
  combo,
  compact = false,
}) => {
  const leftPlates = [...combo.perSidePlates].reverse();
  const rightPlates = [...combo.perSidePlates];

  const modeLabel =
    combo.mode === EquipmentMode.BARBELL_40CM
      ? "Mode Barbel (Konektor 40 cm)"
      : combo.mode === EquipmentMode.DUMBBELL_PAIR
      ? "Mode 2 Dumbel Simetris"
      : combo.mode === EquipmentMode.DUMBBELL_SINGLE
      ? "Mode 1 Dumbel Berat (Unilateral)"
      : "Berat Badan";

  const plateWidth = 12;
  const plateGap = 2;

  return (
    <div className="bg-slate-950 text-slate-50 rounded-xl p-4 border border-slate-800">
      <div className="flex items-center justify-between gap-4 mb-3">
        <div>
          <p className="text-xs font-medium text-slate-400">{modeLabel}</p>
          <p className="text-base font-display font-semibold text-white tracking-tight">
            {combo.mode === EquipmentMode.DUMBBELL_PAIR
              ? `${combo.actualWeightKg} kg / dumbel · Total ${combo.totalSetLoadKg} kg`
              : `${combo.actualWeightKg} kg Total`}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-400">Susunan Pelat</p>
          <p className="text-xs font-mono-num font-medium text-rose-400">
            {combo.platesUsedSummary}
          </p>
        </div>
      </div>

      {/* SVG Diagram Batang & Pelat */}
      <div className={`w-full flex items-center justify-center ${compact ? "py-1" : "py-2"}`}>
        <svg
          viewBox="0 0 360 92"
          className="w-full max-w-[360px] h-auto overflow-visible"
          role="img"
          aria-label={`Diagram rakitan ${combo.platesUsedSummary}`}
        >
          {/* Batang utama */}
          <rect x="20" y="42" width="320" height="8" rx="4" fill="#334155" />

          {/* Bagian grip tengah (konektor merah-hitam atau grip halter) */}
          {combo.mode === EquipmentMode.BARBELL_40CM ? (
            <>
              <rect x="122" y="38" width="116" height="16" rx="4" fill="#0f172a" stroke="#e11d48" strokeWidth="1.5" />
              {/* Garis busa penghubung 40cm */}
              <line x1="138" y1="38" x2="138" y2="54" stroke="#334155" strokeWidth="1.5" />
              <line x1="154" y1="38" x2="154" y2="54" stroke="#334155" strokeWidth="1.5" />
              <line x1="170" y1="38" x2="170" y2="54" stroke="#334155" strokeWidth="1.5" />
              <line x1="190" y1="38" x2="190" y2="54" stroke="#334155" strokeWidth="1.5" />
              <line x1="206" y1="38" x2="206" y2="54" stroke="#334155" strokeWidth="1.5" />
              <line x1="222" y1="38" x2="222" y2="54" stroke="#334155" strokeWidth="1.5" />
            </>
          ) : (
            <>
              <rect x="145" y="39" width="70" height="14" rx="4" fill="#1e293b" stroke="#e11d48" strokeWidth="1.5" />
              <rect x="174" y="39" width="12" height="14" fill="#e11d48" />
            </>
          )}

          {/* Pelat sisi kiri */}
          {leftPlates.map((w, idx) => {
            const h = plateHeight(w);
            const y = 46 - h / 2;
            const offsetFromCenter =
              combo.mode === EquipmentMode.BARBELL_40CM ? 70 : 48;
            const x =
              180 -
              offsetFromCenter -
              (leftPlates.length - idx) * (plateWidth + plateGap);
            const c = plateColor(w);
            return (
              <g key={`l-${idx}`}>
                <rect
                  x={x}
                  y={y}
                  width={plateWidth}
                  height={h}
                  rx="3"
                  fill={c.fill}
                  stroke={c.stroke}
                  strokeWidth="1.2"
                />
                <text
                  x={x + plateWidth / 2}
                  y="49"
                  textAnchor="middle"
                  fontSize="6.5"
                  fill="#cbd5e1"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {c.label}
                </text>
              </g>
            );
          })}

          {/* Mur pengunci merah kiri */}
          <rect
            x={
              180 -
              (combo.mode === EquipmentMode.BARBELL_40CM ? 70 : 48) -
              leftPlates.length * (plateWidth + plateGap) -
              10
            }
            y="36"
            width="8"
            height="20"
            rx="2"
            fill="#e11d48"
          />

          {/* Pelat sisi kanan */}
          {rightPlates.map((w, idx) => {
            const h = plateHeight(w);
            const y = 46 - h / 2;
            const offsetFromCenter =
              combo.mode === EquipmentMode.BARBELL_40CM ? 70 : 48;
            const x = 180 + offsetFromCenter + idx * (plateWidth + plateGap);
            const c = plateColor(w);
            return (
              <g key={`r-${idx}`}>
                <rect
                  x={x}
                  y={y}
                  width={plateWidth}
                  height={h}
                  rx="3"
                  fill={c.fill}
                  stroke={c.stroke}
                  strokeWidth="1.2"
                />
                <text
                  x={x + plateWidth / 2}
                  y="49"
                  textAnchor="middle"
                  fontSize="6.5"
                  fill="#cbd5e1"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {c.label}
                </text>
              </g>
            );
          })}

          {/* Mur pengunci merah kanan */}
          <rect
            x={
              180 +
              (combo.mode === EquipmentMode.BARBELL_40CM ? 70 : 48) +
              rightPlates.length * (plateWidth + plateGap) +
              2
            }
            y="36"
            width="8"
            height="20"
            rx="2"
            fill="#e11d48"
          />
        </svg>
      </div>

      {/* Legenda singkat tanpa pill berlebihan */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-[11px] text-slate-400">
        <span>
          Batang: <span className="font-mono-num text-slate-200">{combo.barWeightKg} kg</span>
        </span>
        <span aria-hidden="true">·</span>
        <span>
          Pelat Sisi Kiri:{" "}
          <span className="font-mono-num text-slate-200">
            {combo.perSidePlates.length > 0
              ? combo.perSidePlates.map((p) => `${p}`).join(" + ") + " kg"
              : "0 kg"}
          </span>
        </span>
        <span aria-hidden="true">·</span>
        <span>
          Mur Pengunci: <span className="text-rose-400 font-medium">Merah (Kencangkan)</span>
        </span>
      </div>
    </div>
  );
};

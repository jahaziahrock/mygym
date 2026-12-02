import React, { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Exercise } from "../types/training";

interface ExerciseDiagramProps {
  diagramKey: Exercise["diagramKey"];
  className?: string;
  autoPlay?: boolean;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

/**
 * Mengubah fase siklus [0..1] menjadi faktor progres gerakan p [0..1]
 * dan label fase tempo:
 * - 0.00 -> 0.45: Turun terkontrol (0 -> 1)
 * - 0.45 -> 0.62: Jeda peregangan (1)
 * - 0.62 -> 0.88: Angkat / Kontraksi (1 -> 0)
 * - 0.88 -> 1.00: Siap ulang (0)
 */
function computeTempoPhase(cycle: number): {
  p: number;
  phaseLabel: "Turun" | "Jeda" | "Angkat";
} {
  if (cycle < 0.45) {
    return { p: easeInOut(cycle / 0.45), phaseLabel: "Turun" };
  }
  if (cycle < 0.62) {
    return { p: 1, phaseLabel: "Jeda" };
  }
  if (cycle < 0.88) {
    return { p: 1 - easeInOut((cycle - 0.62) / 0.26), phaseLabel: "Angkat" };
  }
  return { p: 0, phaseLabel: "Angkat" };
}

export const ExerciseDiagram: React.FC<ExerciseDiagramProps> = ({
  diagramKey,
  className = "w-full h-40",
  autoPlay = true,
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(() => {
    if (typeof window !== "undefined" && window.matchMedia) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return false;
    }
    return autoPlay;
  });

  const [cycle, setCycle] = useState<number>(0.25);

  useEffect(() => {
    if (!isPlaying) return;
    let frameId: number;
    let start: number | null = null;
    const durationMs = 3600;

    const tick = (ts: number) => {
      if (start === null) start = ts - cycle * durationMs;
      const elapsed = (ts - start) % durationMs;
      setCycle(elapsed / durationMs);
      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [isPlaying]);

  const { p, phaseLabel } = computeTempoPhase(cycle);

  const renderAnimatedScene = () => {
    switch (diagramKey) {
      case "floor_press": {
        // Berbaring telentang; p=0 lengan lurus atas, p=1 siku turun ke lantai
        const elbowX = lerp(74, 86, p);
        const elbowY = lerp(63, 90, p);
        const handX = lerp(74, 78, p);
        const handY = lerp(38, 62, p);
        return (
          <g>
            <line x1="18" y1="96" x2="182" y2="96" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="46" cy="84" r="8" fill="#0f172a" />
            <line x1="55" y1="86" x2="115" y2="86" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
            <line x1="115" y1="86" x2="136" y2="62" stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" />
            <line x1="136" y1="62" x2="152" y2="94" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
            {/* Lengan & Dumbel */}
            <line x1="74" y1="84" x2={elbowX} y2={elbowY} stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" />
            <line x1={elbowX} y1={elbowY} x2={handX} y2={handY} stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" />
            <rect x={handX - 10} y={handY - 5} width="20" height="7" rx="2" fill="#e11d48" />
          </g>
        );
      }

      case "pullover": {
        // p=0 dumbel di atas dada, p=1 lengan terentang jauh ke belakang kepala
        const angleRad = lerp(-Math.PI / 2, -Math.PI + 0.25, p);
        const armLen = 40;
        const shX = 68;
        const shY = 84;
        const handX = shX + Math.cos(angleRad) * armLen;
        const handY = shY + Math.sin(angleRad) * armLen;
        return (
          <g>
            <line x1="18" y1="96" x2="182" y2="96" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="46" cy="84" r="8" fill="#0f172a" />
            <line x1="55" y1="86" x2="115" y2="86" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
            <line x1="115" y1="86" x2="136" y2="62" stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" />
            <line x1="136" y1="62" x2="152" y2="94" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
            <path d="M29 68 Q40 34 72 42" stroke="#e2e8f0" strokeWidth="2" fill="none" strokeDasharray="3 3" />
            <line x1={shX} y1={shY} x2={handX} y2={handY} stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx={handX} cy={handY} r="6.5" fill="#e11d48" />
          </g>
        );
      }

      case "glute_bridge": {
        // p=0 pinggul di matras, p=1 pinggul naik lurus ke atas (gunakan 1-p agar fase angkat terasa naik)
        const lift = 1 - p;
        const hipX = lerp(108, 110, lift);
        const hipY = lerp(86, 56, lift);
        return (
          <g>
            <line x1="18" y1="96" x2="182" y2="96" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="46" cy="84" r="8" fill="#0f172a" />
            <line x1="55" y1="86" x2={hipX} y2={hipY} stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
            <line x1={hipX} y1={hipY} x2="136" y2="62" stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" />
            <line x1="136" y1="62" x2="148" y2="94" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
            <circle cx={hipX - 2} cy={hipY - 7} r="7" fill="#e11d48" />
          </g>
        );
      }

      case "dead_bug": {
        // p=0 lutut menekuk 90°, p=1 kaki kanan memanjang lurus rendah
        const footX = lerp(124, 166, p);
        const footY = lerp(56, 86, p);
        const kneeX = lerp(120, 140, p);
        const kneeY = lerp(58, 86, p);
        const handX = lerp(72, 52, p);
        const handY = lerp(46, 54, p);
        return (
          <g>
            <line x1="18" y1="96" x2="182" y2="96" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="45" cy="84" r="8" fill="#0f172a" />
            <line x1="55" y1="86" x2="112" y2="86" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
            <line x1="72" y1="84" x2={handX} y2={handY} stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx={handX} cy={handY} r="5.5" fill="#e11d48" />
            {/* Kaki diam */}
            <line x1="112" y1="86" x2="114" y2="60" stroke="#94a3b8" strokeWidth="4.5" strokeLinecap="round" />
            <line x1="114" y1="60" x2="132" y2="60" stroke="#94a3b8" strokeWidth="4.5" strokeLinecap="round" />
            {/* Kaki bergerak */}
            <line x1="112" y1="86" x2={kneeX} y2={kneeY} stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
            <line x1={kneeX} y1={kneeY} x2={footX} y2={footY} stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
          </g>
        );
      }

      case "rdl": {
        // p=0 berdiri tegak, p=1 hip hinge dalam (pinggul mundur, barbel meluncur dekat tulang kering)
        const hipX = lerp(96, 80, p);
        const hipY = lerp(58, 60, p);
        const shX = lerp(98, 128, p);
        const shY = lerp(24, 46, p);
        const headX = shX + lerp(0, 10, p);
        const headY = shY - lerp(11, 5, p);
        const barX = lerp(105, 114, p);
        const barY = lerp(56, 82, p);
        return (
          <g>
            <line x1="18" y1="98" x2="182" y2="98" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="96" y1="96" x2="96" y2="76" stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" />
            <line x1="96" y1="76" x2={hipX} y2={hipY} stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" />
            <line x1={hipX} y1={hipY} x2={shX} y2={shY} stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
            <circle cx={headX} cy={headY} r="7.5" fill="#0f172a" />
            <line x1={shX} y1={shY + 2} x2={barX} y2={barY} stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx={barX} cy={barY} r="7" fill="#e11d48" />
          </g>
        );
      }

      case "bent_row":
      case "single_row": {
        // Torso condong; p=0 beban ditarik ke pinggang, p=1 beban turun penuh di bawah bahu
        const pull = 1 - p;
        const elbowX = lerp(120, 102, pull);
        const elbowY = lerp(70, 54, pull);
        const handX = lerp(120, 110, pull);
        const handY = lerp(84, 62, pull);
        return (
          <g>
            <line x1="18" y1="98" x2="182" y2="98" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
            {diagramKey === "single_row" && (
              <rect x="136" y="64" width="24" height="32" rx="3" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.2" />
            )}
            <line x1="90" y1="96" x2="84" y2="62" stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" />
            <line x1="84" y1="62" x2="128" y2="44" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
            <circle cx="138" cy="39" r="7.5" fill="#0f172a" />
            {diagramKey === "single_row" && (
              <line x1="128" y1="45" x2="146" y2="64" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
            )}
            <line x1="122" y1="47" x2={elbowX} y2={elbowY} stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" />
            <line x1={elbowX} y1={elbowY} x2={handX} y2={handY} stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" />
            <rect x={handX - 10} y={handY - 3} width="20" height="7" rx="2" fill="#e11d48" />
          </g>
        );
      }

      case "rear_delt_fly": {
        // p=0 di puncak bentangan, p=1 turun ke bawah
        const spread = 1 - p;
        const handX = lerp(122, 152, spread);
        const handY = lerp(80, 44, spread);
        return (
          <g>
            <line x1="18" y1="98" x2="182" y2="98" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="90" y1="96" x2="84" y2="62" stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" />
            <line x1="84" y1="62" x2="128" y2="44" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
            <circle cx="138" cy="39" r="7.5" fill="#0f172a" />
            <line x1="122" y1="47" x2={handX} y2={handY} stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx={handX} cy={handY} r="5.5" fill="#e11d48" />
          </g>
        );
      }

      case "bulgarian_split": {
        // p=0 berdiri tegak, p=1 turun dalam
        const hipX = lerp(94, 88, p);
        const hipY = lerp(52, 72, p);
        const shX = lerp(98, 95, p);
        const shY = lerp(22, 38, p);
        const kneeFX = lerp(112, 124, p);
        const kneeFY = lerp(70, 70, p);
        return (
          <g>
            <line x1="18" y1="98" x2="182" y2="98" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
            <rect x="34" y="72" width="28" height="24" rx="3" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.5" />
            {/* Kaki belakang */}
            <line x1="56" y1="72" x2={hipX} y2={hipY} stroke="#475569" strokeWidth="5" strokeLinecap="round" />
            {/* Kaki depan */}
            <line x1={hipX} y1={hipY} x2={kneeFX} y2={kneeFY} stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" />
            <line x1={kneeFX} y1={kneeFY} x2="122" y2="96" stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" />
            {/* Torso */}
            <line x1={hipX} y1={hipY} x2={shX} y2={shY} stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
            <circle cx={shX + 2} cy={shY - 10} r="7.5" fill="#0f172a" />
            {/* Dumbel */}
            <line x1={shX - 2} y1={shY + 4} x2={shX - 2} y2={shY + 34} stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
            <rect x={shX - 11} y={shY + 33} width="18" height="6.5" rx="2" fill="#e11d48" />
          </g>
        );
      }

      case "goblet_squat": {
        // p=0 berdiri, p=1 jongkok penuh
        const hipX = lerp(96, 82, p);
        const hipY = lerp(56, 72, p);
        const kneeX = lerp(98, 114, p);
        const kneeY = lerp(76, 72, p);
        const shX = lerp(98, 96, p);
        const shY = lerp(24, 34, p);
        return (
          <g>
            <line x1="18" y1="98" x2="182" y2="98" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
            <rect x="74" y="92" width="16" height="5" rx="1.5" fill="#94a3b8" />
            <line x1="82" y1="92" x2={kneeX} y2={kneeY} stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" />
            <line x1={kneeX} y1={kneeY} x2={hipX} y2={hipY} stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" />
            <line x1={hipX} y1={hipY} x2={shX} y2={shY} stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
            <circle cx={shX + 2} cy={shY - 10} r="7.5" fill="#0f172a" />
            <line x1={shX} y1={shY + 6} x2={shX + 18} y2={shY + 12} stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
            <rect x={shX + 15} y={shY + 3} width="8" height="16" rx="2" fill="#e11d48" />
          </g>
        );
      }

      case "overhead_press": {
        // p=0 barbel di atas kepala, p=1 barbel turun ke bahu
        const barY = lerp(10, 32, p);
        const elbowX_L = lerp(84, 78, p);
        const elbowX_R = lerp(116, 122, p);
        const elbowY = lerp(21, 44, p);
        return (
          <g>
            <line x1="18" y1="98" x2="182" y2="98" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="94" y1="96" x2="94" y2="60" stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" />
            <line x1="106" y1="96" x2="106" y2="60" stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" />
            <line x1="100" y1="60" x2="100" y2="28" stroke="#0f172a" strokeWidth="6.5" strokeLinecap="round" />
            <circle cx="100" cy="18" r="7.5" fill="#0f172a" />
            <line x1="93" y1="32" x2={elbowX_L} y2={elbowY} stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
            <line x1={elbowX_L} y1={elbowY} x2="84" y2={barY} stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
            <line x1="107" y1="32" x2={elbowX_R} y2={elbowY} stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
            <line x1={elbowX_R} y1={elbowY} x2="116" y2={barY} stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
            <line x1="72" y1={barY} x2="128" y2={barY} stroke="#e11d48" strokeWidth="4.5" strokeLinecap="round" />
          </g>
        );
      }

      case "lateral_raise": {
        // p=0 lengan di puncak T (angkat), p=1 lengan turun ke sisi paha
        const lift = 1 - p;
        const angle = lerp(Math.PI / 2 - 0.15, 0.08, lift);
        const armLen = 38;
        const lx = 93 - Math.cos(angle) * armLen;
        const ly = 32 + Math.sin(angle) * armLen;
        const rx = 107 + Math.cos(angle) * armLen;
        const ry = 32 + Math.sin(angle) * armLen;
        return (
          <g>
            <line x1="18" y1="98" x2="182" y2="98" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="94" y1="96" x2="94" y2="60" stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" />
            <line x1="106" y1="96" x2="106" y2="60" stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" />
            <line x1="100" y1="60" x2="100" y2="28" stroke="#0f172a" strokeWidth="6.5" strokeLinecap="round" />
            <circle cx="100" cy="17" r="7.5" fill="#0f172a" />
            <line x1="93" y1="32" x2={lx} y2={ly} stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
            <line x1="107" y1="32" x2={rx} y2={ry} stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
            <circle cx={lx} cy={ly} r="5" fill="#e11d48" />
            <circle cx={rx} cy={ry} r="5" fill="#e11d48" />
          </g>
        );
      }

      case "curl": {
        // p=0 lengan atas tertekuk penuh, p=1 turun lurus ke bawah
        const flex = 1 - p;
        const angle = lerp(Math.PI / 2 - 0.1, -Math.PI / 3, flex);
        const forearmLen = 24;
        const elX = 104;
        const elY = 54;
        const handX = elX + Math.cos(angle) * forearmLen;
        const handY = elY + Math.sin(angle) * forearmLen;
        return (
          <g>
            <line x1="18" y1="98" x2="182" y2="98" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="94" y1="96" x2="94" y2="60" stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" />
            <line x1="106" y1="96" x2="106" y2="60" stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" />
            <line x1="100" y1="60" x2="100" y2="28" stroke="#0f172a" strokeWidth="6.5" strokeLinecap="round" />
            <circle cx="100" cy="17" r="7.5" fill="#0f172a" />
            <line x1="105" y1="33" x2={elX} y2={elY} stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
            <line x1={elX} y1={elY} x2={handX} y2={handY} stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
            <circle cx={handX} cy={handY} r="5.5" fill="#e11d48" />
          </g>
        );
      }

      case "overhead_triceps": {
        // p=0 lengan lurus ke atas, p=1 menekuk jauh ke belakang kepala
        const angle = lerp(-Math.PI / 2, Math.PI * 0.72, p);
        const forearmLen = 22;
        const elX = 105;
        const elY = 12;
        const handX = elX + Math.cos(angle) * forearmLen;
        const handY = elY + Math.sin(angle) * forearmLen;
        return (
          <g>
            <line x1="18" y1="98" x2="182" y2="98" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="94" y1="96" x2="94" y2="60" stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" />
            <line x1="106" y1="96" x2="106" y2="60" stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" />
            <line x1="100" y1="60" x2="100" y2="28" stroke="#0f172a" strokeWidth="6.5" strokeLinecap="round" />
            <circle cx="100" cy="18" r="7.5" fill="#0f172a" />
            <line x1="105" y1="30" x2={elX} y2={elY} stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
            <line x1={elX} y1={elY} x2={handX} y2={handY} stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
            <circle cx={handX} cy={handY} r="5.5" fill="#e11d48" />
          </g>
        );
      }

      case "suitcase_carry": {
        // Gerak jalan di tempat yang halus menjaga bahu rata
        const stride = Math.sin(cycle * Math.PI * 2);
        const leg1X = 100 + stride * 12;
        const leg2X = 100 - stride * 12;
        return (
          <g>
            <line x1="18" y1="98" x2="182" y2="98" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="100" y1="60" x2={leg1X} y2="96" stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" />
            <line x1="100" y1="60" x2={leg2X} y2="96" stroke="#475569" strokeWidth="5.5" strokeLinecap="round" />
            <line x1="100" y1="60" x2="100" y2="28" stroke="#0f172a" strokeWidth="6.5" strokeLinecap="round" />
            <circle cx="100" cy="17" r="7.5" fill="#0f172a" />
            <line x1="107" y1="33" x2="117" y2="66" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
            <rect x="109" y="65" width="18" height="8" rx="2" fill="#e11d48" />
          </g>
        );
      }
    }
  };

  return (
    <div
      className={`relative bg-slate-50 border border-slate-200 rounded-xl flex flex-col justify-between p-2 overflow-hidden ${className}`}
    >
      <div className="flex items-center justify-between gap-1 px-1">
        <span className="text-[10px] font-mono-num font-semibold text-rose-600">
          {diagramKey === "suitcase_carry"
            ? "Jalan Tegak"
            : isPlaying
            ? phaseLabel
            : "Dijeda"}
        </span>
        <button
          type="button"
          onClick={() => setIsPlaying((prev) => !prev)}
          className="w-6 h-6 rounded-md bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 flex items-center justify-center cursor-pointer"
          aria-label={isPlaying ? "Jeda animasi gerakan" : "Putar animasi gerakan"}
          title={isPlaying ? "Jeda animasi" : "Putar animasi"}
        >
          {isPlaying ? (
            <Pause className="w-3 h-3" />
          ) : (
            <Play className="w-3 h-3 fill-current" />
          )}
        </button>
      </div>

      <svg
        viewBox="0 0 200 108"
        className="w-full flex-1 min-h-0"
        role="img"
        aria-label={`Animasi contoh gerakan ${diagramKey}`}
      >
        {renderAnimatedScene()}
      </svg>
    </div>
  );
};

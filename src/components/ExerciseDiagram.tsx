import React from "react";
import { Exercise } from "../types/training";

interface ExerciseDiagramProps {
  diagramKey: Exercise["diagramKey"];
  className?: string;
}

export const ExerciseDiagram: React.FC<ExerciseDiagramProps> = ({
  diagramKey,
  className = "w-full h-36",
}) => {
  const renderScene = () => {
    switch (diagramKey) {
      case "floor_press":
      case "pullover":
      case "glute_bridge":
      case "dead_bug":
        return (
          <g>
            {/* Matras lantai */}
            <line x1="20" y1="96" x2="180" y2="96" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
            {diagramKey === "glute_bridge" ? (
              <>
                {/* Tubuh terangkat membentuk bridge */}
                <circle cx="48" cy="82" r="8" fill="#0f172a" />
                <line x1="56" y1="84" x2="108" y2="56" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
                <line x1="108" y1="56" x2="136" y2="62" stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" />
                <line x1="136" y1="62" x2="146" y2="94" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
                {/* Barbel di pinggul */}
                <circle cx="108" cy="48" r="7" fill="#e11d48" />
                <path d="M108 38 L108 26 M103 31 L108 25 L113 31" stroke="#e11d48" strokeWidth="2" fill="none" strokeLinecap="round" />
              </>
            ) : diagramKey === "dead_bug" ? (
              <>
                <circle cx="45" cy="84" r="8" fill="#0f172a" />
                <line x1="55" y1="86" x2="112" y2="86" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
                <line x1="72" y1="84" x2="72" y2="48" stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" />
                <circle cx="72" cy="44" r="6" fill="#e11d48" />
                <line x1="112" y1="86" x2="122" y2="58" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
                <line x1="112" y1="86" x2="158" y2="76" stroke="#64748b" strokeWidth="4.5" strokeLinecap="round" strokeDasharray="4 3" />
              </>
            ) : (
              <>
                <circle cx="46" cy="84" r="8" fill="#0f172a" />
                <line x1="56" y1="86" x2="115" y2="86" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
                <line x1="115" y1="86" x2="136" y2="62" stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" />
                <line x1="136" y1="62" x2="152" y2="94" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
                {diagramKey === "pullover" ? (
                  <>
                    <line x1="68" y1="84" x2="40" y2="54" stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" />
                    <circle cx="36" cy="50" r="6" fill="#e11d48" />
                    <path d="M44 42 Q66 30 82 48" stroke="#e11d48" strokeWidth="2" fill="none" strokeDasharray="3 3" />
                  </>
                ) : (
                  <>
                    <line x1="74" y1="84" x2="74" y2="42" stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" />
                    <rect x="64" y="34" width="20" height="7" rx="2" fill="#e11d48" />
                    <path d="M96 64 L96 42 M91 47 L96 41 L101 47" stroke="#e11d48" strokeWidth="2" fill="none" strokeLinecap="round" />
                  </>
                )}
              </>
            )}
          </g>
        );
      case "rdl":
      case "bent_row":
      case "single_row":
      case "rear_delt_fly":
        return (
          <g>
            <line x1="20" y1="98" x2="180" y2="98" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
            {/* Kaki */}
            <line x1="92" y1="96" x2="86" y2="60" stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" />
            {/* Torso condong (hip hinge) */}
            <line x1="86" y1="60" x2="128" y2="44" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
            <circle cx="138" cy="39" r="7.5" fill="#0f172a" />
            {/* Lengan & Beban */}
            {diagramKey === "rdl" ? (
              <>
                <line x1="122" y1="47" x2="118" y2="80" stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" />
                <circle cx="118" cy="82" r="7" fill="#e11d48" />
                <path d="M72 58 L60 58 M64 53 L58 58 L64 63" stroke="#e11d48" strokeWidth="2" fill="none" strokeLinecap="round" />
              </>
            ) : diagramKey === "rear_delt_fly" ? (
              <>
                <line x1="122" y1="47" x2="146" y2="64" stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" />
                <circle cx="149" cy="66" r="5.5" fill="#e11d48" />
                <path d="M142 74 Q158 58 152 40" stroke="#e11d48" strokeWidth="2" fill="none" strokeDasharray="3 3" />
              </>
            ) : (
              <>
                <line x1="122" y1="47" x2="112" y2="74" stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" />
                <rect x="102" y="72" width="20" height="7" rx="2" fill="#e11d48" />
                <path d="M134 74 L134 52 M129 57 L134 51 L139 57" stroke="#e11d48" strokeWidth="2" fill="none" strokeLinecap="round" />
              </>
            )}
          </g>
        );
      case "bulgarian_split":
      case "goblet_squat":
        return (
          <g>
            <line x1="20" y1="98" x2="180" y2="98" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
            {diagramKey === "bulgarian_split" ? (
              <>
                {/* Bangku/kursi belakang */}
                <rect x="36" y="72" width="28" height="24" rx="3" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.5" />
                {/* Kaki belakang & depan */}
                <line x1="56" y1="72" x2="88" y2="70" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
                <line x1="88" y1="70" x2="122" y2="68" stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" />
                <line x1="122" y1="68" x2="122" y2="96" stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" />
                {/* Torso & kepala */}
                <line x1="88" y1="70" x2="96" y2="34" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
                <circle cx="98" cy="23" r="7.5" fill="#0f172a" />
                {/* Dumbel di samping */}
                <line x1="94" y1="38" x2="94" y2="68" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
                <rect x="85" y="68" width="18" height="6.5" rx="2" fill="#e11d48" />
              </>
            ) : (
              <>
                {/* Elevasi tumit */}
                <rect x="74" y="92" width="16" height="5" rx="1.5" fill="#94a3b8" />
                {/* Posisi squat dalam */}
                <line x1="82" y1="92" x2="112" y2="70" stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" />
                <line x1="112" y1="70" x2="84" y2="62" stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" />
                <line x1="84" y1="62" x2="96" y2="30" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
                <circle cx="99" cy="20" r="7.5" fill="#0f172a" />
                {/* Dumbel Goblet di dada */}
                <line x1="95" y1="36" x2="114" y2="44" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
                <rect x="111" y="34" width="8" height="16" rx="2" fill="#e11d48" />
              </>
            )}
          </g>
        );
      default:
        // Standing movements: overhead_press, lateral_raise, curl, overhead_triceps, suitcase_carry
        return (
          <g>
            <line x1="20" y1="98" x2="180" y2="98" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="94" y1="96" x2="94" y2="60" stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" />
            <line x1="106" y1="96" x2="106" y2="60" stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" />
            <line x1="100" y1="60" x2="100" y2="28" stroke="#0f172a" strokeWidth="6.5" strokeLinecap="round" />
            <circle cx="100" cy="17" r="7.5" fill="#0f172a" />
            {diagramKey === "overhead_press" && (
              <>
                <line x1="92" y1="32" x2="84" y2="12" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
                <line x1="108" y1="32" x2="116" y2="12" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
                <line x1="72" y1="12" x2="128" y2="12" stroke="#e11d48" strokeWidth="4.5" strokeLinecap="round" />
              </>
            )}
            {diagramKey === "lateral_raise" && (
              <>
                <line x1="94" y1="32" x2="54" y2="35" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
                <line x1="106" y1="32" x2="146" y2="35" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
                <circle cx="51" cy="35" r="5" fill="#e11d48" />
                <circle cx="149" cy="35" r="5" fill="#e11d48" />
              </>
            )}
            {diagramKey === "curl" && (
              <>
                <line x1="106" y1="33" x2="106" y2="54" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
                <line x1="106" y1="54" x2="128" y2="42" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
                <circle cx="131" cy="40" r="5.5" fill="#e11d48" />
              </>
            )}
            {diagramKey === "overhead_triceps" && (
              <>
                <line x1="104" y1="30" x2="104" y2="8" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
                <line x1="104" y1="8" x2="88" y2="22" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
                <circle cx="86" cy="24" r="5.5" fill="#e11d48" />
              </>
            )}
            {diagramKey === "suitcase_carry" && (
              <>
                <line x1="108" y1="33" x2="118" y2="66" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
                <rect x="110" y="65" width="18" height="8" rx="2" fill="#e11d48" />
                <path d="M132 50 L152 50 M147 45 L153 50 L147 55" stroke="#e11d48" strokeWidth="2" fill="none" strokeLinecap="round" />
              </>
            )}
          </g>
        );
    }
  };

  return (
    <div className={`bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-center p-2 ${className}`}>
      <svg
        viewBox="0 0 200 110"
        className="w-full h-full max-h-32"
        role="img"
        aria-label={`Ilustrasi postur ${diagramKey}`}
      >
        {renderScene()}
      </svg>
    </div>
  );
};

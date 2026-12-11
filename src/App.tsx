import { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  BookOpen,
  Calendar,
  Dumbbell,
  LayoutDashboard,
  Play,
  User,
} from "lucide-react";
import {
  BodyMeasurement,
  ExperienceLevel,
  SplitId,
  UserProfile,
  WorkoutSessionLog,
} from "./types/training";
import { SPLIT_PROGRAMS } from "./data/programs";
import {
  STORAGE_KEYS,
  createInitialSeedMeasurement,
  getDefaultProfile,
  getTodayDayIndex,
} from "./utils/progression";
import { OverviewView } from "./components/OverviewView";
import { ScheduleView } from "./components/ScheduleView";
import { LiveWorkoutAssistant } from "./components/LiveWorkoutAssistant";
import { ResearchView } from "./components/ResearchView";
import { ReportsView } from "./components/ReportsView";
import { ProfileView } from "./components/ProfileView";
import { unlockAudio } from "./utils/sound";

type AppTab = "overview" | "schedule" | "assistant" | "research" | "reports" | "profile";

function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>("overview");
  const [profile, setProfile] = useState<UserProfile>(() => {
    const def = getDefaultProfile();
    const loaded = loadJSON<Partial<UserProfile>>(STORAGE_KEYS.PROFILE, def);
    const merged = { ...def, ...loaded };
    const validSplit = SPLIT_PROGRAMS.some((p) => p.id === merged.activeSplit)
      ? merged.activeSplit
      : def.activeSplit;
    const clampedWeek = Math.min(6, Math.max(1, Number(merged.mesocycleWeek) || 1));
    return {
      ...merged,
      activeSplit: validSplit,
      mesocycleWeek: clampedWeek,
    };
  });
  const [logs, setLogs] = useState<WorkoutSessionLog[]>(() =>
    loadJSON<WorkoutSessionLog[]>(STORAGE_KEYS.LOGS, [])
  );
  const [measurements, setMeasurements] = useState<BodyMeasurement[]>(() =>
    loadJSON<BodyMeasurement[]>(
      STORAGE_KEYS.MEASUREMENTS,
      createInitialSeedMeasurement()
    )
  );

  const todayDayIndex = getTodayDayIndex();
  const [sessionDayIndex, setSessionDayIndex] = useState<number>(todayDayIndex);
  const [assistantSessionKey, setAssistantSessionKey] = useState<number>(1);
  const [bannerNotice, setBannerNotice] = useState<string | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState<boolean>(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
    } catch {
      // Abaikan jika storage penuh
    }
  }, [profile]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs));
    } catch {
      // Abaikan jika storage penuh
    }
  }, [logs]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.MEASUREMENTS,
        JSON.stringify(measurements)
      );
    } catch {
      // Abaikan jika storage penuh
    }
  }, [measurements]);

  const activeProgram = useMemo(
    () =>
      SPLIT_PROGRAMS.find((p) => p.id === profile.activeSplit) ??
      SPLIT_PROGRAMS[0],
    [profile.activeSplit]
  );

  const todaySchedule =
    activeProgram.days.find((d) => d.dayIndex === todayDayIndex) ??
    activeProgram.days[0];

  const sessionSchedule =
    activeProgram.days.find((d) => d.dayIndex === sessionDayIndex) ??
    todaySchedule;

  const { weeklyVolumeKg, sessionsThisWeek } = useMemo(() => {
    const now = Date.now();
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
    const recent = logs.filter(
      (l) => now - new Date(l.dateISO).getTime() <= sevenDaysMs
    );
    return {
      sessionsThisWeek: recent.length,
      weeklyVolumeKg: recent.reduce((sum, l) => sum + l.totalVolumeKg, 0),
    };
  }, [logs]);

  const handleStartWorkout = (dayIndex: number) => {
    unlockAudio();
    setSessionDayIndex(dayIndex);
    setAssistantSessionKey((prev) => prev + 1);
    setActiveTab("assistant");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFinishSession = (newLog: WorkoutSessionLog) => {
    setLogs((prev) => [newLog, ...prev]);
    setActiveTab("reports");
    setBannerNotice(
      `Sesi "${newLog.dayTitle}" tersimpan (${newLog.totalVolumeKg.toLocaleString("id-ID")} kg total volume).`
    );
    window.setTimeout(() => setBannerNotice(null), 5000);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleUpdateLevel = (level: ExperienceLevel) => {
    setProfile((prev) => ({ ...prev, level }));
  };

  const handleSelectSplit = (activeSplit: SplitId) => {
    setProfile((prev) => ({ ...prev, activeSplit }));
  };

  const handleUpdateMesocycleWeek = (week: number) => {
    setProfile((prev) => ({
      ...prev,
      mesocycleWeek: Math.min(6, Math.max(1, week)),
    }));
  };

  const handleAddMeasurement = (m: BodyMeasurement) => {
    setMeasurements((prev) => [m, ...prev]);
    setBannerNotice(`Pengukuran tubuh (${m.weightKg} kg) berhasil dicatat.`);
    window.setTimeout(() => setBannerNotice(null), 3500);
  };

  const handleUpdateNutritionProfile = (updates: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...updates }));
  };

  const handleSaveProfileAndMeasurement = (
    updatedProfile: UserProfile,
    newMeasurement: BodyMeasurement | null
  ) => {
    setProfile(updatedProfile);
    if (newMeasurement) {
      setMeasurements((prev) => [newMeasurement, ...prev]);
    }
    setBannerNotice(
      newMeasurement
        ? `Data diri ${updatedProfile.name} & ukuran (${newMeasurement.weightKg} kg) tersimpan.`
        : `Data diri ${updatedProfile.name} berhasil diperbarui.`
    );
    window.setTimeout(() => setBannerNotice(null), 4000);
  };

  const handleDeleteMeasurement = (id: string) => {
    setMeasurements((prev) => prev.filter((m) => m.id !== id));
  };

  const navItems: { id: AppTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: "overview", label: "Ringkasan", icon: LayoutDashboard },
    { id: "schedule", label: "Jadwal", icon: Calendar },
    { id: "assistant", label: "Asisten", icon: Dumbbell },
    { id: "research", label: "Riset", icon: BookOpen },
    { id: "reports", label: "Laporan", icon: BarChart3 },
    { id: "profile", label: "Data Diri", icon: User },
  ];

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-slate-950 flex flex-col pb-20 md:pb-8">
      {/* Top Bar Contract: 3 Zona Tepat */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-8">
          {/* Zona 1: Wordmark tunggal */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab("overview");
            }}
            className="text-xl font-display font-bold tracking-tight text-slate-950 whitespace-nowrap shrink-0"
          >
            Bentuk20
          </a>

          {/* Zona 2: Nav links teks bersih */}
          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-5 lg:gap-7 text-sm font-medium"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === "assistant") {
                      unlockAudio();
                      setAssistantSessionKey((prev) => prev + 1);
                    }
                    setActiveTab(item.id);
                  }}
                  className={`py-1.5 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? "border-rose-600 text-slate-950 font-semibold"
                      : "border-transparent text-slate-600 hover:text-slate-950"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zona 3: 1 Tombol CTA Utama */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => handleStartWorkout(todayDayIndex)}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Mulai Latihan
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Viewport */}
      <main id="top" className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {bannerNotice && (
          <div
            role="status"
            className="mb-6 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-medium text-emerald-900 flex items-center justify-between gap-4"
          >
            <span>{bannerNotice}</span>
            <button
              type="button"
              onClick={() => setBannerNotice(null)}
              className="text-emerald-700 hover:text-emerald-950 font-semibold text-xs cursor-pointer"
            >
              Tutup
            </button>
          </div>
        )}

        {confirmClearOpen && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-rose-950 font-medium">
              Yakin ingin menghapus seluruh riwayat sesi latihan? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmClearOpen(false)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  setLogs([]);
                  setConfirmClearOpen(false);
                }}
                className="px-3.5 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer"
              >
                Ya, Hapus Semua
              </button>
            </div>
          </div>
        )}

        {activeTab === "overview" && (
          <OverviewView
            profile={profile}
            activeProgram={activeProgram}
            todaySchedule={todaySchedule}
            logs={logs}
            weeklyVolumeKg={weeklyVolumeKg}
            sessionsThisWeek={sessionsThisWeek}
            onStartWorkout={handleStartWorkout}
            onNavigateTab={(t) => setActiveTab(t)}
            onUpdateLevel={handleUpdateLevel}
          />
        )}

        {activeTab === "schedule" && (
          <ScheduleView
            profile={profile}
            logs={logs}
            todayDayIndex={todayDayIndex}
            onSelectSplit={handleSelectSplit}
            onUpdateLevel={handleUpdateLevel}
            onUpdateMesocycleWeek={handleUpdateMesocycleWeek}
            onStartWorkout={handleStartWorkout}
          />
        )}

        {activeTab === "assistant" && (
          <LiveWorkoutAssistant
            key={assistantSessionKey}
            day={sessionSchedule}
            splitId={profile.activeSplit}
            level={profile.level}
            mesocycleWeek={profile.mesocycleWeek}
            previousLogs={logs}
            onFinishSession={handleFinishSession}
            onCancel={() => setActiveTab("overview")}
          />
        )}

        {activeTab === "research" && (
          <ResearchView
            profile={profile}
            logs={logs}
            weeklyVolumeKg={weeklyVolumeKg}
            bodyWeightKg={measurements[0]?.weightKg}
          />
        )}

        {activeTab === "reports" && (
          <ReportsView
            profile={profile}
            logs={logs}
            measurements={measurements}
            onAddMeasurement={handleAddMeasurement}
            onUpdateNutritionProfile={handleUpdateNutritionProfile}
            onClearLogs={() => setConfirmClearOpen(true)}
            onStartTodayWorkout={() => handleStartWorkout(todayDayIndex)}
          />
        )}

        {activeTab === "profile" && (
          <ProfileView
            profile={profile}
            measurements={measurements}
            onSaveProfileAndMeasurement={handleSaveProfileAndMeasurement}
            onDeleteMeasurement={handleDeleteMeasurement}
          />
        )}
      </main>

      {/* Footer Minimalis Desktop */}
      <footer className="hidden md:block border-t border-slate-200 bg-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between text-xs text-slate-500">
          <span>Bentuk20 — Panduan Latihan Dumbel &amp; Barbel 20 KG</span>
          <span>Data latihan tersimpan otomatis di peramban Anda</span>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar (< 15% tinggi viewport) */}
      <nav
        aria-label="Navigasi seluler"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-6 h-16"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (item.id === "assistant") {
                  unlockAudio();
                  setAssistantSessionKey((prev) => prev + 1);
                }
                setActiveTab(item.id);
              }}
              className={`flex flex-col items-center justify-center min-h-[44px] px-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
                isActive ? "text-rose-600" : "text-slate-500"
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span className="truncate max-w-[58px]">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

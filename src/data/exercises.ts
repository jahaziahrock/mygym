import { EquipmentMode, Exercise, ExperienceLevel, MuscleGroup } from "../types/training";

export const EXERCISES: Exercise[] = [
  {
    id: "db_floor_press",
    name: "Dumbbell Floor Press (Jeda Bawah)",
    englishName: "Paused Dumbbell Floor Press",
    muscleGroup: MuscleGroup.CHEST,
    secondaryMuscles: ["Bahu Depan", "Triceps"],
    equipmentMode: EquipmentMode.DUMBBELL_PAIR,
    diagramKey: "floor_press",
    impactRating: "Sangat Tinggi (Kompon)",
    defaultSets: 3,
    repRange: "10–15",
    tempo: "3-1-1-0",
    restSeconds: 90,
    starterWeightKg: {
      [ExperienceLevel.BEGINNER]: 6.0,
      [ExperienceLevel.INTERMEDIATE]: 10.0,
    },
    scienceNote:
      "Jeda 1 detik saat siku menyentuh lantai menghilangkan momentum pantulan sehingga serat otot dada (pectoralis major) harus menghasilkan gaya dari posisi diam. Aman bagi kapsul bahu ketika berlatih tanpa bangku gym.",
    cues: [
      "Tekuk lutut dan tempelkan punggung bawah ke matras, tarik tulang belikat ke dalam.",
      "Turunkan dumbel membentuk sudut siku 45° dari tubuh hingga lengan atas menyentuh lantai.",
      "Tahan 1 detik di bawah tanpa melepas ketegangan dada, lalu dorong ke atas agak menyatu.",
    ],
    overloadStrategy:
      "Jika 10 kg/tangan terasa ringan pada 15 rep, lakukan dengan elevasi punggung atas di bantal/sofa (Incline Angle) atau perlambat fase turun menjadi 4 detik.",
  },
  {
    id: "db_pullover",
    name: "Dumbbell Chest & Lat Pullover",
    englishName: "Heavy Dumbbell Pullover",
    muscleGroup: MuscleGroup.CHEST,
    secondaryMuscles: ["Lats (Sayap)", "Core", "Serratus"],
    equipmentMode: EquipmentMode.DUMBBELL_SINGLE,
    diagramKey: "pullover",
    impactRating: "Tinggi (Isolasi Strategis)",
    defaultSets: 3,
    repRange: "12–16",
    tempo: "3-1-1-0",
    restSeconds: 75,
    starterWeightKg: {
      [ExperienceLevel.BEGINNER]: 7.5,
      [ExperienceLevel.INTERMEDIATE]: 12.5,
    },
    scienceNote:
      "Menempatkan dada atas dan latissimus dorsi pada posisi peregangan maksimal (stretch-mediated hypertrophy). Sangat efisien dengan 1 dumbel berat untuk membentuk garis dada bawah hingga sayap punggung.",
    cues: [
      "Berbaring telentang dengan lutut ditekuk, pegang satu sisi pelat dumbel berat dengan kedua telapak tangan.",
      "Jaga siku sedikit menekuk (kunci sudutnya), turunkan dumbel ke belakang kepala hingga terasa tarikan dalam.",
      "Tarik kembali ke atas dada dengan menekan ketiak ke arah pinggul.",
    ],
    overloadStrategy:
      "Lakukan lengthened partials (setengah repetisi dari belakang kepala ke dahi) setelah mencapai kegagalan penuh.",
  },
  {
    id: "bb_overhead_press",
    name: "Standing Barbell Overhead Press",
    englishName: "Barbell 40cm Overhead Press",
    muscleGroup: MuscleGroup.SHOULDERS,
    secondaryMuscles: ["Dada Atas", "Triceps", "Core"],
    equipmentMode: EquipmentMode.BARBELL_40CM,
    diagramKey: "overhead_press",
    impactRating: "Sangat Tinggi (Kompon)",
    defaultSets: 3,
    repRange: "8–12",
    tempo: "2-1-1-0",
    restSeconds: 90,
    starterWeightKg: {
      [ExperienceLevel.BEGINNER]: 10.0,
      [ExperienceLevel.INTERMEDIATE]: 15.0,
    },
    scienceNote:
      "Riset EMG menunjukkan overhead press berdiri menghasilkan aktivasi deltoid anterior tertinggi sekaligus merekrut otot inti secara menyeluruh untuk postur tegap dan bahu tampak lebih lebar.",
    cues: [
      "Rakit konektor barbel 40 cm. Berdiri selebar bahu, kencangkan perut dan bokong agar pinggang tidak melengkung.",
      "Pegang barbel sedikit lebih lebar dari bahu, siku menghadap agak ke depan.",
      "Dorong vertikal lurus melewati wajah hingga lengan terkunci penuh, turunkan perlahan ke tulang selangka.",
    ],
    overloadStrategy:
      "Jika mencapai 20 kg × 12 rep, beralihlah ke Single-Arm Standing Dumbbell Press (unilateral) dengan 10–12 kg per tangan.",
  },
  {
    id: "db_lateral_raise",
    name: "Dumbbell Lateral Raise (Tempo)",
    englishName: "Controlled Lateral Raise",
    muscleGroup: MuscleGroup.SHOULDERS,
    secondaryMuscles: ["Trapezius Atas"],
    equipmentMode: EquipmentMode.DUMBBELL_PAIR,
    diagramKey: "lateral_raise",
    impactRating: "Tinggi (Isolasi Strategis)",
    defaultSets: 3,
    repRange: "12–20",
    tempo: "2-1-3-0",
    restSeconds: 60,
    starterWeightKg: {
      [ExperienceLevel.BEGINNER]: 3.0,
      [ExperienceLevel.INTERMEDIATE]: 4.5,
    },
    scienceNote:
      "Bahu samping (lateral deltoid) adalah otot terpenting untuk menciptakan ilusi pinggang lebih ramping dan siluet V-taper. Beban ringan-sedang (3–6 kg) justru paling optimal karena mencegah otot trapezius mengambil alih.",
    cues: [
      "Condongkan badan sedikit ke depan (10–15°), mulai dengan dumbel di depan paha samping.",
      "Angkat ke samping dengan memimpin dari siku (bukan pergelangan tangan) sejajar bidang tulang belikat.",
      "Tahan 1 detik sejajar bahu, lalu turunkan 3 detik penuh tanpa menjatuhkan lengan.",
    ],
    overloadStrategy:
      "Tambahkan 5–8 lengthened partials (ayunan terkontrol di sepertiga bawah) segera setelah tidak mampu mengangkat sampai sejajar bahu.",
  },
  {
    id: "bb_bent_row",
    name: "Barbell Bent-Over Row",
    englishName: "Barbell 40cm Bent-Over Row",
    muscleGroup: MuscleGroup.BACK,
    secondaryMuscles: ["Biceps", "Rear Delts", "Erector Spinae"],
    equipmentMode: EquipmentMode.BARBELL_40CM,
    diagramKey: "bent_row",
    impactRating: "Sangat Tinggi (Kompon)",
    defaultSets: 3,
    repRange: "10–14",
    tempo: "2-1-2-0",
    restSeconds: 90,
    starterWeightKg: {
      [ExperienceLevel.BEGINNER]: 12.0,
      [ExperienceLevel.INTERMEDIATE]: 18.0,
    },
    scienceNote:
      "Melatih ketebalan punggung tengah (rhomboids, mid-traps) dan latissimus dorsi secara bersamaan. Menggunakan mode barbel 40 cm memungkinkan Anda memanfaatkan hingga total 20 kg secara efisien.",
    cues: [
      "Tekuk pinggul (hip hinge) hingga torso sekitar 45°, punggung tetap lurus dan netral.",
      "Tarik barbel ke arah pusar sambil merapatkan kedua tulang belikat.",
      "Tahan puncak kontraksi 1 detik, lalu turunkan hingga bahu meregang penuh ke depan.",
    ],
    overloadStrategy:
      "Saat 20 kg mudah mencapai 14 rep, tahan puncak kontraksi 2 detik penuh atau gunakan pegangan terbalik (underhand) dengan tempo lambat.",
  },
  {
    id: "db_single_arm_row",
    name: "Single-Arm Heavy Dumbbell Row",
    englishName: "Unilateral Dumbbell Row",
    muscleGroup: MuscleGroup.BACK,
    secondaryMuscles: ["Biceps", "Core Anti-Rotasi"],
    equipmentMode: EquipmentMode.DUMBBELL_SINGLE,
    diagramKey: "single_row",
    impactRating: "Sangat Tinggi (Kompon)",
    defaultSets: 3,
    repRange: "10–15 / sisi",
    tempo: "2-1-3-1",
    restSeconds: 75,
    starterWeightKg: {
      [ExperienceLevel.BEGINNER]: 8.5,
      [ExperienceLevel.INTERMEDIATE]: 14.0,
    },
    scienceNote:
      "Riset menunjukkan latihan unilateral mengurangi kelelahan punggung bawah dan menghasilkan aktivasi EMG latissimus dorsi lebih tinggi karena rentang gerak (ROM) lebih dalam.",
    cues: [
      "Tumpu satu tangan di kursi/meja kokoh, jaga punggung rata sejajar lantai.",
      "Biarkan bahu turun sedikit di posisi bawah untuk peregangan lats maksimal.",
      "Tarik dumbel ke arah saku celana (melengkung ke belakang), bukan lurus ke dada.",
    ],
    overloadStrategy:
      "Rakit 1 dumbel hingga 14–16.5 kg dengan menggabungkan pelat. Akhiri set dengan 4–6 lengthened partials.",
  },
  {
    id: "db_rear_delt_fly",
    name: "Bent-Over Rear Delt Fly",
    englishName: "Prone Rear Delt Fly",
    muscleGroup: MuscleGroup.BACK,
    secondaryMuscles: ["Bahu Belakang", "Rhomboids"],
    equipmentMode: EquipmentMode.DUMBBELL_PAIR,
    diagramKey: "rear_delt_fly",
    impactRating: "Tinggi (Isolasi Strategis)",
    defaultSets: 3,
    repRange: "14–20",
    tempo: "2-1-2-0",
    restSeconds: 60,
    starterWeightKg: {
      [ExperienceLevel.BEGINNER]: 3.0,
      [ExperienceLevel.INTERMEDIATE]: 4.5,
    },
    scienceNote:
      "Memperbaiki postur bahu maju akibat duduk lama dan memberi tampilan bahu 3D bulat saat dilihat dari samping maupun belakang.",
    cues: [
      "Bungkukkan torso hampir sejajar lantai (atau duduk membungkuk di ujung kursi).",
      "Bentangkan lengan ke samping luar seperti sayap dengan siku sedikit menekuk.",
      "Fokus menjauhkan beban ke samping bukan memeras tulang belikat secara berlebihan.",
    ],
    overloadStrategy:
      "Tingkatkan repetisi hingga 20 dengan jeda 1 detik di puncak sebelum menaikkan pelat ke 4.5–6.0 kg.",
  },
  {
    id: "bb_rdl",
    name: "Barbell Romanian Deadlift (RDL)",
    englishName: "Barbell 40cm Romanian Deadlift",
    muscleGroup: MuscleGroup.LEGS,
    secondaryMuscles: ["Glutes", "Hamstring", "Punggung Bawah"],
    equipmentMode: EquipmentMode.BARBELL_40CM,
    diagramKey: "rdl",
    impactRating: "Sangat Tinggi (Kompon)",
    defaultSets: 3,
    repRange: "10–15",
    tempo: "3-1-1-0",
    restSeconds: 105,
    starterWeightKg: {
      [ExperienceLevel.BEGINNER]: 14.0,
      [ExperienceLevel.INTERMEDIATE]: 20.0,
    },
    scienceNote:
      "Gerakan hip-hinge terbaik menurut literatur hipertrofi karena memicu ketegangan puncak pada hamstring dan gluteus maximus saat otot berada di panjang maksimal.",
    cues: [
      "Pegang barbel 40 cm di depan paha, lutut sedikit ditekuk dan kunci sudut lutut tersebut.",
      "Dorong pinggul lurus ke belakang seolah menutup pintu mobil dengan bokong; barbel menempel dekat tulang kering.",
      "Berhenti saat pinggul tidak bisa mundur lagi (sekitar pertengahan tulang kering), lalu dorong pinggul maju.",
    ],
    overloadStrategy:
      "Ketika barbel 20 kg mudah mencapai 15 rep, beralih ke Single-Leg Dumbbell RDL (B-Stance) yang melipatgandakan beban per kaki!",
  },
  {
    id: "db_bulgarian_split_squat",
    name: "Dumbbell Bulgarian Split Squat",
    englishName: "Bulgarian Split Squat",
    muscleGroup: MuscleGroup.LEGS,
    secondaryMuscles: ["Gluteus Maximus", "Quadriceps", "Core"],
    equipmentMode: EquipmentMode.DUMBBELL_PAIR,
    diagramKey: "bulgarian_split",
    impactRating: "Sangat Tinggi (Kompon)",
    defaultSets: 3,
    repRange: "8–12 / kaki",
    tempo: "3-1-1-0",
    restSeconds: 90,
    starterWeightKg: {
      [ExperienceLevel.BEGINNER]: 4.5,
      [ExperienceLevel.INTERMEDIATE]: 8.5,
    },
    scienceNote:
      "Senjata rahasia latihan kaki dengan beban 20 kg: studi EMG membuktikan aktivasi quad dan glute pada Bulgarian Split Squat menyamai barbell back squat berat namun tanpa beban tulang belakang.",
    cues: [
      "Letakkan punggung kaki belakang di atas kursi/sofa setinggi lutut.",
      "Condongkan badan sedikit ke depan (bias glutes) atau tegak (bias paha depan), turunkan pinggul ke bawah dan sedikit ke belakang.",
      "Dorong melalui tumit dan bagian tengah telapak kaki depan hingga berdiri kembali.",
    ],
    overloadStrategy:
      "Mulai tanpa beban jika belum seimbang, lalu naik bertahap hingga 10 kg per tangan (20 kg total) dengan jeda 2 detik di posisi terbawah.",
  },
  {
    id: "db_goblet_squat",
    name: "Heavy Goblet Squat (Tumit Terangkat)",
    englishName: "Heels-Elevated Goblet Squat",
    muscleGroup: MuscleGroup.LEGS,
    secondaryMuscles: ["Quadriceps", "Core Atas"],
    equipmentMode: EquipmentMode.DUMBBELL_SINGLE,
    diagramKey: "goblet_squat",
    impactRating: "Sangat Tinggi (Kompon)",
    defaultSets: 3,
    repRange: "12–18",
    tempo: "3-1-1-0",
    restSeconds: 90,
    starterWeightKg: {
      [ExperienceLevel.BEGINNER]: 8.5,
      [ExperienceLevel.INTERMEDIATE]: 14.0,
    },
    scienceNote:
      "Mengangkat tumit 2–3 cm (di atas pelat atau buku tipis) memaksimalkan fleksi lutut sehingga fokus hipertrofi langsung mengarah ke paha depan (vastus lateralis & medialis) bahkan dengan beban 12–16 kg.",
    cues: [
      "Pegang 1 dumbel berat secara vertikal menempel di depan dada atas.",
      "Turun sedalam mungkin dengan torso tetap tegak, siku masuk di antara paha.",
      "Jeda 1 detik di dasar squat sebelum mendorong kuat ke atas.",
    ],
    overloadStrategy:
      "Gunakan tempo 4 detik turun + 2 detik jeda di dasar (1.5 rep: turun penuh, naik setengah, turun lagi, baru naik penuh).",
  },
  {
    id: "bb_glute_bridge",
    name: "Barbell Glute Bridge / Hip Thrust",
    englishName: "Barbell 40cm Glute Bridge",
    muscleGroup: MuscleGroup.LEGS,
    secondaryMuscles: ["Hamstring", "Core"],
    equipmentMode: EquipmentMode.BARBELL_40CM,
    diagramKey: "glute_bridge",
    impactRating: "Sangat Tinggi (Kompon)",
    defaultSets: 3,
    repRange: "12–20",
    tempo: "2-2-2-0",
    restSeconds: 75,
    starterWeightKg: {
      [ExperienceLevel.BEGINNER]: 12.0,
      [ExperienceLevel.INTERMEDIATE]: 20.0,
    },
    scienceNote:
      "Posisi pinggul penuh saat menahan puncak memberikan puncak aktivasi gluteus maximus tertinggi dibanding squat saja, membentuk postur pinggul dan bokong yang kencang.",
    cues: [
      "Berbaring telentang dengan lutut ditekuk 90°; letakkan barbel 40 cm di lipatan pinggul (beri alas handuk agar nyaman).",
      "Dorong tumit ke lantai, angkat pinggul hingga bahu-pinggul-lutut membentuk garis lurus.",
      "Remas bokong kuat selama 2 detik penuh di puncak, jangan melengkungkan punggung bawah.",
    ],
    overloadStrategy:
      "Jika barbel 20 kg mudah di 20 rep, lakukan versi Single-Leg Glute Bridge dengan 1 dumbel 10–14 kg.",
  },
  {
    id: "db_lean_curl",
    name: "Seated Lean-Back Dumbbell Curl",
    englishName: "Stretched Biceps Curl",
    muscleGroup: MuscleGroup.ARMS,
    secondaryMuscles: ["Lengan Bawah (Forearms)"],
    equipmentMode: EquipmentMode.DUMBBELL_PAIR,
    diagramKey: "curl",
    impactRating: "Tinggi (Isolasi Strategis)",
    defaultSets: 3,
    repRange: "10–15",
    tempo: "2-0-3-1",
    restSeconds: 60,
    starterWeightKg: {
      [ExperienceLevel.BEGINNER]: 4.5,
      [ExperienceLevel.INTERMEDIATE]: 7.5,
    },
    scienceNote:
      "Menyandarkan punggung sedikit ke belakang memposisikan siku di belakang garis torso, memicu peregangan kepala panjang biceps (long head) yang terbukti lebih efektif menumbuhkan puncak biceps.",
    cues: [
      "Duduk di kursi bersandaran atau berdiri tegak dengan siku agak tertarik ke belakang.",
      "Putar telapak tangan menghadap depan (supinasi) dan tekuk siku tanpa mengayunkan bahu.",
      "Turunkan 3 detik penuh hingga lengan benar-benar lurus di bawah (jeda 1 detik).",
    ],
    overloadStrategy:
      "Lakukan alternating curl atau 1.5 rep di paruh bawah setelah gagal melakukan rep penuh.",
  },
  {
    id: "db_overhead_triceps",
    name: "Single-Arm Overhead Triceps Extension",
    englishName: "Overhead Long-Head Triceps Extension",
    muscleGroup: MuscleGroup.ARMS,
    secondaryMuscles: ["Stabilisator Bahu"],
    equipmentMode: EquipmentMode.DUMBBELL_SINGLE,
    diagramKey: "overhead_triceps",
    impactRating: "Tinggi (Isolasi Strategis)",
    defaultSets: 3,
    repRange: "10–15 / tangan",
    tempo: "3-1-1-0",
    restSeconds: 60,
    starterWeightKg: {
      [ExperienceLevel.BEGINNER]: 3.5,
      [ExperienceLevel.INTERMEDIATE]: 6.0,
    },
    scienceNote:
      "Studi oleh Maeo dkk. membuktikan latihan overhead triceps extension menghasilkan pertumbuhan otot triceps 40% lebih besar daripada pushdown karena meregangkan long head triceps secara maksimal.",
    cues: [
      "Pegang 1 dumbel lurus di atas kepala, siku menunjuk ke atas dan tetap diam di samping kepala.",
      "Turunkan dumbel ke belakang leher sedalam mungkin dengan kontrol 3 detik hingga triceps terasa meregang penuh.",
      "Ekstensikan siku kembali ke atas tanpa mengayunkan bahu.",
    ],
    overloadStrategy:
      "Setelah gagal pada rep penuh, lanjutkan 4–5 repetisi setengah dari posisi peregangan terbawah.",
  },
  {
    id: "db_weighted_dead_bug",
    name: "Weighted Dead Bug / Hollow Hold",
    englishName: "Weighted Dead Bug",
    muscleGroup: MuscleGroup.CORE,
    secondaryMuscles: ["Transverse Abdominis", "Obliques"],
    equipmentMode: EquipmentMode.DUMBBELL_SINGLE,
    diagramKey: "dead_bug",
    impactRating: "Tinggi (Isolasi Strategis)",
    defaultSets: 3,
    repRange: "10–14 / sisi",
    tempo: "3-1-1-0",
    restSeconds: 60,
    starterWeightKg: {
      [ExperienceLevel.BEGINNER]: 3.5,
      [ExperienceLevel.INTERMEDIATE]: 6.0,
    },
    scienceNote:
      "Melatih otot perut dalam (transverse abdominis) untuk mengencangkan pinggang secara fungsional sekaligus melindungi punggung bawah saat melakukan barbell row dan RDL.",
    cues: [
      "Berbaring telentang, pegang 1 dumbel ringan lurus ke atas dada; tekuk kedua lutut 90° di udara.",
      "Tempelkan punggung bawah rapat ke matras (tidak ada celah).",
      "Luruskan satu kaki mendekati lantai sambil membuang napas panjang, tahan 1 detik, lalu kembali.",
    ],
    overloadStrategy:
      "Turunkan lengan yang memegang dumbel sedikit ke belakang kepala bersamaan dengan kaki yang lurus untuk beban tuas lebih besar.",
  },
  {
    id: "db_suitcase_carry",
    name: "Heavy Unilateral Suitcase Carry",
    englishName: "Single-Arm Suitcase Carry",
    muscleGroup: MuscleGroup.CORE,
    secondaryMuscles: ["Obliques", "Grip", "Trapezius Atas"],
    equipmentMode: EquipmentMode.DUMBBELL_SINGLE,
    diagramKey: "suitcase_carry",
    impactRating: "Sangat Tinggi (Kompon)",
    defaultSets: 3,
    repRange: "30–40 langkah / sisi",
    tempo: "Kontrol Tegak",
    restSeconds: 60,
    starterWeightKg: {
      [ExperienceLevel.BEGINNER]: 10.0,
      [ExperienceLevel.INTERMEDIATE]: 15.0,
    },
    scienceNote:
      "Anti-lateral flexion memaksa otot samping perut (obliques) dan quadratus lumborum bekerja keras menahan tubuh agar tetap tegak sempurna tanpa memperlebar pinggang.",
    cues: [
      "Pegang 1 dumbel berat di satu sisi tangan saja seperti membawa koper.",
      "Jaga kedua bahu sejajar sempurna (jangan miring ke sisi beban maupun menjauhinya).",
      "Berjalan perlahan dan terkontrol di ruangan sebanyak 30–40 langkah lalu ganti tangan.",
    ],
    overloadStrategy:
      "Naikkan beban hingga 15–16.5 kg atau perlambat langkah dengan jeda 1 kaki di setiap langkah.",
  },
];

export const EXERCISE_MAP = new Map<string, Exercise>(
  EXERCISES.map((ex) => [ex.id, ex])
);

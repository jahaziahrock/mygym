import express from "express";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: "1mb" }));

interface CoachContext {
  splitName?: string;
  level?: string;
  totalSessions?: number;
  weeklyVolumeKg?: number;
  bodyWeightKg?: number;
  targetGoal?: string;
  recentExercises?: string[];
}

app.post("/api/coach", async (req, res) => {
  const { question, context } = req.body as {
    question?: unknown;
    context?: CoachContext;
  };

  if (typeof question !== "string" || question.trim().length === 0) {
    res.status(400).json({ error: "Pertanyaan tidak boleh kosong." });
    return;
  }

  if (question.trim().length > 1200) {
    res.status(400).json({ error: "Pertanyaan terlalu panjang (maksimal 1200 karakter)." });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    res.status(503).json({
      error: "GEMINI_API_KEY belum dikonfigurasi pada panel Settings > Secrets.",
    });
    return;
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    const equipmentSpec = [
      "Inventaris alat pengguna (Set Dumbel & Barbel Multifungsi 20 KG):",
      "- 4 pelat x 1.25 kg (total 5 kg)",
      "- 4 pelat x 1.5 kg (total 6 kg)",
      "- 4 pelat x 2.0 kg (total 8 kg)",
      "- 2 batang halter anti-selip (~0.5 kg/batang) + 4 mur pengunci",
      "- 1 batang penghubung barbel 40 cm (menggabungkan 2 dumbel menjadi barbel hingga total 20 kg)",
    ].join("\n");

    const userSummary = context
      ? [
          `Program aktif: ${context.splitName || "Upper/Lower 4 Hari"}`,
          `Level: ${context.level || "Menengah"}`,
          `Total sesi tercatat: ${context.totalSessions ?? 0}`,
          `Volume minggu ini: ${context.weeklyVolumeKg ?? 0} kg`,
          context.bodyWeightKg ? `Berat badan: ${context.bodyWeightKg} kg` : "",
          context.targetGoal ? `Fokus bentuk tubuh: ${context.targetGoal}` : "",
          context.recentExercises?.length
            ? `Latihan terakhir: ${context.recentExercises.slice(0, 6).join(", ")}`
            : "",
        ]
          .filter(Boolean)
          .join("\n")
      : "";

    const systemInstruction = [
      "Anda adalah pelatih kebugaran pribadi dan ahli hipertrofi berbasis sains (EMG & biomekanika) yang berbahasa Indonesia lugas, ramah, dan praktis.",
      "Pengguna memiliki set dumbel multifungsi 20 kg yang dapat dirakit menjadi 2 dumbel (maks 10 kg/tangan simetris), 1 dumbel berat unilateral (hingga ~14-16 kg), atau 1 barbel 40cm (maks 20 kg).",
      "Berikan jawaban yang terstruktur, konkret, aman bagi sendi, dan selalu sertakan rekomendasi pelat beban yang realistis sesuai inventaris 20 kg milik pengguna serta teknik progresi (tempo eksentrik 3 detik, jeda peregangan, unilateral, atau lengthened partials) jika diperlukan.",
      "Jawab ringkas dalam 3-5 poin terfokus agar mudah dibaca di sela latihan.",
    ].join(" ");

    const prompt = `${equipmentSpec}\n\nProfil & Progres Pengguna:\n${userSummary}\n\nPertanyaan Pengguna:\n${question.trim()}`;

    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: prompt,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

    const answer = response.text?.trim();
    if (!answer) {
      res.status(502).json({ error: "Model tidak mengembalikan jawaban. Silakan coba lagi." });
      return;
    }

    res.json({ answer });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Terjadi kesalahan saat menghubungi asisten pelatih.";
    res.status(502).json({ error: message });
  }
});

async function startServer() {
  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV === "production") {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*all", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === "true" ? false : { server: httpServer },
        ws: { server: httpServer },
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Bentuk20 server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

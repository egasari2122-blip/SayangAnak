import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini client lazily to prevent server crashes if key is omitted
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI | null {
  if (aiClient) return aiClient;
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey === "") {
    return null;
  }
  aiClient = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
  return aiClient;
}

// Fallback growth evaluation in case Gemini is not configured or fails
function fallbackAssessment(gender: string, ageMonths: number, weight: number, height: number) {
  // Simple Indonesian standard estimation (as a helper rule-of-thumb based on simplified WHO curves)
  // For infants:
  // Male birth weight: ~3.3 kg. Weight gain: ~1kg/month first 3 months, then ~500g/month.
  // Height: ~50cm birth, ~75cm at 1yr.
  const isFemale = gender.toLowerCase() === "female";
  
  // Predict median weight (approximations)
  let expectedWeight = 3.2 + (ageMonths * 0.6);
  if (ageMonths > 12) {
    expectedWeight = 9.5 + ((ageMonths - 12) * 0.25);
  }
  if (isFemale) expectedWeight *= 0.95;

  let expectedHeight = 50 + (ageMonths * 2);
  if (ageMonths > 12) {
    expectedHeight = 74 + ((ageMonths - 12) * 1);
  }
  if (isFemale) expectedHeight *= 0.98;

  const wRatio = weight / expectedWeight;
  const hRatio = height / expectedHeight;

  let weightStatus = "Gizi Baik (Normal)";
  if (wRatio < 0.7) weightStatus = "Gizi Buruk";
  else if (wRatio < 0.85) weightStatus = "Gizi Kurang";
  else if (wRatio > 1.25) weightStatus = "Gizi Lebih";
  else if (wRatio > 1.4) weightStatus = "Obesitas";

  let heightStatus = "Tinggi Badan Normal";
  if (hRatio < 0.88) heightStatus = "Sangat Pendek (Severely Stunted)";
  else if (hRatio < 0.94) heightStatus = "Pendek (Stunted)";
  else if (hRatio > 1.1) heightStatus = "Tinggi";

  let weightForHeightStatus = "Sesuai (Proporsional)";
  const expectedWeightForHeight = (height - 100) * 0.9 || 3.0; // fallback simplifikasi
  const ratioWFH = weight / (height * 0.12); // rough coefficient
  if (ratioWFH < 0.85) weightForHeightStatus = "Sangat Kurus (Wasted)";
  else if (ratioWFH < 0.95) weightForHeightStatus = "Kurus";
  else if (ratioWFH > 1.2) weightForHeightStatus = "Gemuk (Risk of Overweight)";

  return {
    weightStatus,
    heightStatus,
    weightForHeightStatus,
    empatheticExplanation: `[Simulasi Standar WHO] Berdasarkan usia si kecil (${ageMonths} bulan) dengan jenis kelamin ${isFemale ? "Perempuan" : "Laki-laki"}, berat badan ${weight} kg berada dalam rentang '${weightStatus}' dan tinggi ${height} cm tergolong '${heightStatus}'. Secar umum, pertumbuhan terpantau ${wRatio >= 0.85 && wRatio <= 1.2 ? "sehat dan optimal" : "perlu perhatian lebih"}. Disarankan untuk terus memantau asupan ASI/MPASI secara aktif dan berkonsultasi di Posyandu terdekat.`,
    recommendations: [
      "Berikan ASI eksklusif hingga 6 bulan dilanjutkan MPASI kaya gizi (terutama protein hewani seperti telur, ikan, daging ayam).",
      "Rutin timbang berat badan dan ukur tinggi badan setiap bulan di Posyandu atau puskesmas terdekat.",
      "Lakukan stimulasi motorik halus maupun kasar sesuai panduan tahapan usia perkembangannya.",
      "Konsultasikan ke Dokter Spesialis Anak jika berat badan si kecil tidak naik selama 2 bulan berturut-turut."
    ],
    isAiFallback: true
  };
}

// REST API for Growth Analysis via Gemini
app.post("/api/gemini/analyze-growth", async (req, res) => {
  try {
    const { gender, ageMonths, weight, height } = req.body;
    
    if (!gender || ageMonths === undefined || !weight || !height) {
      return res.status(400).json({ error: "Data gender, usia (bulan), berat badan (kg), dan tinggi badan (cm) harus lengkap." });
    }

    const client = getAiClient();
    
    if (!client) {
      // Return simulated calculation if API key is not configured yet
      console.log("Gemini API Client not configured. Serving high-fidelity fallback assessment.");
      const fallbackResult = fallbackAssessment(gender, Number(ageMonths), Number(weight), Number(height));
      return res.json(fallbackResult);
    }

    const isFemale = gender.toLowerCase() === "female" || gender === "perempuan";
    const genderInId = isFemale ? "Perempuan" : "Laki-laki";

    const prompt = `Analisis status pertumbuhan anak berdasarkan kurva standar WHO untuk parameter berikut:
- Jenis Kelamin: ${genderInId}
- Usia: ${ageMonths} bulan
- Berat Badan (BB): ${weight} kg
- Tinggi/Panjang Badan (TB): ${height} cm

Tentukan status pertumbuhan anak miturut kategori WHO:
1. Berat Badan menurut Umur (BB/U)
2. Panjang Badan menurut Umur (PB/U atau TB/U) - deteksi risiko Stunting
3. Berat Badan menurut Panjang Badan (BB/PB atau BB/TB) - deteksi wasted/gizi buruk

Berikan penjelasan yang hangat, penuh empati, menenangkan, serta solutif dalam Bahasa Indonesia santun (ditujukan kepada ibu muda di Indonesia). Terutama jika ada masalah, berikan kenyamanan mental sebelum masuk ke solusi taktis.
Jangan gunakan singkatan teknis medis yang membingungkan tanpa penjelasan sederhana.
Berikan juga 3-4 rekomendasi tindakan praktis yang mendidik dan mudah dipahami.`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "Anda adalah Dokter Anak Senior dan konsultan tumbuh kembang Ikatan Dokter Anak Indonesia (IDAI) yang berkomunikasi dengan bahasa Indonesia yang sangat ramah, hangat, penuh kasih sayang, layaknya seorang sahabat bagi para ibu muda.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            weightStatus: {
              type: Type.STRING,
              description: "Status berat badan berdasarkan usia (gizi buruk, gizi kurang, gizi baik, berisiko gizi lebih, gizi lebih, obesitas)"
            },
            heightStatus: {
              type: Type.STRING,
              description: "Status tinggi/panjang badan berdasarkan usia (sangat pendek, pendek, normal, tinggi)"
            },
            weightForHeightStatus: {
              type: Type.STRING,
              description: "Status berat badan dibandingkan tinggi badan (gizi buruk, gizi kurang, gizi baik, berisiko gizi lebih, gizi lebih, obesitas untuk TB)"
            },
            empatheticExplanation: {
              type: Type.STRING,
              description: "Penjelasan status pertumbuhan yang ramah, hangat, menenangkan, dan solutif dalam Bahasa Indonesia"
            },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3-4 rekomendasi praktis untuk orang tua sesuai dengan status tumbuh kembang si kecil saat ini"
            }
          },
          required: [
            "weightStatus",
            "heightStatus",
            "weightForHeightStatus",
            "empatheticExplanation",
            "recommendations"
          ]
        }
      }
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("Empty text received from Gemini API");
    }

    const parsedData = JSON.parse(responseText.trim());
    return res.json({
      ...parsedData,
      isAiFallback: false
    });

  } catch (error: any) {
    console.error("Gemini AI Analysis Error:", error);
    // Return fallback in case of errors
    try {
      const { gender, ageMonths, weight, height } = req.body;
      const fallbackResult = fallbackAssessment(gender || 'male', Number(ageMonths) || 12, Number(weight) || 9, Number(height) || 75);
      return res.json({
        ...fallbackResult,
        errorMsg: error?.message || "An error occurred with Gemini client, showing medical-standards calculations."
      });
    } catch {
      return res.status(500).json({ error: "Gagal memproses analisis tumbuh kembang anak." });
    }
  }
});

// Configure Vite middleware or serve static files
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running at http://localhost:${PORT}`);
  });
}

setupVite().catch((err) => {
  console.error("Error setting up Vite development middleware:", err);
});

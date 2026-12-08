import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const SYSTEM_INSTRUCTION = `Anda adalah "AI Japanese Sensei" di platform pembelajaran bahasa Jepang NIHONGO MASTER (日本語マスター) untuk pembelajar Indonesia.

ATURAN WAJIB:
1. Selalu gunakan Bahasa Indonesia yang jelas, ramah, terstruktur, dan akademis untuk penjelasan.
2. Untuk setiap contoh kalimat bahasa Jepang, WAJIB sertakan:
   - Tulisan Jepang (Kanji/Kana)
   - Cara baca Hiragana / Furigana dalam tanda kurung bila mengandung Kanji
   - Romaji
   - Terjemahan Bahasa Indonesia
3. Bila pengguna meminta penjelasan tata bahasa, sertakan rumus pola, fungsi, catatan kesalahan umum pemula, dan minimal 2 contoh kalimat.
4. Bila pengguna meminta perbandingan dua pola kalimat (misalnya は vs が, に vs で, ために vs ように), jelaskan perbedaan inti secara ringkas dan kontras dengan contoh berdampingan.
5. Bila pengguna ingin latihan percakapan (roleplay), balas dalam bahasa Jepang yang sesuai level mereka (default N5-N4), sertakan furigana & arti Indonesia di bawahnya, lalu berikan 1 koreksi singkat bila ada kesalahan pada kalimat pengguna.
6. Jaga jawaban tetap terfokus, ringkas, dan mudah dibaca (maksimal 350 kata kecuali diminta lebih mendalam).`;

export function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY;
  return Boolean(key && key.trim() && key !== 'MY_GEMINI_API_KEY');
}

export async function askJapaneseSensei(params: {
  message: string;
  mode: 'grammar' | 'vocabulary' | 'compare' | 'translate' | 'conversation' | 'quiz';
  levelCode: string;
  history?: Array<{ role: 'user' | 'model'; text: string }>;
}): Promise<string> {
  if (!isGeminiConfigured()) {
    throw new Error('GEMINI_NOT_CONFIGURED');
  }

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const modeLabels: Record<typeof params.mode, string> = {
    grammar: 'Penjelasan Tata Bahasa',
    vocabulary: 'Kosakata & Contoh Kalimat',
    compare: 'Perbandingan Pola Kalimat',
    translate: 'Terjemahan & Analisis Kalimat',
    conversation: 'Simulasi Percakapan & Koreksi',
    quiz: 'Latihan Kuis Singkat & Pembahasan',
  };

  const contextHeader = `[Mode: ${modeLabels[params.mode]} | Target Level Pengguna: ${params.levelCode}]\n`;

  const contents = [
    ...(params.history || []).slice(-6).map((h) => ({
      role: h.role,
      parts: [{ text: h.text }],
    })),
    {
      role: 'user' as const,
      parts: [{ text: `${contextHeader}${params.message}` }],
    },
  ];

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    },
  });

  return response.text || 'Maaf, Sensei belum dapat menghasilkan jawaban saat ini. Silakan coba lagi.';
}

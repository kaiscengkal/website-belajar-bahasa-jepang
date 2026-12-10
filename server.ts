import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { asc, eq, inArray } from 'drizzle-orm';
import { z } from 'zod';
import { ensureDatabaseSeeded } from './src/db/seed.ts';
import {
  db,
  getCurriculumOverview,
  getLessonDetail,
  getPublicPlatformStats,
  grammarPatterns,
  jlptExams,
  kanji,
  listeningMaterials,
  questionOptions,
  questions,
  readingMaterials,
  vocabularies,
} from './src/db/queries.ts';
import { askJapaneseSensei, isGeminiConfigured } from './src/lib/gemini-server.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.set('trust proxy', 1);
app.use(express.json({ limit: '1mb' }));

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Lazy one-time database seed middleware for API routes (no startup probe)
app.use('/api', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    await ensureDatabaseSeeded();
    next();
  } catch (error) {
    console.error('Database initialization error:', error);
    res.status(503).json({
      error: 'Layanan database sedang menyiapkan koneksi. Silakan muat ulang beberapa saat lagi.',
    });
  }
});

// Server-side daily AI Sensei rate limit by client IP (no login required)
const AI_DAILY_LIMIT = 25;
const aiDailyUsageMap = new Map<string, { date: string; count: number }>();

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function getClientQuotaKey(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  const rawIp = Array.isArray(fwd)
    ? fwd[0]
    : typeof fwd === 'string'
    ? fwd.split(',')[0].trim()
    : req.ip || 'anonymous';
  return rawIp || 'anonymous';
}

function getAiQuotaForRequest(req: Request) {
  const today = getTodayKey();
  const key = getClientQuotaKey(req);
  const entry = aiDailyUsageMap.get(key);
  if (!entry || entry.date !== today) {
    return { used: 0, limit: AI_DAILY_LIMIT };
  }
  return { used: entry.count, limit: AI_DAILY_LIMIT };
}

function consumeAiQuotaForRequest(req: Request) {
  const today = getTodayKey();
  const key = getClientQuotaKey(req);
  const entry = aiDailyUsageMap.get(key);
  const current = entry && entry.date === today ? entry.count : 0;
  if (current >= AI_DAILY_LIMIT) {
    return { allowed: false, used: current, limit: AI_DAILY_LIMIT };
  }
  const next = current + 1;
  aiDailyUsageMap.set(key, { date: today, count: next });
  return { allowed: true, used: next, limit: AI_DAILY_LIMIT };
}

// ==========================================
// PUBLIC LEARNING CONTENT & STATS ENDPOINTS
// ==========================================
app.get('/api/public/stats', async (_req, res) => {
  try {
    const stats = await getPublicPlatformStats();
    res.json({
      ...stats,
      aiSenseiConfigured: isGeminiConfigured(),
    });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal memuat statistik.' });
  }
});

app.get('/api/curriculum', async (_req, res) => {
  try {
    const data = await getCurriculumOverview();
    res.json({ levels: data });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal memuat kurikulum.' });
  }
});

app.get('/api/lessons/:slug', async (req, res) => {
  const slug = String(req.params.slug || '').trim();
  if (!slug || slug.length > 120) {
    return res.status(400).json({ error: 'Slug bab tidak valid.' });
  }
  try {
    const detail = await getLessonDetail(slug);
    if (!detail) {
      return res.status(404).json({ error: 'Bab pembelajaran tidak ditemukan.' });
    }
    res.json({ lesson: detail });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal memuat bab.' });
  }
});

app.get('/api/vocabularies', async (req, res) => {
  try {
    const levelFilter = typeof req.query.level === 'string' ? req.query.level : undefined;
    const categoryFilter = typeof req.query.category === 'string' ? req.query.category : undefined;

    let rows = await db.select().from(vocabularies).orderBy(asc(vocabularies.id));
    if (levelFilter && levelFilter !== 'ALL') {
      rows = rows.filter((v) => v.levelCode === levelFilter);
    }
    if (categoryFilter && categoryFilter !== 'ALL') {
      rows = rows.filter((v) => v.category === categoryFilter);
    }

    res.json({ vocabularies: rows });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal memuat kosakata.' });
  }
});

app.get('/api/kanji', async (req, res) => {
  try {
    const levelFilter = typeof req.query.level === 'string' ? req.query.level : undefined;
    let rows = await db.select().from(kanji).orderBy(asc(kanji.strokeCount), asc(kanji.id));
    if (levelFilter && levelFilter !== 'ALL') {
      rows = rows.filter((k) => k.levelCode === levelFilter);
    }
    res.json({ kanji: rows });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal memuat modul Kanji.' });
  }
});

app.get('/api/grammar', async (req, res) => {
  try {
    const levelFilter = typeof req.query.level === 'string' ? req.query.level : undefined;
    let rows = await db.select().from(grammarPatterns).orderBy(asc(grammarPatterns.id));
    if (levelFilter && levelFilter !== 'ALL') {
      rows = rows.filter((g) => g.levelCode === levelFilter);
    }
    res.json({ grammar: rows });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal memuat tata bahasa.' });
  }
});

// ==========================================
// QUESTION BANK & SERVER-GRADED QUIZ / JLPT
// ==========================================
app.get('/api/questions', async (req, res) => {
  try {
    const level = typeof req.query.level === 'string' ? req.query.level : 'ALL';
    const category = typeof req.query.category === 'string' ? req.query.category : 'ALL';
    const limit = Math.min(25, Math.max(1, Number(req.query.limit) || 10));

    let rows = await db.select().from(questions);
    if (level !== 'ALL') {
      rows = rows.filter((q) => q.levelCode === level);
    }
    if (category !== 'ALL') {
      rows = rows.filter((q) => q.category === category);
    }

    for (let i = rows.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [rows[i], rows[j]] = [rows[j], rows[i]];
    }
    const selected = rows.slice(0, limit);

    const qIds = selected.map((q) => q.id);
    const options =
      qIds.length > 0
        ? await db
            .select({
              id: questionOptions.id,
              questionId: questionOptions.questionId,
              optionKey: questionOptions.optionKey,
              label: questionOptions.label,
              orderIndex: questionOptions.orderIndex,
            })
            .from(questionOptions)
            .where(inArray(questionOptions.questionId, qIds))
            .orderBy(asc(questionOptions.orderIndex))
        : [];

    const optionsByQ = new Map<number, typeof options>();
    for (const opt of options) {
      const arr = optionsByQ.get(opt.questionId) ?? [];
      arr.push(opt);
      optionsByQ.set(opt.questionId, arr);
    }

    res.json({
      questions: selected.map((q) => ({
        id: q.id,
        levelCode: q.levelCode,
        category: q.category,
        questionType: q.questionType,
        difficulty: q.difficulty,
        prompt: q.prompt,
        japanesePrompt: q.japanesePrompt,
        audioText: q.audioText,
        points: q.points,
        options: optionsByQ.get(q.id) ?? [],
      })),
    });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal memuat bank soal.' });
  }
});

const submitQuizSchema = z.object({
  levelCode: z.string().min(1).max(16),
  category: z.string().min(1).max(40),
  examId: z.number().int().positive().nullable().optional(),
  durationSeconds: z.number().int().min(0).max(7200).default(0),
  answers: z
    .array(
      z.object({
        questionId: z.number().int().positive(),
        selectedAnswer: z.string().max(200),
      })
    )
    .min(1)
    .max(50),
});

app.post('/api/quiz/submit', async (req, res) => {
  const parsed = submitQuizSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Format jawaban kuis tidak valid.' });
  }

  try {
    const qIds = parsed.data.answers.map((a) => a.questionId);
    const dbQuestions = await db
      .select()
      .from(questions)
      .where(inArray(questions.id, qIds));

    const qMap = new Map(dbQuestions.map((q) => [q.id, q]));
    let correctCount = 0;
    const weakCategories = new Set<string>();

    const evaluated = parsed.data.answers
      .map((ans) => {
        const q = qMap.get(ans.questionId);
        if (!q) return null;
        const isCorrect =
          ans.selectedAnswer.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
        if (isCorrect) {
          correctCount += 1;
        } else {
          weakCategories.add(q.category);
        }
        return {
          questionId: q.id,
          prompt: q.prompt,
          japanesePrompt: q.japanesePrompt,
          selectedAnswer: ans.selectedAnswer,
          correctAnswer: q.correctAnswer,
          isCorrect,
          explanationId: q.explanationId,
          category: q.category,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const totalQuestions = evaluated.length;
    const scorePercent =
      totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
    const xpEarned = Math.max(10, correctCount * 10 + (scorePercent >= 80 ? 25 : 0));

    res.json({
      totalQuestions,
      scorePercent,
      correctCount,
      wrongCount: totalQuestions - correctCount,
      xpEarned,
      weakCategories: Array.from(weakCategories),
      review: evaluated,
    });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menilai kuis.' });
  }
});

// ==========================================
// LISTENING, READING & JLPT EXAMS
// ==========================================
app.get('/api/listening', async (_req, res) => {
  try {
    const items = await db
      .select()
      .from(listeningMaterials)
      .orderBy(asc(listeningMaterials.id));
    res.json({ materials: items });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal memuat materi listening.' });
  }
});

app.get('/api/reading', async (_req, res) => {
  try {
    const items = await db.select().from(readingMaterials).orderBy(asc(readingMaterials.id));
    res.json({ materials: items });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal memuat materi reading.' });
  }
});

app.get('/api/jlpt/exams', async (_req, res) => {
  try {
    const exams = await db
      .select()
      .from(jlptExams)
      .where(eq(jlptExams.isPublished, true))
      .orderBy(asc(jlptExams.id));
    res.json({ exams });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal memuat simulasi JLPT.' });
  }
});

// ==========================================
// AI JAPANESE SENSEI (NO LOGIN, IP DAILY QUOTA)
// ==========================================
app.get('/api/ai-sensei/status', (req, res) => {
  const quota = getAiQuotaForRequest(req);
  res.json({
    configured: isGeminiConfigured(),
    ...quota,
  });
});

const senseiSchema = z.object({
  message: z.string().trim().min(2).max(1200),
  mode: z.enum(['grammar', 'vocabulary', 'compare', 'translate', 'conversation', 'quiz']),
  levelCode: z.enum(['L0', 'N5', 'N4', 'N3', 'N2', 'N1']).default('N5'),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'model']),
        text: z.string().max(2000),
      })
    )
    .max(8)
    .optional(),
});

app.post('/api/ai-sensei/chat', async (req, res) => {
  if (!isGeminiConfigured()) {
    return res.status(503).json({
      configured: false,
      error: 'AI Japanese Sensei belum aktif karena kunci layanan AI belum terkonfigurasi di server.',
    });
  }

  const parsed = senseiSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Pesan untuk AI Sensei terlalu pendek atau tidak valid.' });
  }

  const quota = consumeAiQuotaForRequest(req);
  if (!quota.allowed) {
    return res.status(429).json({
      error: `Batas harian AI Sensei tercapai (${quota.used}/${quota.limit} pertanyaan hari ini). Silakan kembali besok.`,
      quota,
    });
  }

  try {
    const reply = await askJapaneseSensei(parsed.data);
    res.json({
      reply,
      quota,
    });
  } catch (err: unknown) {
    console.error('AI Sensei error:', err);
    res.status(502).json({
      error: 'AI Japanese Sensei sedang mengalami gangguan sementara. Silakan coba beberapa saat lagi.',
    });
  }
});

// ==========================================
// VITE MIDDLEWARE (DEV) / STATIC DIST (PROD)
// ==========================================
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
} else {
  const publicDir = path.resolve(process.cwd(), 'public');

  if (!process.env.VERCEL) {
    app.use(express.static(publicDir));
  }

  app.get('*', (_req, res) => {
    res.sendFile(path.join(publicDir, 'index.html'));
  });
}

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NIHONGO MASTER server listening on http://0.0.0.0:${PORT}`);
  });
}

export default app;

if (!process.env.VERCEL) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}

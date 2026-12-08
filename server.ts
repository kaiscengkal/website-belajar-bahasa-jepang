import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { and, asc, desc, eq, inArray } from 'drizzle-orm';
import { z } from 'zod';
import { ensureDatabaseSeeded } from './src/db/seed.ts';
import {
  awardUserActivity,
  checkAndIncrementAiSenseiUsage,
  db,
  getAdminStats,
  getAiSenseiQuota,
  getCurriculumOverview,
  getLessonDetail,
  getPublicPlatformStats,
  getUserDashboardData,
  grammarPatterns,
  jlptExams,
  kanji,
  learningLevels,
  lessons,
  lessonSections,
  listeningMaterials,
  profiles,
  questionOptions,
  questions,
  quizAnswers,
  quizAttempts,
  readingMaterials,
  userFavorites,
  userKanjiProgress,
  userLessonProgress,
  userVocabularyProgress,
  vocabularies,
} from './src/db/queries.ts';
import { flashcards } from './src/db/schema.ts';
import {
  AuthRequest,
  optionalAuth,
  requireAdmin,
  requireAuth,
} from './src/middleware/auth.ts';
import { askJapaneseSensei, isGeminiConfigured } from './src/lib/gemini-server.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '1mb' }));

// Security headers suitable for iframe runtime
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

// ==========================================
// PUBLIC & OVERVIEW ENDPOINTS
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

// ==========================================
// USER PROFILE & DASHBOARD
// ==========================================
app.get('/api/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    const profile = req.profile!;
    const quota = await getAiSenseiQuota(profile.id);
    res.json({
      profile,
      roles: req.roles ?? ['student'],
      aiSensei: {
        configured: isGeminiConfigured(),
        ...quota,
      },
    });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal memuat profil.' });
  }
});

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(80).optional(),
  currentLevelCode: z.enum(['L0', 'N5', 'N4', 'N3', 'N2', 'N1']).optional(),
  dailyGoalMinutes: z.number().int().min(5).max(180).optional(),
});

app.patch('/api/me', requireAuth, async (req: AuthRequest, res) => {
  const parsed = updateProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Input profil tidak valid.' });
  }
  try {
    const [updated] = await db
      .update(profiles)
      .set({
        ...parsed.data,
        updatedAt: new Date(),
      })
      .where(eq(profiles.id, req.profile!.id))
      .returning();
    res.json({ profile: updated });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal memperbarui profil.' });
  }
});

app.get('/api/dashboard', requireAuth, async (req: AuthRequest, res) => {
  try {
    const data = await getUserDashboardData(req.profile!.id);
    res.json(data);
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal memuat dashboard.' });
  }
});

// ==========================================
// CURRICULUM & LESSONS
// ==========================================
app.get('/api/curriculum', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const data = await getCurriculumOverview(req.profile?.id);
    res.json({ levels: data });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal memuat kurikulum.' });
  }
});

app.get('/api/lessons/:slug', optionalAuth, async (req: AuthRequest, res) => {
  const slug = String(req.params.slug || '').trim();
  if (!slug || slug.length > 120) {
    return res.status(400).json({ error: 'Slug bab tidak valid.' });
  }
  try {
    const detail = await getLessonDetail(slug, req.profile?.id);
    if (!detail) {
      return res.status(404).json({ error: 'Bab pembelajaran tidak ditemukan.' });
    }
    res.json({ lesson: detail });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal memuat bab.' });
  }
});

app.post('/api/lessons/:id/complete', requireAuth, async (req: AuthRequest, res) => {
  const lessonId = Number(req.params.id);
  if (!Number.isInteger(lessonId) || lessonId <= 0) {
    return res.status(400).json({ error: 'ID bab tidak valid.' });
  }
  try {
    const [lesson] = await db.select().from(lessons).where(eq(lessons.id, lessonId));
    if (!lesson) {
      return res.status(404).json({ error: 'Bab tidak ditemukan.' });
    }

    const [existing] = await db
      .select()
      .from(userLessonProgress)
      .where(
        and(
          eq(userLessonProgress.userId, req.profile!.id),
          eq(userLessonProgress.lessonId, lessonId)
        )
      );

    const alreadyCompleted = existing?.status === 'completed';

    await db
      .insert(userLessonProgress)
      .values({
        userId: req.profile!.id,
        lessonId,
        status: 'completed',
        completedAt: new Date(),
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [userLessonProgress.userId, userLessonProgress.lessonId],
        set: {
          status: 'completed',
          completedAt: new Date(),
          updatedAt: new Date(),
        },
      });

    let reward = null;
    if (!alreadyCompleted) {
      reward = await awardUserActivity(req.profile!.id, {
        xp: lesson.xpReward,
        lessonsCompleted: 1,
        minutesStudied: 15,
      });
    }

    res.json({
      completed: true,
      alreadyCompleted,
      xpAwarded: alreadyCompleted ? 0 : lesson.xpReward,
      reward,
    });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menyimpan progres bab.' });
  }
});

// ==========================================
// VOCABULARY & SM-2 SPACED REPETITION FLASHCARDS
// ==========================================
app.get('/api/vocabularies', optionalAuth, async (req: AuthRequest, res) => {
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

    let progMap = new Map<number, typeof userVocabularyProgress.$inferSelect>();
    let favSet = new Set<number>();

    if (req.profile) {
      const [progs, favs] = await Promise.all([
        db
          .select()
          .from(userVocabularyProgress)
          .where(eq(userVocabularyProgress.userId, req.profile.id)),
        db
          .select()
          .from(userFavorites)
          .where(
            and(
              eq(userFavorites.userId, req.profile.id),
              eq(userFavorites.itemType, 'vocabulary')
            )
          ),
      ]);
      progMap = new Map(progs.map((p) => [p.vocabularyId, p]));
      favSet = new Set(favs.map((f) => f.itemId));
    }

    const enriched = rows.map((v) => {
      const p = progMap.get(v.id);
      return {
        ...v,
        progress: p
          ? {
              status: p.status,
              easeFactor: p.easeFactor,
              intervalDays: p.intervalDays,
              repetitions: p.repetitions,
              nextReviewAt: p.nextReviewAt,
              lastReviewedAt: p.lastReviewedAt,
            }
          : {
              status: 'new',
              easeFactor: 2.5,
              intervalDays: 0,
              repetitions: 0,
              nextReviewAt: null,
              lastReviewedAt: null,
            },
        isFavorite: favSet.has(v.id),
      };
    });

    res.json({ vocabularies: enriched });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal memuat kosakata.' });
  }
});

const sm2Schema = z.object({
  quality: z.number().int().min(0).max(5), // 0=ulangi, 3=sulit, 4=baik, 5=sangat hafal
});

app.post('/api/vocabularies/:id/review', requireAuth, async (req: AuthRequest, res) => {
  const vocabId = Number(req.params.id);
  const parsed = sm2Schema.safeParse(req.body);
  if (!Number.isInteger(vocabId) || vocabId <= 0 || !parsed.success) {
    return res.status(400).json({ error: 'Data ulasan SM-2 tidak valid.' });
  }

  try {
    const [vocab] = await db.select().from(vocabularies).where(eq(vocabularies.id, vocabId));
    if (!vocab) {
      return res.status(404).json({ error: 'Kosakata tidak ditemukan.' });
    }

    const [existing] = await db
      .select()
      .from(userVocabularyProgress)
      .where(
        and(
          eq(userVocabularyProgress.userId, req.profile!.id),
          eq(userVocabularyProgress.vocabularyId, vocabId)
        )
      );

    // Classic SM-2 Spaced Repetition Algorithm
    const q = parsed.data.quality;
    let easeFactor = existing?.easeFactor ?? 2.5;
    let repetitions = existing?.repetitions ?? 0;
    let intervalDays = existing?.intervalDays ?? 1;

    if (q < 3) {
      repetitions = 0;
      intervalDays = 1;
    } else {
      if (repetitions === 0) {
        intervalDays = 1;
      } else if (repetitions === 1) {
        intervalDays = 6;
      } else {
        intervalDays = Math.round(intervalDays * easeFactor);
      }
      repetitions += 1;
    }

    easeFactor = Math.max(
      1.3,
      Number((easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))).toFixed(2))
    );

    const status =
      q >= 4 && repetitions >= 2 ? 'mastered' : q === 5 ? 'mastered' : 'learning';

    const nextReviewAt = new Date();
    nextReviewAt.setDate(nextReviewAt.getDate() + intervalDays);

    const [saved] = await db
      .insert(userVocabularyProgress)
      .values({
        userId: req.profile!.id,
        vocabularyId: vocabId,
        status,
        easeFactor,
        intervalDays,
        repetitions,
        nextReviewAt,
        lastReviewedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [userVocabularyProgress.userId, userVocabularyProgress.vocabularyId],
        set: {
          status,
          easeFactor,
          intervalDays,
          repetitions,
          nextReviewAt,
          lastReviewedAt: new Date(),
        },
      })
      .returning();

    const reward = await awardUserActivity(req.profile!.id, {
      xp: q >= 3 ? 8 : 3,
      cardsReviewed: 1,
      minutesStudied: 1,
    });

    res.json({ progress: saved, reward });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menyimpan review flashcard.' });
  }
});

// ==========================================
// KANJI MODULE
// ==========================================
app.get('/api/kanji', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const levelFilter = typeof req.query.level === 'string' ? req.query.level : undefined;
    let rows = await db.select().from(kanji).orderBy(asc(kanji.strokeCount), asc(kanji.id));
    if (levelFilter && levelFilter !== 'ALL') {
      rows = rows.filter((k) => k.levelCode === levelFilter);
    }

    let progMap = new Map<number, typeof userKanjiProgress.$inferSelect>();
    let favSet = new Set<number>();

    if (req.profile) {
      const [progs, favs] = await Promise.all([
        db
          .select()
          .from(userKanjiProgress)
          .where(eq(userKanjiProgress.userId, req.profile.id)),
        db
          .select()
          .from(userFavorites)
          .where(
            and(eq(userFavorites.userId, req.profile.id), eq(userFavorites.itemType, 'kanji'))
          ),
      ]);
      progMap = new Map(progs.map((p) => [p.kanjiId, p]));
      favSet = new Set(favs.map((f) => f.itemId));
    }

    res.json({
      kanji: rows.map((k) => {
        const p = progMap.get(k.id);
        return {
          ...k,
          status: p?.status ?? 'new',
          practiceCount: p?.practiceCount ?? 0,
          isFavorite: favSet.has(k.id),
        };
      }),
    });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal memuat modul Kanji.' });
  }
});

const kanjiProgressSchema = z.object({
  status: z.enum(['learning', 'mastered']),
});

app.post('/api/kanji/:id/progress', requireAuth, async (req: AuthRequest, res) => {
  const kanjiId = Number(req.params.id);
  const parsed = kanjiProgressSchema.safeParse(req.body);
  if (!Number.isInteger(kanjiId) || kanjiId <= 0 || !parsed.success) {
    return res.status(400).json({ error: 'Data progres Kanji tidak valid.' });
  }
  try {
    const [existing] = await db
      .select()
      .from(userKanjiProgress)
      .where(
        and(
          eq(userKanjiProgress.userId, req.profile!.id),
          eq(userKanjiProgress.kanjiId, kanjiId)
        )
      );

    const [saved] = await db
      .insert(userKanjiProgress)
      .values({
        userId: req.profile!.id,
        kanjiId,
        status: parsed.data.status,
        practiceCount: (existing?.practiceCount ?? 0) + 1,
        lastReviewedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [userKanjiProgress.userId, userKanjiProgress.kanjiId],
        set: {
          status: parsed.data.status,
          practiceCount: (existing?.practiceCount ?? 0) + 1,
          lastReviewedAt: new Date(),
        },
      })
      .returning();

    const reward = await awardUserActivity(req.profile!.id, {
      xp: parsed.data.status === 'mastered' ? 12 : 5,
      minutesStudied: 2,
    });

    res.json({ progress: saved, reward });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menyimpan progres Kanji.' });
  }
});

// ==========================================
// GRAMMAR (BUNPOU) & FAVORITES
// ==========================================
app.get('/api/grammar', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const levelFilter = typeof req.query.level === 'string' ? req.query.level : undefined;
    let rows = await db.select().from(grammarPatterns).orderBy(asc(grammarPatterns.id));
    if (levelFilter && levelFilter !== 'ALL') {
      rows = rows.filter((g) => g.levelCode === levelFilter);
    }

    let favSet = new Set<number>();
    if (req.profile) {
      const favs = await db
        .select()
        .from(userFavorites)
        .where(
          and(eq(userFavorites.userId, req.profile.id), eq(userFavorites.itemType, 'grammar'))
        );
      favSet = new Set(favs.map((f) => f.itemId));
    }

    res.json({
      grammar: rows.map((g) => ({
        ...g,
        isFavorite: favSet.has(g.id),
      })),
    });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal memuat tata bahasa.' });
  }
});

const toggleFavSchema = z.object({
  itemType: z.enum(['vocabulary', 'kanji', 'grammar', 'lesson']),
  itemId: z.number().int().positive(),
});

app.post('/api/favorites/toggle', requireAuth, async (req: AuthRequest, res) => {
  const parsed = toggleFavSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Input favorit tidak valid.' });
  }
  try {
    const [existing] = await db
      .select()
      .from(userFavorites)
      .where(
        and(
          eq(userFavorites.userId, req.profile!.id),
          eq(userFavorites.itemType, parsed.data.itemType),
          eq(userFavorites.itemId, parsed.data.itemId)
        )
      );

    if (existing) {
      await db.delete(userFavorites).where(eq(userFavorites.id, existing.id));
      return res.json({ isFavorite: false });
    }

    await db.insert(userFavorites).values({
      userId: req.profile!.id,
      itemType: parsed.data.itemType,
      itemId: parsed.data.itemId,
    });
    res.json({ isFavorite: true });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal mengubah favorit.' });
  }
});

// ==========================================
// PRACTICE QUESTION BANK, QUIZ GRADING & JLPT
// ==========================================
app.get('/api/questions', optionalAuth, async (req: AuthRequest, res) => {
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

    // Fisher-Yates shuffle so questions do not repeat in a session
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

app.post('/api/quiz/submit', requireAuth, async (req: AuthRequest, res) => {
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

    const [attempt] = await db
      .insert(quizAttempts)
      .values({
        userId: req.profile!.id,
        examId: parsed.data.examId ?? null,
        levelCode: parsed.data.levelCode,
        category: parsed.data.category,
        totalQuestions,
        correctCount,
        scorePercent,
        xpEarned,
        durationSeconds: parsed.data.durationSeconds,
      })
      .returning();

    if (evaluated.length > 0) {
      await db.insert(quizAnswers).values(
        evaluated.map((e) => ({
          attemptId: attempt.id,
          questionId: e.questionId,
          selectedAnswer: e.selectedAnswer,
          isCorrect: e.isCorrect,
        }))
      );
    }

    const reward = await awardUserActivity(req.profile!.id, {
      xp: xpEarned,
      quizzesCompleted: 1,
      minutesStudied: Math.max(2, Math.round(parsed.data.durationSeconds / 60)),
      quizScorePercent: scorePercent,
    });

    res.json({
      attempt,
      scorePercent,
      correctCount,
      wrongCount: totalQuestions - correctCount,
      xpEarned,
      weakCategories: Array.from(weakCategories),
      review: evaluated,
      reward,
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

app.get('/api/jlpt/exams', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const exams = await db
      .select()
      .from(jlptExams)
      .where(eq(jlptExams.isPublished, true))
      .orderBy(asc(jlptExams.id));

    let history: Array<typeof quizAttempts.$inferSelect> = [];
    if (req.profile) {
      history = await db
        .select()
        .from(quizAttempts)
        .where(eq(quizAttempts.userId, req.profile.id))
        .orderBy(desc(quizAttempts.createdAt))
        .limit(15);
    }

    res.json({
      exams,
      history: history.filter((h) => h.examId !== null),
    });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal memuat simulasi JLPT.' });
  }
});

// ==========================================
// AI JAPANESE SENSEI (SERVER-SIDE GEMINI API)
// ==========================================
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

app.post('/api/ai-sensei/chat', requireAuth, async (req: AuthRequest, res) => {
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

  try {
    const quota = await checkAndIncrementAiSenseiUsage(req.profile!.id, 20);
    if (!quota.allowed) {
      return res.status(429).json({
        error: `Batas harian AI Sensei tercapai (${quota.used}/${quota.limit} pertanyaan hari ini). Silakan kembali besok.`,
        quota,
      });
    }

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
// ADMIN DASHBOARD ROUTES (RBAC PROTECTED)
// ==========================================
app.get('/api/admin/overview', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const stats = await getAdminStats();
    res.json(stats);
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal memuat panel admin.' });
  }
});

const adminCreateLessonSchema = z.object({
  levelCode: z.enum(['L0', 'N5', 'N4', 'N3', 'N2', 'N1']),
  chapterNumber: z.number().int().min(1).max(99),
  title: z.string().trim().min(4).max(160),
  japaneseTitle: z.string().trim().min(1).max(120),
  summary: z.string().trim().min(10).max(500),
  objectives: z.array(z.string().trim().min(3)).min(1),
  sectionTitle: z.string().trim().min(3).max(160),
  sectionContent: z.string().trim().min(15).max(3000),
  formula: z.string().trim().max(300).optional(),
  notes: z.string().trim().max(1000).optional(),
  xpReward: z.number().int().min(10).max(300).default(60),
});

app.post('/api/admin/lessons', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const parsed = adminCreateLessonSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Validasi materi bab gagal. Pastikan seluruh kolom wajib terisi lengkap.' });
  }
  try {
    const [level] = await db
      .select()
      .from(learningLevels)
      .where(eq(learningLevels.code, parsed.data.levelCode));
    if (!level) {
      return res.status(404).json({ error: 'Level tidak ditemukan.' });
    }

    const slug = `${parsed.data.levelCode.toLowerCase()}-bab-${parsed.data.chapterNumber}-${Date.now().toString().slice(-4)}`;

    const [created] = await db
      .insert(lessons)
      .values({
        levelId: level.id,
        slug,
        chapterNumber: parsed.data.chapterNumber,
        title: parsed.data.title,
        japaneseTitle: parsed.data.japaneseTitle,
        summary: parsed.data.summary,
        objectives: parsed.data.objectives,
        notes: parsed.data.notes ?? '',
        commonMistakes: [],
        isPublished: true,
        xpReward: parsed.data.xpReward,
        orderIndex: parsed.data.chapterNumber,
      })
      .returning();

    await db.insert(lessonSections).values({
      lessonId: created.id,
      sectionType: 'theory',
      title: parsed.data.sectionTitle,
      content: parsed.data.sectionContent,
      formula: parsed.data.formula || null,
      examples: [],
      orderIndex: 1,
    });

    res.status(201).json({ lesson: created });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menambah bab baru.' });
  }
});

app.delete('/api/admin/lessons/:id', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const lessonId = Number(req.params.id);
  if (!Number.isInteger(lessonId) || lessonId <= 0) {
    return res.status(400).json({ error: 'ID bab tidak valid.' });
  }
  try {
    await db.delete(lessons).where(eq(lessons.id, lessonId));
    res.json({ deleted: true });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menghapus bab.' });
  }
});

const adminCreateVocabSchema = z.object({
  levelCode: z.enum(['L0', 'N5', 'N4', 'N3', 'N2', 'N1']),
  japanese: z.string().trim().min(1).max(80),
  kanji: z.string().trim().max(80).nullable().optional(),
  hiragana: z.string().trim().min(1).max(80),
  romaji: z.string().trim().min(1).max(80),
  meaningId: z.string().trim().min(1).max(160),
  category: z.string().trim().min(2).max(60),
  exampleJp: z.string().trim().min(2).max(250),
  exampleRomaji: z.string().trim().min(2).max(250),
  exampleId: z.string().trim().min(2).max(250),
});

app.post('/api/admin/vocabularies', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const parsed = adminCreateVocabSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Data kosakata tidak valid.' });
  }
  try {
    const [created] = await db
      .insert(vocabularies)
      .values({
        ...parsed.data,
        kanji: parsed.data.kanji || null,
        katakana: null,
        partOfSpeech: 'Kata Benda',
        audioText: parsed.data.hiragana,
      })
      .returning();

    await db.insert(flashcards).values({
      vocabularyId: created.id,
      kanjiId: null,
      deckName: `${created.levelCode} · ${created.category}`,
      levelCode: created.levelCode,
      frontText: created.japanese,
      frontSubtext: `${created.hiragana} (${created.romaji})`,
      backMeaning: created.meaningId,
      backExample: `${created.exampleJp} — ${created.exampleId}`,
    });

    res.status(201).json({ vocabulary: created });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menambahkan kosakata.' });
  }
});

const adminCreateQuestionSchema = z.object({
  levelCode: z.enum(['L0', 'N5', 'N4', 'N3', 'N2', 'N1']),
  category: z.enum(['vocabulary', 'grammar', 'kanji', 'particle', 'kana', 'reading', 'listening']),
  prompt: z.string().trim().min(5).max(300),
  japanesePrompt: z.string().trim().max(300).optional(),
  options: z.array(z.string().trim().min(1).max(160)).length(4),
  correctIndex: z.number().int().min(0).max(3),
  explanationId: z.string().trim().min(5).max(500),
});

app.post('/api/admin/questions', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const parsed = adminCreateQuestionSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Data soal tidak lengkap. Wajib mengisi 4 pilihan jawaban.' });
  }
  try {
    const correctAnswer = parsed.data.options[parsed.data.correctIndex];
    const [created] = await db
      .insert(questions)
      .values({
        levelCode: parsed.data.levelCode,
        category: parsed.data.category,
        questionType: 'multiple_choice',
        difficulty: parsed.data.levelCode === 'L0' || parsed.data.levelCode === 'N5' ? 'dasar' : 'menengah',
        prompt: parsed.data.prompt,
        japanesePrompt: parsed.data.japanesePrompt || null,
        correctAnswer,
        explanationId: parsed.data.explanationId,
        points: 10,
      })
      .returning();

    const keys = ['A', 'B', 'C', 'D'];
    await db.insert(questionOptions).values(
      parsed.data.options.map((label, idx) => ({
        questionId: created.id,
        optionKey: keys[idx],
        label,
        isCorrect: idx === parsed.data.correctIndex,
        orderIndex: idx,
      }))
    );

    res.status(201).json({ question: created });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menambahkan soal.' });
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
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NIHONGO MASTER server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

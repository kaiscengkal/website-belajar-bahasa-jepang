import { and, asc, desc, eq, inArray, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  achievements,
  aiSenseiUsage,
  dailyActivity,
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
  userAchievements,
  userFavorites,
  userKanjiProgress,
  userLessonProgress,
  userRoles,
  userVocabularyProgress,
  vocabularies,
} from './schema.ts';

function getTodayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function getYesterdayStr(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

/**
 * Server-authoritative XP, streak, daily activity, and achievement evaluation.
 * Frontend cannot manipulate XP directly.
 */
export async function awardUserActivity(
  userId: number,
  delta: {
    xp?: number;
    lessonsCompleted?: number;
    cardsReviewed?: number;
    quizzesCompleted?: number;
    minutesStudied?: number;
    quizScorePercent?: number;
  }
) {
  try {
    const today = getTodayStr();
    const yesterday = getYesterdayStr();
    const xpGain = Math.max(0, Math.min(delta.xp ?? 0, 500));

    const [profile] = await db.select().from(profiles).where(eq(profiles.id, userId));
    if (!profile) return null;

    let newStreak = profile.streakDays;
    if (profile.lastActivityDate === today) {
      newStreak = Math.max(1, profile.streakDays);
    } else if (profile.lastActivityDate === yesterday) {
      newStreak = profile.streakDays + 1;
    } else {
      newStreak = 1;
    }

    const newXp = profile.xp + xpGain;
    const newUserLevel = Math.floor(newXp / 200) + 1;

    await db
      .update(profiles)
      .set({
        xp: newXp,
        userLevel: newUserLevel,
        streakDays: newStreak,
        lastActivityDate: today,
        updatedAt: new Date(),
      })
      .where(eq(profiles.id, userId));

    // Upsert daily_activity
    const [existingDay] = await db
      .select()
      .from(dailyActivity)
      .where(and(eq(dailyActivity.userId, userId), eq(dailyActivity.activityDate, today)));

    if (existingDay) {
      await db
        .update(dailyActivity)
        .set({
          xpEarned: existingDay.xpEarned + xpGain,
          lessonsCompleted: existingDay.lessonsCompleted + (delta.lessonsCompleted ?? 0),
          cardsReviewed: existingDay.cardsReviewed + (delta.cardsReviewed ?? 0),
          quizzesCompleted: existingDay.quizzesCompleted + (delta.quizzesCompleted ?? 0),
          minutesStudied: existingDay.minutesStudied + (delta.minutesStudied ?? 0),
        })
        .where(eq(dailyActivity.id, existingDay.id));
    } else {
      await db.insert(dailyActivity).values({
        userId,
        activityDate: today,
        xpEarned: xpGain,
        lessonsCompleted: delta.lessonsCompleted ?? 0,
        cardsReviewed: delta.cardsReviewed ?? 0,
        quizzesCompleted: delta.quizzesCompleted ?? 0,
        minutesStudied: delta.minutesStudied ?? 5,
      });
    }

    // Check & unlock achievements
    const allAchievements = await db.select().from(achievements);
    const unlockedRows = await db
      .select({ achievementId: userAchievements.achievementId })
      .from(userAchievements)
      .where(eq(userAchievements.userId, userId));
    const unlockedSet = new Set(unlockedRows.map((r) => r.achievementId));

    const completedLessonsCount = (
      await db
        .select({ id: userLessonProgress.id })
        .from(userLessonProgress)
        .where(
          and(
            eq(userLessonProgress.userId, userId),
            eq(userLessonProgress.status, 'completed')
          )
        )
    ).length;

    const masteredVocabCount = (
      await db
        .select({ id: userVocabularyProgress.id })
        .from(userVocabularyProgress)
        .where(
          and(
            eq(userVocabularyProgress.userId, userId),
            eq(userVocabularyProgress.status, 'mastered')
          )
        )
    ).length;

    const masteredKanjiCount = (
      await db
        .select({ id: userKanjiProgress.id })
        .from(userKanjiProgress)
        .where(eq(userKanjiProgress.userId, userId))
    ).length;

    const newlyUnlocked: string[] = [];

    for (const ach of allAchievements) {
      if (unlockedSet.has(ach.id)) continue;
      let met = false;
      if (ach.conditionType === 'lessons_completed' && completedLessonsCount >= ach.conditionTarget) {
        met = true;
      } else if (ach.conditionType === 'vocab_mastered' && masteredVocabCount >= ach.conditionTarget) {
        met = true;
      } else if (ach.conditionType === 'kanji_mastered' && masteredKanjiCount >= ach.conditionTarget) {
        met = true;
      } else if (
        ach.conditionType === 'quiz_high_score' &&
        (delta.quizScorePercent ?? 0) >= ach.conditionTarget
      ) {
        met = true;
      } else if (ach.conditionType === 'streak_days' && newStreak >= ach.conditionTarget) {
        met = true;
      }

      if (met) {
        await db
          .insert(userAchievements)
          .values({ userId, achievementId: ach.id })
          .onConflictDoNothing();
        newlyUnlocked.push(ach.title);
      }
    }

    return { xp: newXp, userLevel: newUserLevel, streakDays: newStreak, newlyUnlocked };
  } catch (error) {
    console.error('awardUserActivity failed:', error);
    throw new Error('Gagal memperbarui progres belajar.', { cause: error });
  }
}

export async function getPublicPlatformStats() {
  try {
    const [levelsRes, lessonsRes, vocabRes, kanjiRes, grammarRes, questionRes] =
      await Promise.all([
        db.select({ c: sql<number>`count(*)::int` }).from(learningLevels),
        db
          .select({ c: sql<number>`count(*)::int` })
          .from(lessons)
          .where(eq(lessons.isPublished, true)),
        db.select({ c: sql<number>`count(*)::int` }).from(vocabularies),
        db.select({ c: sql<number>`count(*)::int` }).from(kanji),
        db.select({ c: sql<number>`count(*)::int` }).from(grammarPatterns),
        db.select({ c: sql<number>`count(*)::int` }).from(questions),
      ]);

    return {
      levels: levelsRes[0]?.c ?? 0,
      lessons: lessonsRes[0]?.c ?? 0,
      vocabularies: vocabRes[0]?.c ?? 0,
      kanji: kanjiRes[0]?.c ?? 0,
      grammarPatterns: grammarRes[0]?.c ?? 0,
      questions: questionRes[0]?.c ?? 0,
    };
  } catch (error) {
    console.error('getPublicPlatformStats failed:', error);
    throw new Error('Gagal memuat statistik platform.', { cause: error });
  }
}

export async function getCurriculumOverview(userId?: number) {
  try {
    const levelsData = await db
      .select()
      .from(learningLevels)
      .orderBy(asc(learningLevels.orderIndex));

    const lessonsData = await db
      .select()
      .from(lessons)
      .where(eq(lessons.isPublished, true))
      .orderBy(asc(lessons.orderIndex));

    let progressMap = new Map<number, typeof userLessonProgress.$inferSelect>();
    if (userId) {
      const progressRows = await db
        .select()
        .from(userLessonProgress)
        .where(eq(userLessonProgress.userId, userId));
      progressMap = new Map(progressRows.map((p) => [p.lessonId, p]));
    }

    return levelsData.map((level) => {
      const levelLessons = lessonsData
        .filter((l) => l.levelId === level.id)
        .map((l) => {
          const prog = progressMap.get(l.id);
          return {
            ...l,
            status: prog?.status ?? 'not_started',
            quizScore: prog?.quizScore ?? null,
            completedAt: prog?.completedAt ?? null,
          };
        });

      const completedCount = levelLessons.filter((l) => l.status === 'completed').length;
      return {
        ...level,
        lessonCount: levelLessons.length,
        completedCount,
        lessons: levelLessons,
      };
    });
  } catch (error) {
    console.error('getCurriculumOverview failed:', error);
    throw new Error('Gagal memuat kurikulum.', { cause: error });
  }
}

export async function getLessonDetail(slug: string, userId?: number) {
  try {
    const [lesson] = await db.select().from(lessons).where(eq(lessons.slug, slug));
    if (!lesson) return null;

    const [level] = await db
      .select()
      .from(learningLevels)
      .where(eq(learningLevels.id, lesson.levelId));

    const sections = await db
      .select()
      .from(lessonSections)
      .where(eq(lessonSections.lessonId, lesson.id))
      .orderBy(asc(lessonSections.orderIndex));

    const lessonVocabs = await db
      .select()
      .from(vocabularies)
      .where(eq(vocabularies.lessonId, lesson.id));

    const lessonGrammar = await db
      .select()
      .from(grammarPatterns)
      .where(eq(grammarPatterns.lessonId, lesson.id));

    const lessonQuestions = await db
      .select()
      .from(questions)
      .where(eq(questions.lessonId, lesson.id));

    const qIds = lessonQuestions.map((q) => q.id);
    const options =
      qIds.length > 0
        ? await db
            .select()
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

    let progress = null;
    if (userId) {
      const [row] = await db
        .select()
        .from(userLessonProgress)
        .where(
          and(
            eq(userLessonProgress.userId, userId),
            eq(userLessonProgress.lessonId, lesson.id)
          )
        );
      progress = row ?? null;
    }

    return {
      ...lesson,
      level,
      sections,
      vocabularies: lessonVocabs,
      grammarPatterns: lessonGrammar,
      questions: lessonQuestions.map((q) => ({
        ...q,
        options: optionsByQ.get(q.id) ?? [],
      })),
      progress,
    };
  } catch (error) {
    console.error('getLessonDetail failed:', error);
    throw new Error('Gagal memuat detail bab.', { cause: error });
  }
}

export async function getUserDashboardData(userId: number) {
  try {
    const [profile] = await db.select().from(profiles).where(eq(profiles.id, userId));
    if (!profile) return null;

    const [
      curriculum,
      vocabProg,
      kanjiProg,
      attempts,
      activities,
      unlockedAchs,
      allAchs,
      totalVocabs,
      totalKanji,
    ] = await Promise.all([
      getCurriculumOverview(userId),
      db
        .select()
        .from(userVocabularyProgress)
        .where(eq(userVocabularyProgress.userId, userId)),
      db.select().from(userKanjiProgress).where(eq(userKanjiProgress.userId, userId)),
      db
        .select()
        .from(quizAttempts)
        .where(eq(quizAttempts.userId, userId))
        .orderBy(desc(quizAttempts.createdAt))
        .limit(10),
      db
        .select()
        .from(dailyActivity)
        .where(eq(dailyActivity.userId, userId))
        .orderBy(desc(dailyActivity.activityDate))
        .limit(28),
      db
        .select({
          achievementId: userAchievements.achievementId,
          unlockedAt: userAchievements.unlockedAt,
        })
        .from(userAchievements)
        .where(eq(userAchievements.userId, userId)),
      db.select().from(achievements),
      db.select({ c: sql<number>`count(*)::int` }).from(vocabularies),
      db.select({ c: sql<number>`count(*)::int` }).from(kanji),
    ]);

    const allLessons = curriculum.flatMap((lvl) =>
      lvl.lessons.map((l) => ({ ...l, levelCode: lvl.code, levelTitle: lvl.title }))
    );
    const completedLessons = allLessons.filter((l) => l.status === 'completed');
    const nextRecommended =
      allLessons.find((l) => l.status !== 'completed') ?? allLessons[0] ?? null;

    const lastCompleted = completedLessons
      .slice()
      .sort(
        (a, b) =>
          new Date(b.completedAt ?? 0).getTime() - new Date(a.completedAt ?? 0).getTime()
      )[0] ?? null;

    const avgQuizScore =
      attempts.length > 0
        ? Math.round(attempts.reduce((sum, a) => sum + a.scorePercent, 0) / attempts.length)
        : 0;

    const today = getTodayStr();
    const todayActivity = activities.find((a) => a.activityDate === today) ?? {
      activityDate: today,
      xpEarned: 0,
      lessonsCompleted: 0,
      cardsReviewed: 0,
      quizzesCompleted: 0,
      minutesStudied: 0,
    };

    const unlockedMap = new Map(unlockedAchs.map((u) => [u.achievementId, u.unlockedAt]));

    return {
      profile,
      summary: {
        overallPercent:
          allLessons.length > 0
            ? Math.round((completedLessons.length / allLessons.length) * 100)
            : 0,
        completedLessonsCount: completedLessons.length,
        totalLessonsCount: allLessons.length,
        masteredVocabCount: vocabProg.filter((v) => v.status === 'mastered').length,
        learningVocabCount: vocabProg.length,
        totalVocabCount: totalVocabs[0]?.c ?? 0,
        studiedKanjiCount: kanjiProg.length,
        masteredKanjiCount: kanjiProg.filter((k) => k.status === 'mastered').length,
        totalKanjiCount: totalKanji[0]?.c ?? 0,
        quizCount: attempts.length,
        avgQuizScore,
      },
      todayActivity,
      lastLesson: lastCompleted,
      nextRecommended,
      recentAttempts: attempts,
      activityHistory: activities,
      achievements: allAchs.map((a) => ({
        ...a,
        unlocked: unlockedMap.has(a.id),
        unlockedAt: unlockedMap.get(a.id) ?? null,
      })),
    };
  } catch (error) {
    console.error('getUserDashboardData failed:', error);
    throw new Error('Gagal memuat data dashboard.', { cause: error });
  }
}

export async function getAdminStats() {
  try {
    const [
      userCountRes,
      levelCountRes,
      lessonCountRes,
      vocabCountRes,
      kanjiCountRes,
      grammarCountRes,
      questionCountRes,
      attemptCountRes,
      recentUsers,
      recentAttempts,
    ] = await Promise.all([
      db.select({ c: sql<number>`count(*)::int` }).from(profiles),
      db.select({ c: sql<number>`count(*)::int` }).from(learningLevels),
      db.select({ c: sql<number>`count(*)::int` }).from(lessons),
      db.select({ c: sql<number>`count(*)::int` }).from(vocabularies),
      db.select({ c: sql<number>`count(*)::int` }).from(kanji),
      db.select({ c: sql<number>`count(*)::int` }).from(grammarPatterns),
      db.select({ c: sql<number>`count(*)::int` }).from(questions),
      db.select({ c: sql<number>`count(*)::int` }).from(quizAttempts),
      db.select().from(profiles).orderBy(desc(profiles.createdAt)).limit(20),
      db
        .select({
          id: quizAttempts.id,
          levelCode: quizAttempts.levelCode,
          category: quizAttempts.category,
          scorePercent: quizAttempts.scorePercent,
          correctCount: quizAttempts.correctCount,
          totalQuestions: quizAttempts.totalQuestions,
          createdAt: quizAttempts.createdAt,
          userName: profiles.fullName,
          userEmail: profiles.email,
        })
        .from(quizAttempts)
        .innerJoin(profiles, eq(quizAttempts.userId, profiles.id))
        .orderBy(desc(quizAttempts.createdAt))
        .limit(15),
    ]);

    const roles = await db.select().from(userRoles);
    const rolesByUser = new Map<number, string[]>();
    for (const r of roles) {
      const list = rolesByUser.get(r.userId) ?? [];
      list.push(r.role);
      rolesByUser.set(r.userId, list);
    }

    return {
      counts: {
        users: userCountRes[0]?.c ?? 0,
        levels: levelCountRes[0]?.c ?? 0,
        lessons: lessonCountRes[0]?.c ?? 0,
        vocabularies: vocabCountRes[0]?.c ?? 0,
        kanji: kanjiCountRes[0]?.c ?? 0,
        grammar: grammarCountRes[0]?.c ?? 0,
        questions: questionCountRes[0]?.c ?? 0,
        attempts: attemptCountRes[0]?.c ?? 0,
      },
      users: recentUsers.map((u) => ({
        ...u,
        roles: rolesByUser.get(u.id) ?? ['student'],
      })),
      recentAttempts,
    };
  } catch (error) {
    console.error('getAdminStats failed:', error);
    throw new Error('Gagal memuat statistik admin.', { cause: error });
  }
}

export async function checkAndIncrementAiSenseiUsage(userId: number, dailyLimit = 20) {
  const today = getTodayStr();
  try {
    const [existing] = await db
      .select()
      .from(aiSenseiUsage)
      .where(and(eq(aiSenseiUsage.userId, userId), eq(aiSenseiUsage.usageDate, today)));

    const currentCount = existing?.requestCount ?? 0;
    if (currentCount >= dailyLimit) {
      return { allowed: false, used: currentCount, limit: dailyLimit };
    }

    if (existing) {
      await db
        .update(aiSenseiUsage)
        .set({ requestCount: currentCount + 1 })
        .where(eq(aiSenseiUsage.id, existing.id));
    } else {
      await db.insert(aiSenseiUsage).values({
        userId,
        usageDate: today,
        requestCount: 1,
      });
    }

    return { allowed: true, used: currentCount + 1, limit: dailyLimit };
  } catch (error) {
    console.error('checkAndIncrementAiSenseiUsage failed:', error);
    throw new Error('Gagal memeriksa batas penggunaan AI Sensei.', { cause: error });
  }
}

export async function getAiSenseiQuota(userId: number, dailyLimit = 20) {
  const today = getTodayStr();
  try {
    const [existing] = await db
      .select()
      .from(aiSenseiUsage)
      .where(and(eq(aiSenseiUsage.userId, userId), eq(aiSenseiUsage.usageDate, today)));
    return {
      used: existing?.requestCount ?? 0,
      limit: dailyLimit,
    };
  } catch {
    return { used: 0, limit: dailyLimit };
  }
}

export {
  db,
  profiles,
  userRoles,
  learningLevels,
  lessons,
  lessonSections,
  vocabularies,
  kanji,
  grammarPatterns,
  questions,
  questionOptions,
  quizAttempts,
  quizAnswers,
  userVocabularyProgress,
  userKanjiProgress,
  userLessonProgress,
  listeningMaterials,
  readingMaterials,
  userFavorites,
  jlptExams,
};

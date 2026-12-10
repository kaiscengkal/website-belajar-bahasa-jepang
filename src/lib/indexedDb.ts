import { LocalUserSettings, sanitizeSettings } from './localSettings';

const DB_NAME = 'nihongo_master_db';
const DB_VERSION = 1;

export interface LocalLessonProgress {
  lessonId: number;
  slug: string;
  status: 'not_started' | 'in_progress' | 'completed';
  quizScore: number | null;
  completedAt: string | null;
  updatedAt: string;
}

export interface LocalVocabProgress {
  vocabularyId: number;
  status: 'new' | 'learning' | 'mastered';
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: string;
  lastReviewedAt: string;
}

export interface LocalKanjiProgress {
  kanjiId: number;
  status: 'new' | 'learning' | 'mastered';
  practiceCount: number;
  lastReviewedAt: string;
}

export interface LocalQuizAttempt {
  id?: number;
  examId: number | null;
  levelCode: string;
  category: string;
  totalQuestions: number;
  correctCount: number;
  scorePercent: number;
  xpEarned: number;
  durationSeconds: number;
  createdAt: string;
}

export interface LocalFavorite {
  key: string; // `${itemType}:${itemId}`
  itemType: 'vocabulary' | 'kanji' | 'grammar' | 'lesson';
  itemId: number;
  createdAt: string;
}

export interface LocalDailyActivity {
  activityDate: string; // YYYY-MM-DD
  xpEarned: number;
  lessonsCompleted: number;
  cardsReviewed: number;
  quizzesCompleted: number;
  minutesStudied: number;
}

export interface LocalUnlockedAchievement {
  code: string;
  unlockedAt: string;
}

export interface LocalStatsMeta {
  key: 'stats';
  xp: number;
  userLevel: number;
  streakDays: number;
  lastActivityDate: string | null;
}

export interface AllLocalProgress {
  stats: LocalStatsMeta;
  lessons: LocalLessonProgress[];
  vocabularies: LocalVocabProgress[];
  kanji: LocalKanjiProgress[];
  quizAttempts: LocalQuizAttempt[];
  favorites: LocalFavorite[];
  dailyActivity: LocalDailyActivity[];
  achievements: LocalUnlockedAchievement[];
}

export interface ProgressBackupFile {
  app: 'NIHONGO_MASTER';
  version: 1;
  exportedAt: string;
  settings: LocalUserSettings;
  progress: AllLocalProgress;
}

export const ACHIEVEMENT_CATALOG = [
  {
    id: 1,
    code: 'first_lesson',
    title: 'Langkah Pertama',
    description: 'Menyelesaikan bab pembelajaran pertama Anda di NIHONGO MASTER.',
    xpBonus: 50,
    conditionType: 'lessons_completed',
    conditionTarget: 1,
  },
  {
    id: 2,
    code: 'dedicated_scholar',
    title: 'Pelajar Tekun',
    description: 'Menyelesaikan minimal 3 bab kurikulum terstruktur.',
    xpBonus: 120,
    conditionType: 'lessons_completed',
    conditionTarget: 3,
  },
  {
    id: 3,
    code: 'vocab_builder',
    title: 'Kolektor Kosakata',
    description: 'Menguasai minimal 5 kosakata melalui sistem flashcard SM-2.',
    xpBonus: 80,
    conditionType: 'vocab_mastered',
    conditionTarget: 5,
  },
  {
    id: 4,
    code: 'kanji_apprentice',
    title: 'Pengenal Kanji',
    description: 'Mempelajari minimal 3 karakter Kanji di modul Kanji.',
    xpBonus: 80,
    conditionType: 'kanji_mastered',
    conditionTarget: 3,
  },
  {
    id: 5,
    code: 'quiz_achiever',
    title: 'Penakluk Evaluasi',
    description: 'Meraih skor minimal 80% pada latihan atau simulasi ujian.',
    xpBonus: 100,
    conditionType: 'quiz_high_score',
    conditionTarget: 80,
  },
  {
    id: 6,
    code: 'streak_3',
    title: 'Konsistensi 3 Hari',
    description: 'Belajar aktif selama 3 hari berturut-turut.',
    xpBonus: 100,
    conditionType: 'streak_days',
    conditionTarget: 3,
  },
] as const;

export const DEFAULT_STATS_META: LocalStatsMeta = {
  key: 'stats',
  xp: 0,
  userLevel: 1,
  streakDays: 0,
  lastActivityDate: null,
};

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.reject(new Error('Browser ini tidak mendukung IndexedDB.'));
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);

    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('meta')) {
        db.createObjectStore('meta', { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains('lesson_progress')) {
        db.createObjectStore('lesson_progress', { keyPath: 'lessonId' });
      }
      if (!db.objectStoreNames.contains('vocab_progress')) {
        db.createObjectStore('vocab_progress', { keyPath: 'vocabularyId' });
      }
      if (!db.objectStoreNames.contains('kanji_progress')) {
        db.createObjectStore('kanji_progress', { keyPath: 'kanjiId' });
      }
      if (!db.objectStoreNames.contains('quiz_attempts')) {
        db.createObjectStore('quiz_attempts', { keyPath: 'id', autoIncrement: true });
      }
      if (!db.objectStoreNames.contains('favorites')) {
        db.createObjectStore('favorites', { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains('daily_activity')) {
        db.createObjectStore('daily_activity', { keyPath: 'activityDate' });
      }
      if (!db.objectStoreNames.contains('achievements')) {
        db.createObjectStore('achievements', { keyPath: 'code' });
      }
    };

    req.onsuccess = () => resolve(req.result);
    req.onerror = () => {
      dbPromise = null;
      reject(req.error || new Error('Gagal membuka IndexedDB.'));
    };
  });

  return dbPromise;
}

function getAllFromStore<T>(db: IDBDatabase, storeName: string): Promise<T[]> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const req = tx.objectStore(storeName).getAll();
    req.onsuccess = () => resolve((req.result as T[]) || []);
    req.onerror = () => reject(req.error);
  });
}

function getOneFromStore<T>(
  db: IDBDatabase,
  storeName: string,
  key: IDBValidKey
): Promise<T | undefined> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const req = tx.objectStore(storeName).get(key);
    req.onsuccess = () => resolve(req.result as T | undefined);
    req.onerror = () => reject(req.error);
  });
}

function putInStore<T>(db: IDBDatabase, storeName: string, value: T): Promise<IDBValidKey> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const req = tx.objectStore(storeName).put(value);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function deleteFromStore(
  db: IDBDatabase,
  storeName: string,
  key: IDBValidKey
): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const req = tx.objectStore(storeName).delete(key);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export function getTodayDateStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayDateStr(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export async function loadAllLocalProgress(): Promise<AllLocalProgress> {
  const db = await openDb();
  const [
    metaStats,
    lessons,
    vocabularies,
    kanji,
    quizAttempts,
    favorites,
    dailyActivity,
    achievements,
  ] = await Promise.all([
    getOneFromStore<LocalStatsMeta>(db, 'meta', 'stats'),
    getAllFromStore<LocalLessonProgress>(db, 'lesson_progress'),
    getAllFromStore<LocalVocabProgress>(db, 'vocab_progress'),
    getAllFromStore<LocalKanjiProgress>(db, 'kanji_progress'),
    getAllFromStore<LocalQuizAttempt>(db, 'quiz_attempts'),
    getAllFromStore<LocalFavorite>(db, 'favorites'),
    getAllFromStore<LocalDailyActivity>(db, 'daily_activity'),
    getAllFromStore<LocalUnlockedAchievement>(db, 'achievements'),
  ]);

  quizAttempts.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  dailyActivity.sort((a, b) => b.activityDate.localeCompare(a.activityDate));

  return {
    stats: metaStats ?? { ...DEFAULT_STATS_META },
    lessons,
    vocabularies,
    kanji,
    quizAttempts,
    favorites,
    dailyActivity,
    achievements,
  };
}

async function recordActivityAndEvaluateAchievements(
  db: IDBDatabase,
  delta: {
    xp?: number;
    lessonsCompleted?: number;
    cardsReviewed?: number;
    quizzesCompleted?: number;
    minutesStudied?: number;
    quizScorePercent?: number;
  }
) {
  const today = getTodayDateStr();
  const yesterday = getYesterdayDateStr();
  const xpGain = Math.max(0, Math.min(delta.xp ?? 0, 500));

  const currentStats =
    (await getOneFromStore<LocalStatsMeta>(db, 'meta', 'stats')) ?? { ...DEFAULT_STATS_META };

  let newStreak = currentStats.streakDays;
  if (currentStats.lastActivityDate === today) {
    newStreak = Math.max(1, currentStats.streakDays);
  } else if (currentStats.lastActivityDate === yesterday) {
    newStreak = currentStats.streakDays + 1;
  } else {
    newStreak = 1;
  }

  const newXp = currentStats.xp + xpGain;
  const newUserLevel = Math.floor(newXp / 200) + 1;

  await putInStore<LocalStatsMeta>(db, 'meta', {
    key: 'stats',
    xp: newXp,
    userLevel: newUserLevel,
    streakDays: newStreak,
    lastActivityDate: today,
  });

  const existingDay = await getOneFromStore<LocalDailyActivity>(db, 'daily_activity', today);
  await putInStore<LocalDailyActivity>(db, 'daily_activity', {
    activityDate: today,
    xpEarned: (existingDay?.xpEarned ?? 0) + xpGain,
    lessonsCompleted: (existingDay?.lessonsCompleted ?? 0) + (delta.lessonsCompleted ?? 0),
    cardsReviewed: (existingDay?.cardsReviewed ?? 0) + (delta.cardsReviewed ?? 0),
    quizzesCompleted: (existingDay?.quizzesCompleted ?? 0) + (delta.quizzesCompleted ?? 0),
    minutesStudied: (existingDay?.minutesStudied ?? 0) + (delta.minutesStudied ?? 0),
  });

  // Evaluate achievements
  const [lessons, vocabs, kanjis, unlocked] = await Promise.all([
    getAllFromStore<LocalLessonProgress>(db, 'lesson_progress'),
    getAllFromStore<LocalVocabProgress>(db, 'vocab_progress'),
    getAllFromStore<LocalKanjiProgress>(db, 'kanji_progress'),
    getAllFromStore<LocalUnlockedAchievement>(db, 'achievements'),
  ]);

  const unlockedSet = new Set(unlocked.map((u) => u.code));
  const completedLessons = lessons.filter((l) => l.status === 'completed').length;
  const masteredVocabs = vocabs.filter((v) => v.status === 'mastered').length;
  const studiedKanji = kanjis.length;

  for (const ach of ACHIEVEMENT_CATALOG) {
    if (unlockedSet.has(ach.code)) continue;
    let met = false;
    if (ach.conditionType === 'lessons_completed' && completedLessons >= ach.conditionTarget) {
      met = true;
    } else if (ach.conditionType === 'vocab_mastered' && masteredVocabs >= ach.conditionTarget) {
      met = true;
    } else if (ach.conditionType === 'kanji_mastered' && studiedKanji >= ach.conditionTarget) {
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
      await putInStore<LocalUnlockedAchievement>(db, 'achievements', {
        code: ach.code,
        unlockedAt: new Date().toISOString(),
      });
    }
  }
}

export async function idbCompleteLesson(
  lessonId: number,
  slug: string,
  xpReward: number
): Promise<{ alreadyCompleted: boolean; xpAwarded: number }> {
  const db = await openDb();
  const existing = await getOneFromStore<LocalLessonProgress>(db, 'lesson_progress', lessonId);
  const alreadyCompleted = existing?.status === 'completed';
  const now = new Date().toISOString();

  await putInStore<LocalLessonProgress>(db, 'lesson_progress', {
    lessonId,
    slug,
    status: 'completed',
    quizScore: existing?.quizScore ?? null,
    completedAt: existing?.completedAt ?? now,
    updatedAt: now,
  });

  if (!alreadyCompleted) {
    await recordActivityAndEvaluateAchievements(db, {
      xp: xpReward,
      lessonsCompleted: 1,
      minutesStudied: 15,
    });
  }

  return { alreadyCompleted, xpAwarded: alreadyCompleted ? 0 : xpReward };
}

export async function idbReviewVocabularySm2(
  vocabularyId: number,
  quality: number
): Promise<LocalVocabProgress> {
  const db = await openDb();
  const existing = await getOneFromStore<LocalVocabProgress>(
    db,
    'vocab_progress',
    vocabularyId
  );

  const q = Math.max(0, Math.min(5, Math.round(quality)));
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

  const status: 'learning' | 'mastered' =
    (q >= 4 && repetitions >= 2) || q === 5 ? 'mastered' : 'learning';

  const now = new Date();
  const nextReview = new Date(now);
  nextReview.setDate(nextReview.getDate() + intervalDays);

  const saved: LocalVocabProgress = {
    vocabularyId,
    status,
    easeFactor,
    intervalDays,
    repetitions,
    nextReviewAt: nextReview.toISOString(),
    lastReviewedAt: now.toISOString(),
  };

  await putInStore<LocalVocabProgress>(db, 'vocab_progress', saved);
  await recordActivityAndEvaluateAchievements(db, {
    xp: q >= 3 ? 8 : 3,
    cardsReviewed: 1,
    minutesStudied: 1,
  });

  return saved;
}

export async function idbUpdateKanjiProgress(
  kanjiId: number,
  status: 'learning' | 'mastered'
): Promise<LocalKanjiProgress> {
  const db = await openDb();
  const existing = await getOneFromStore<LocalKanjiProgress>(db, 'kanji_progress', kanjiId);

  const saved: LocalKanjiProgress = {
    kanjiId,
    status,
    practiceCount: (existing?.practiceCount ?? 0) + 1,
    lastReviewedAt: new Date().toISOString(),
  };

  await putInStore<LocalKanjiProgress>(db, 'kanji_progress', saved);
  await recordActivityAndEvaluateAchievements(db, {
    xp: status === 'mastered' ? 12 : 5,
    minutesStudied: 2,
  });

  return saved;
}

export async function idbToggleFavorite(
  itemType: 'vocabulary' | 'kanji' | 'grammar' | 'lesson',
  itemId: number
): Promise<boolean> {
  const db = await openDb();
  const key = `${itemType}:${itemId}`;
  const existing = await getOneFromStore<LocalFavorite>(db, 'favorites', key);
  if (existing) {
    await deleteFromStore(db, 'favorites', key);
    return false;
  }
  await putInStore<LocalFavorite>(db, 'favorites', {
    key,
    itemType,
    itemId,
    createdAt: new Date().toISOString(),
  });
  return true;
}

export async function idbSaveQuizAttempt(
  attempt: Omit<LocalQuizAttempt, 'id' | 'createdAt'>
): Promise<LocalQuizAttempt> {
  const db = await openDb();
  const record: LocalQuizAttempt = {
    ...attempt,
    createdAt: new Date().toISOString(),
  };
  const key = await putInStore<LocalQuizAttempt>(db, 'quiz_attempts', record);
  await recordActivityAndEvaluateAchievements(db, {
    xp: attempt.xpEarned,
    quizzesCompleted: 1,
    minutesStudied: Math.max(2, Math.round(attempt.durationSeconds / 60)),
    quizScorePercent: attempt.scorePercent,
  });
  return { ...record, id: Number(key) };
}

export async function idbRecordPracticeBonus(minutes: number, xp: number): Promise<void> {
  const db = await openDb();
  await recordActivityAndEvaluateAchievements(db, {
    xp,
    minutesStudied: minutes,
  });
}

export function validateBackupPayload(raw: unknown): ProgressBackupFile {
  if (!raw || typeof raw !== 'object') {
    throw new Error('File JSON tidak valid.');
  }
  const obj = raw as Record<string, unknown>;
  if (obj.app !== 'NIHONGO_MASTER' || obj.version !== 1) {
    throw new Error('Format file bukan backup NIHONGO MASTER versi 1.');
  }
  if (!obj.progress || typeof obj.progress !== 'object') {
    throw new Error('Data progres tidak ditemukan di dalam file backup.');
  }
  const prog = obj.progress as Record<string, unknown>;

  const lessons = Array.isArray(prog.lessons)
    ? prog.lessons.filter(
        (x): x is LocalLessonProgress =>
          Boolean(x) &&
          typeof x === 'object' &&
          typeof (x as LocalLessonProgress).lessonId === 'number' &&
          typeof (x as LocalLessonProgress).slug === 'string'
      )
    : [];

  const vocabularies = Array.isArray(prog.vocabularies)
    ? prog.vocabularies.filter(
        (x): x is LocalVocabProgress =>
          Boolean(x) &&
          typeof x === 'object' &&
          typeof (x as LocalVocabProgress).vocabularyId === 'number'
      )
    : [];

  const kanji = Array.isArray(prog.kanji)
    ? prog.kanji.filter(
        (x): x is LocalKanjiProgress =>
          Boolean(x) &&
          typeof x === 'object' &&
          typeof (x as LocalKanjiProgress).kanjiId === 'number'
      )
    : [];

  const quizAttempts = Array.isArray(prog.quizAttempts)
    ? prog.quizAttempts.filter(
        (x): x is LocalQuizAttempt =>
          Boolean(x) &&
          typeof x === 'object' &&
          typeof (x as LocalQuizAttempt).scorePercent === 'number'
      )
    : [];

  const favorites = Array.isArray(prog.favorites)
    ? prog.favorites.filter(
        (x): x is LocalFavorite =>
          Boolean(x) &&
          typeof x === 'object' &&
          typeof (x as LocalFavorite).key === 'string' &&
          typeof (x as LocalFavorite).itemId === 'number'
      )
    : [];

  const dailyActivity = Array.isArray(prog.dailyActivity)
    ? prog.dailyActivity.filter(
        (x): x is LocalDailyActivity =>
          Boolean(x) &&
          typeof x === 'object' &&
          typeof (x as LocalDailyActivity).activityDate === 'string'
      )
    : [];

  const achievements = Array.isArray(prog.achievements)
    ? prog.achievements.filter(
        (x): x is LocalUnlockedAchievement =>
          Boolean(x) &&
          typeof x === 'object' &&
          typeof (x as LocalUnlockedAchievement).code === 'string'
      )
    : [];

  const rawStats = (prog.stats && typeof prog.stats === 'object'
    ? prog.stats
    : {}) as Partial<LocalStatsMeta>;

  const stats: LocalStatsMeta = {
    key: 'stats',
    xp: typeof rawStats.xp === 'number' && rawStats.xp >= 0 ? Math.round(rawStats.xp) : 0,
    userLevel:
      typeof rawStats.userLevel === 'number' && rawStats.userLevel >= 1
        ? Math.round(rawStats.userLevel)
        : 1,
    streakDays:
      typeof rawStats.streakDays === 'number' && rawStats.streakDays >= 0
        ? Math.round(rawStats.streakDays)
        : 0,
    lastActivityDate:
      typeof rawStats.lastActivityDate === 'string' ? rawStats.lastActivityDate : null,
  };

  return {
    app: 'NIHONGO_MASTER',
    version: 1,
    exportedAt:
      typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
    settings: sanitizeSettings(obj.settings),
    progress: {
      stats,
      lessons,
      vocabularies,
      kanji,
      quizAttempts,
      favorites,
      dailyActivity,
      achievements,
    },
  };
}

export async function idbRestoreAllProgress(backup: ProgressBackupFile): Promise<void> {
  const db = await openDb();
  const stores = [
    'meta',
    'lesson_progress',
    'vocab_progress',
    'kanji_progress',
    'quiz_attempts',
    'favorites',
    'daily_activity',
    'achievements',
  ] as const;

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([...stores], 'readwrite');
    for (const s of stores) {
      tx.objectStore(s).clear();
    }

    tx.objectStore('meta').put(backup.progress.stats);
    for (const item of backup.progress.lessons) {
      tx.objectStore('lesson_progress').put(item);
    }
    for (const item of backup.progress.vocabularies) {
      tx.objectStore('vocab_progress').put(item);
    }
    for (const item of backup.progress.kanji) {
      tx.objectStore('kanji_progress').put(item);
    }
    for (const item of backup.progress.quizAttempts) {
      const { id: _ignored, ...rest } = item;
      tx.objectStore('quiz_attempts').add(rest);
    }
    for (const item of backup.progress.favorites) {
      tx.objectStore('favorites').put(item);
    }
    for (const item of backup.progress.dailyActivity) {
      tx.objectStore('daily_activity').put(item);
    }
    for (const item of backup.progress.achievements) {
      tx.objectStore('achievements').put(item);
    }

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Gagal memulihkan data IndexedDB.'));
  });
}

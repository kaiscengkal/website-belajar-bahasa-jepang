var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/server/app.ts
import "dotenv/config";
import express from "express";
import { asc as asc2, eq as eq2, inArray as inArray2 } from "drizzle-orm";
import { z } from "zod";

// src/db/seed.ts
import { count } from "drizzle-orm";

// src/db/index.ts
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

// src/db/schema.ts
var schema_exports = {};
__export(schema_exports, {
  achievements: () => achievements,
  aiSenseiUsage: () => aiSenseiUsage,
  dailyActivity: () => dailyActivity,
  flashcards: () => flashcards,
  grammarPatterns: () => grammarPatterns,
  jlptExams: () => jlptExams,
  kanji: () => kanji,
  learningLevels: () => learningLevels,
  learningLevelsRelations: () => learningLevelsRelations,
  lessonSections: () => lessonSections,
  lessons: () => lessons,
  lessonsRelations: () => lessonsRelations,
  listeningMaterials: () => listeningMaterials,
  profiles: () => profiles,
  profilesRelations: () => profilesRelations,
  questionOptions: () => questionOptions,
  questionOptionsRelations: () => questionOptionsRelations,
  questions: () => questions,
  questionsRelations: () => questionsRelations,
  quizAnswers: () => quizAnswers,
  quizAttempts: () => quizAttempts,
  readingMaterials: () => readingMaterials,
  userAchievements: () => userAchievements,
  userFavorites: () => userFavorites,
  userKanjiProgress: () => userKanjiProgress,
  userLessonProgress: () => userLessonProgress,
  userRoles: () => userRoles,
  userVocabularyProgress: () => userVocabularyProgress,
  vocabularies: () => vocabularies
});
import { relations } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  real,
  serial,
  text,
  timestamp,
  uniqueIndex
} from "drizzle-orm/pg-core";
var profiles = pgTable(
  "profiles",
  {
    id: serial("id").primaryKey(),
    uid: text("uid").notNull().unique(),
    email: text("email").notNull(),
    fullName: text("full_name").notNull(),
    avatarUrl: text("avatar_url"),
    currentLevelCode: text("current_level_code").notNull().default("L0"),
    dailyGoalMinutes: integer("daily_goal_minutes").notNull().default(20),
    xp: integer("xp").notNull().default(0),
    userLevel: integer("user_level").notNull().default(1),
    streakDays: integer("streak_days").notNull().default(0),
    lastActivityDate: text("last_activity_date"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull()
  },
  (table) => [uniqueIndex("profiles_uid_idx").on(table.uid)]
);
var userRoles = pgTable(
  "user_roles",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id").references(() => profiles.id, { onDelete: "cascade" }).notNull(),
    role: text("role").notNull().default("student"),
    // 'student' | 'admin'
    assignedAt: timestamp("assigned_at").defaultNow().notNull()
  },
  (table) => [uniqueIndex("user_roles_user_role_idx").on(table.userId, table.role)]
);
var learningLevels = pgTable("learning_levels", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  // L0, N5, N4, N3, N2, N1
  title: text("title").notNull(),
  japaneseTitle: text("japanese_title").notNull(),
  subtitle: text("subtitle").notNull(),
  description: text("description").notNull(),
  status: text("status").notNull().default("available"),
  // available | partial | coming_soon
  orderIndex: integer("order_index").notNull(),
  estimatedHours: integer("estimated_hours").notNull().default(20),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var lessons = pgTable(
  "lessons",
  {
    id: serial("id").primaryKey(),
    levelId: integer("level_id").references(() => learningLevels.id, { onDelete: "cascade" }).notNull(),
    slug: text("slug").notNull().unique(),
    chapterNumber: integer("chapter_number").notNull(),
    title: text("title").notNull(),
    japaneseTitle: text("japanese_title").notNull(),
    summary: text("summary").notNull(),
    objectives: jsonb("objectives").$type().notNull().default([]),
    notes: text("notes").notNull().default(""),
    commonMistakes: jsonb("common_mistakes").$type().notNull().default([]),
    isPublished: boolean("is_published").notNull().default(true),
    xpReward: integer("xp_reward").notNull().default(50),
    orderIndex: integer("order_index").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull()
  },
  (table) => [index("lessons_level_idx").on(table.levelId)]
);
var lessonSections = pgTable(
  "lesson_sections",
  {
    id: serial("id").primaryKey(),
    lessonId: integer("lesson_id").references(() => lessons.id, { onDelete: "cascade" }).notNull(),
    sectionType: text("section_type").notNull(),
    // theory | grammar | examples | dialogue | cultural
    title: text("title").notNull(),
    content: text("content").notNull(),
    formula: text("formula"),
    examples: jsonb("examples").$type().notNull().default([]),
    orderIndex: integer("order_index").notNull()
  },
  (table) => [index("lesson_sections_lesson_idx").on(table.lessonId)]
);
var vocabularies = pgTable(
  "vocabularies",
  {
    id: serial("id").primaryKey(),
    levelCode: text("level_code").notNull(),
    lessonId: integer("lesson_id").references(() => lessons.id, { onDelete: "set null" }),
    japanese: text("japanese").notNull(),
    kanji: text("kanji"),
    hiragana: text("hiragana").notNull(),
    katakana: text("katakana"),
    romaji: text("romaji").notNull(),
    meaningId: text("meaning_id").notNull(),
    category: text("category").notNull(),
    partOfSpeech: text("part_of_speech").notNull().default("Kata Benda"),
    exampleJp: text("example_jp").notNull(),
    exampleRomaji: text("example_romaji").notNull(),
    exampleId: text("example_id").notNull(),
    audioText: text("audio_text").notNull()
  },
  (table) => [
    index("vocabularies_level_idx").on(table.levelCode),
    index("vocabularies_category_idx").on(table.category)
  ]
);
var kanji = pgTable(
  "kanji",
  {
    id: serial("id").primaryKey(),
    character: text("character").notNull().unique(),
    meaningId: text("meaning_id").notNull(),
    onyomi: text("onyomi").notNull(),
    kunyomi: text("kunyomi").notNull(),
    strokeCount: integer("stroke_count").notNull(),
    strokeOrderHint: text("stroke_order_hint").notNull(),
    radical: text("radical").notNull(),
    levelCode: text("level_code").notNull(),
    exampleWords: jsonb("example_words").$type().notNull().default([]),
    exampleSentenceJp: text("example_sentence_jp").notNull(),
    exampleSentenceRomaji: text("example_sentence_romaji").notNull(),
    exampleSentenceId: text("example_sentence_id").notNull()
  },
  (table) => [index("kanji_level_idx").on(table.levelCode)]
);
var grammarPatterns = pgTable(
  "grammar_patterns",
  {
    id: serial("id").primaryKey(),
    levelCode: text("level_code").notNull(),
    lessonId: integer("lesson_id").references(() => lessons.id, { onDelete: "set null" }),
    pattern: text("pattern").notNull(),
    romaji: text("romaji").notNull(),
    formula: text("formula").notNull(),
    functionDesc: text("function_desc").notNull(),
    explanationId: text("explanation_id").notNull(),
    positiveExample: jsonb("positive_example").$type().notNull(),
    negativeExample: jsonb("negative_example").$type(),
    pastExample: jsonb("past_example").$type(),
    usageNotes: text("usage_notes").notNull(),
    comparisonNotes: text("comparison_notes").notNull().default("")
  },
  (table) => [index("grammar_level_idx").on(table.levelCode)]
);
var questions = pgTable(
  "questions",
  {
    id: serial("id").primaryKey(),
    levelCode: text("level_code").notNull(),
    lessonId: integer("lesson_id").references(() => lessons.id, { onDelete: "set null" }),
    category: text("category").notNull(),
    // vocabulary | grammar | kanji | particle | reading | listening | kana
    questionType: text("question_type").notNull(),
    // multiple_choice | true_false | fill_blank | arrange_words | particle | kanji_reading | translation | listening | reading
    difficulty: text("difficulty").notNull().default("dasar"),
    // dasar | menengah | lanjut
    prompt: text("prompt").notNull(),
    japanesePrompt: text("japanese_prompt"),
    audioText: text("audio_text"),
    correctAnswer: text("correct_answer").notNull(),
    explanationId: text("explanation_id").notNull(),
    points: integer("points").notNull().default(10)
  },
  (table) => [
    index("questions_level_idx").on(table.levelCode),
    index("questions_category_idx").on(table.category)
  ]
);
var questionOptions = pgTable(
  "question_options",
  {
    id: serial("id").primaryKey(),
    questionId: integer("question_id").references(() => questions.id, { onDelete: "cascade" }).notNull(),
    optionKey: text("option_key").notNull(),
    // A, B, C, D
    label: text("label").notNull(),
    isCorrect: boolean("is_correct").notNull().default(false),
    orderIndex: integer("order_index").notNull()
  },
  (table) => [index("question_options_q_idx").on(table.questionId)]
);
var jlptExams = pgTable("jlpt_exams", {
  id: serial("id").primaryKey(),
  levelCode: text("level_code").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  timeLimitMinutes: integer("time_limit_minutes").notNull().default(25),
  passingPercent: integer("passing_percent").notNull().default(60),
  sectionsJson: jsonb("sections_json").$type().notNull().default([]),
  isPublished: boolean("is_published").notNull().default(true)
});
var quizAttempts = pgTable(
  "quiz_attempts",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id").references(() => profiles.id, { onDelete: "cascade" }).notNull(),
    examId: integer("exam_id").references(() => jlptExams.id, { onDelete: "set null" }),
    levelCode: text("level_code").notNull(),
    category: text("category").notNull(),
    totalQuestions: integer("total_questions").notNull(),
    correctCount: integer("correct_count").notNull(),
    scorePercent: integer("score_percent").notNull(),
    xpEarned: integer("xp_earned").notNull().default(0),
    durationSeconds: integer("duration_seconds").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow().notNull()
  },
  (table) => [index("quiz_attempts_user_idx").on(table.userId)]
);
var quizAnswers = pgTable(
  "quiz_answers",
  {
    id: serial("id").primaryKey(),
    attemptId: integer("attempt_id").references(() => quizAttempts.id, { onDelete: "cascade" }).notNull(),
    questionId: integer("question_id").references(() => questions.id, { onDelete: "cascade" }).notNull(),
    selectedAnswer: text("selected_answer").notNull(),
    isCorrect: boolean("is_correct").notNull()
  },
  (table) => [index("quiz_answers_attempt_idx").on(table.attemptId)]
);
var flashcards = pgTable("flashcards", {
  id: serial("id").primaryKey(),
  vocabularyId: integer("vocabulary_id").references(() => vocabularies.id, {
    onDelete: "cascade"
  }),
  kanjiId: integer("kanji_id").references(() => kanji.id, { onDelete: "cascade" }),
  deckName: text("deck_name").notNull(),
  levelCode: text("level_code").notNull(),
  frontText: text("front_text").notNull(),
  frontSubtext: text("front_subtext").notNull(),
  backMeaning: text("back_meaning").notNull(),
  backExample: text("back_example").notNull()
});
var userVocabularyProgress = pgTable(
  "user_vocabulary_progress",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id").references(() => profiles.id, { onDelete: "cascade" }).notNull(),
    vocabularyId: integer("vocabulary_id").references(() => vocabularies.id, { onDelete: "cascade" }).notNull(),
    status: text("status").notNull().default("learning"),
    // new | learning | mastered
    easeFactor: real("ease_factor").notNull().default(2.5),
    intervalDays: integer("interval_days").notNull().default(1),
    repetitions: integer("repetitions").notNull().default(0),
    nextReviewAt: timestamp("next_review_at").defaultNow().notNull(),
    lastReviewedAt: timestamp("last_reviewed_at").defaultNow().notNull()
  },
  (table) => [
    uniqueIndex("user_vocab_unique_idx").on(table.userId, table.vocabularyId)
  ]
);
var userKanjiProgress = pgTable(
  "user_kanji_progress",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id").references(() => profiles.id, { onDelete: "cascade" }).notNull(),
    kanjiId: integer("kanji_id").references(() => kanji.id, { onDelete: "cascade" }).notNull(),
    status: text("status").notNull().default("learning"),
    // new | learning | mastered
    practiceCount: integer("practice_count").notNull().default(1),
    lastReviewedAt: timestamp("last_reviewed_at").defaultNow().notNull()
  },
  (table) => [uniqueIndex("user_kanji_unique_idx").on(table.userId, table.kanjiId)]
);
var userLessonProgress = pgTable(
  "user_lesson_progress",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id").references(() => profiles.id, { onDelete: "cascade" }).notNull(),
    lessonId: integer("lesson_id").references(() => lessons.id, { onDelete: "cascade" }).notNull(),
    status: text("status").notNull().default("in_progress"),
    // not_started | in_progress | completed
    quizScore: integer("quiz_score"),
    completedAt: timestamp("completed_at"),
    updatedAt: timestamp("updated_at").defaultNow().notNull()
  },
  (table) => [uniqueIndex("user_lesson_unique_idx").on(table.userId, table.lessonId)]
);
var listeningMaterials = pgTable("listening_materials", {
  id: serial("id").primaryKey(),
  levelCode: text("level_code").notNull(),
  category: text("category").notNull(),
  title: text("title").notNull(),
  speakerCount: integer("speaker_count").notNull().default(2),
  transcriptJp: text("transcript_jp").notNull(),
  furiganaText: text("furigana_text").notNull(),
  romajiText: text("romaji_text").notNull(),
  translationId: text("translation_id").notNull(),
  questionsJson: jsonb("questions_json").$type().notNull().default([])
});
var readingMaterials = pgTable("reading_materials", {
  id: serial("id").primaryKey(),
  levelCode: text("level_code").notNull(),
  theme: text("theme").notNull(),
  title: text("title").notNull(),
  japaneseTitle: text("japanese_title").notNull(),
  contentJp: text("content_jp").notNull(),
  furiganaText: text("furigana_text").notNull(),
  glossaryJson: jsonb("glossary_json").$type().notNull().default([]),
  translationId: text("translation_id").notNull(),
  questionsJson: jsonb("questions_json").$type().notNull().default([])
});
var userFavorites = pgTable(
  "user_favorites",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id").references(() => profiles.id, { onDelete: "cascade" }).notNull(),
    itemType: text("item_type").notNull(),
    // vocabulary | kanji | grammar | lesson
    itemId: integer("item_id").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull()
  },
  (table) => [
    uniqueIndex("user_fav_unique_idx").on(table.userId, table.itemType, table.itemId)
  ]
);
var achievements = pgTable("achievements", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  xpBonus: integer("xp_bonus").notNull().default(50),
  conditionType: text("condition_type").notNull(),
  conditionTarget: integer("condition_target").notNull().default(1)
});
var userAchievements = pgTable(
  "user_achievements",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id").references(() => profiles.id, { onDelete: "cascade" }).notNull(),
    achievementId: integer("achievement_id").references(() => achievements.id, { onDelete: "cascade" }).notNull(),
    unlockedAt: timestamp("unlocked_at").defaultNow().notNull()
  },
  (table) => [
    uniqueIndex("user_achievement_unique_idx").on(table.userId, table.achievementId)
  ]
);
var dailyActivity = pgTable(
  "daily_activity",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id").references(() => profiles.id, { onDelete: "cascade" }).notNull(),
    activityDate: text("activity_date").notNull(),
    // YYYY-MM-DD
    xpEarned: integer("xp_earned").notNull().default(0),
    lessonsCompleted: integer("lessons_completed").notNull().default(0),
    cardsReviewed: integer("cards_reviewed").notNull().default(0),
    quizzesCompleted: integer("quizzes_completed").notNull().default(0),
    minutesStudied: integer("minutes_studied").notNull().default(0)
  },
  (table) => [
    uniqueIndex("daily_activity_user_date_idx").on(table.userId, table.activityDate)
  ]
);
var aiSenseiUsage = pgTable(
  "ai_sensei_usage",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id").references(() => profiles.id, { onDelete: "cascade" }).notNull(),
    usageDate: text("usage_date").notNull(),
    // YYYY-MM-DD
    requestCount: integer("request_count").notNull().default(0)
  },
  (table) => [
    uniqueIndex("ai_sensei_user_date_idx").on(table.userId, table.usageDate)
  ]
);
var profilesRelations = relations(profiles, ({ many }) => ({
  roles: many(userRoles),
  lessonProgress: many(userLessonProgress),
  vocabularyProgress: many(userVocabularyProgress),
  kanjiProgress: many(userKanjiProgress),
  quizAttempts: many(quizAttempts),
  favorites: many(userFavorites),
  achievements: many(userAchievements),
  dailyActivities: many(dailyActivity)
}));
var learningLevelsRelations = relations(learningLevels, ({ many }) => ({
  lessons: many(lessons)
}));
var lessonsRelations = relations(lessons, ({ one, many }) => ({
  level: one(learningLevels, {
    fields: [lessons.levelId],
    references: [learningLevels.id]
  }),
  sections: many(lessonSections),
  vocabularies: many(vocabularies),
  grammarPatterns: many(grammarPatterns),
  questions: many(questions)
}));
var questionsRelations = relations(questions, ({ many }) => ({
  options: many(questionOptions)
}));
var questionOptionsRelations = relations(questionOptions, ({ one }) => ({
  question: one(questions, {
    fields: [questionOptions.questionId],
    references: [questions.id]
  })
}));

// src/db/index.ts
var createPool = () => {
  if (!global._postgresPool) {
    const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
    const isServerless = Boolean(process.env.VERCEL);
    if (connectionString) {
      const disableSsl = process.env.PGSSLMODE === "disable" || connectionString.includes("localhost") || connectionString.includes("127.0.0.1");
      global._postgresPool = new Pool({
        connectionString,
        ssl: disableSsl ? false : { rejectUnauthorized: false },
        max: isServerless ? 5 : 10,
        connectionTimeoutMillis: 15e3
      });
    } else {
      global._postgresPool = new Pool({
        host: process.env.SQL_HOST,
        port: process.env.SQL_PORT ? Number(process.env.SQL_PORT) : void 0,
        user: process.env.SQL_USER,
        password: process.env.SQL_PASSWORD,
        database: process.env.SQL_DB_NAME,
        ssl: process.env.SQL_SSL === "true" ? { rejectUnauthorized: false } : void 0,
        max: isServerless ? 5 : 10,
        connectionTimeoutMillis: 15e3
      });
    }
    global._postgresPool.on("error", (err) => {
      console.error("Unexpected error on idle SQL pool client:", err);
    });
  }
  return global._postgresPool;
};
var pool = createPool();
var db = drizzle(pool, { schema: schema_exports });

// src/db/seed.ts
var seedPromise = null;
function ensureDatabaseSeeded() {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}
async function runSeed() {
  const [{ value: levelCount }] = await db.select({ value: count() }).from(learningLevels);
  if (levelCount > 0) {
    return;
  }
  const insertedLevels = await db.insert(learningLevels).values([
    {
      code: "L0",
      title: "Dasar Bahasa Jepang",
      japaneseTitle: "\u57FA\u790E\u65E5\u672C\u8A9E",
      subtitle: "Huruf, Pelafalan & Ungkapan Awal",
      description: "Pondasi wajib bagi pembelajar dari nol: sistem penulisan Hiragana & Katakana, aturan pelafalan bunyi panjang dan konsonan ganda, angka, serta salam sehari-hari.",
      status: "available",
      orderIndex: 0,
      estimatedHours: 18
    },
    {
      code: "N5",
      title: "JLPT N5 \u2014 Pemula",
      japaneseTitle: "\u521D\u7D1A\u30FBJLPT N5",
      subtitle: "Struktur Kalimat & Percakapan Dasar",
      description: "Menguasai kalimat nominal dan verbal bentuk sopan (\u3067\u3059\u30FB\u307E\u3059), partikel inti (\u306F\u30FB\u304C\u30FB\u3092\u30FB\u306B\u30FB\u3067), kata sifat \u3044/\u306A, 800 kosakata dasar, dan 100 kanji awal.",
      status: "available",
      orderIndex: 1,
      estimatedHours: 60
    },
    {
      code: "N4",
      title: "JLPT N4 \u2014 Dasar Lanjutan",
      japaneseTitle: "\u521D\u4E2D\u7D1A\u30FBJLPT N4",
      subtitle: "Bentuk Kata Kerja & Kalimat Majemuk",
      description: "Pendalaman konjugasi bentuk \u3066, bentuk \u306A\u3044, bentuk potensial, keinginan (\u301C\u305F\u3044), perbandingan, dan percakapan sehari-hari di sekolah maupun tempat kerja.",
      status: "available",
      orderIndex: 2,
      estimatedHours: 80
    },
    {
      code: "N3",
      title: "JLPT N3 \u2014 Menengah",
      japaneseTitle: "\u4E2D\u7D1A\u30FBJLPT N3",
      subtitle: "Ekspresi Nuansa & Pemahaman Paragraf",
      description: "Jembatan menuju bahasa Jepang alami: membaca artikel sehari-hari, memahami nuansa sebab-akibat, dugaan, serta percakapan berkecepatan normal. (Modul inti tersedia, bab lanjutan terus diperluas.)",
      status: "partial",
      orderIndex: 3,
      estimatedHours: 110
    },
    {
      code: "N2",
      title: "JLPT N2 \u2014 Menengah Lanjut",
      japaneseTitle: "\u4E2D\u4E0A\u7D1A\u30FBJLPT N2",
      subtitle: "Bahasa Formal, Bisnis & Berita",
      description: "Persiapan standar kerja profesional di Jepang: keigo, pola tata bahasa tulisan, esai opini, serta pemahaman berita dan rapat kerja. (Bab pembuka & bank soal inti tersedia.)",
      status: "partial",
      orderIndex: 4,
      estimatedHours: 150
    },
    {
      code: "N1",
      title: "JLPT N1 \u2014 Mahir",
      japaneseTitle: "\u4E0A\u7D1A\u30FBJLPT N1",
      subtitle: "Bahasa Akademis & Pemahaman Konteks Mendalam",
      description: "Tingkat tertinggi JLPT mencakup ekspresi sastra, bahasa hukum/akademis, artikel analitis panjang, serta nuansa implisit penutur asli. (Bab pembuka & bank soal inti tersedia.)",
      status: "partial",
      orderIndex: 5,
      estimatedHours: 200
    }
  ]).returning();
  const levelMap = new Map(insertedLevels.map((l) => [l.code, l.id]));
  const insertedLessons = await db.insert(lessons).values([
    {
      levelId: levelMap.get("L0"),
      slug: "l0-bab-1-sistem-penulisan",
      chapterNumber: 1,
      title: "Mengenal Sistem Penulisan & Pelafalan Jepang",
      japaneseTitle: "\u65E5\u672C\u306E\u6587\u5B57\u3068\u767A\u97F3",
      summary: "Memahami fungsi Hiragana, Katakana, dan Kanji serta hukum pelafalan vokal, bunyi panjang (chouon), dan konsonan ganda (sokuon).",
      objectives: [
        "Membedakan fungsi Hiragana, Katakana, dan Kanji dalam satu kalimat Jepang.",
        "Melafalkan 5 vokal dasar bahasa Jepang (\u3042\u30FB\u3044\u30FB\u3046\u30FB\u3048\u30FB\u304A) secara tepat.",
        "Memahami cara baca dakuten, handakuten, bunyi kombinasi (youon), dan konsonan ganda (\u3063)."
      ],
      notes: "Hindari bergantung terlalu lama pada romaji. Gunakan romaji hanya sebagai jembatan di 2 minggu pertama sambil membiasakan mata membaca Hiragana dan Katakana.",
      commonMistakes: [
        "Melafalkan \u3046 (u) dengan bibir terlalu membulat; dalam bahasa Jepang bibir lebih datar dan rileks.",
        "Mengabaikan jeda kecil pada \u3063 (sokuon), padahal \u304D\u3063\u3066 (perangko) berbeda arti dengan \u304D\u3066 (datanglah).",
        "Memendekkan vokal panjang, misalnya \u304A\u3070\u3055\u3093 (bibi) tertukar dengan \u304A\u3070\u3042\u3055\u3093 (nenek)."
      ],
      isPublished: true,
      xpReward: 50,
      orderIndex: 1
    },
    {
      levelId: levelMap.get("L0"),
      slug: "l0-bab-2-salam-dan-perkenalan",
      chapterNumber: 2,
      title: "Salam Sehari-hari, Perkenalan Diri & Angka",
      japaneseTitle: "\u3042\u3044\u3055\u3064\u3068\u81EA\u5DF1\u7D39\u4ECB\u30FB\u6570\u5B57",
      summary: "Menguasai salam sesuai waktu, struktur perkenalan diri (jikoshoukai) yang sopan, serta angka 0 sampai 100.",
      objectives: [
        "Menggunakan salam pagi, siang, malam, dan ucapan terima kasih secara situasional.",
        "Memperkenalkan nama, asal negara, dan pekerjaan secara sopan.",
        "Menyebutkan dan membaca angka 0\u2013100 dalam bahasa Jepang."
      ],
      notes: "Saat berkenalan pertama kali, buka dengan \u306F\u3058\u3081\u307E\u3057\u3066 (Hajimemashite) dan tutup dengan \u3069\u3046\u305E\u3088\u308D\u3057\u304F\u304A\u306D\u304C\u3044\u3057\u307E\u3059 (Douzo yoroshiku onegaishimasu).",
      commonMistakes: [
        "Menambahkan akhiran \u3055\u3093 (-san) pada nama diri sendiri; \u3055\u3093 hanya untuk menghormati orang lain.",
        "Menggunakan \u3053\u3093\u306B\u3061\u306F di pagi hari sebelum pukul 10.00; gunakan \u304A\u306F\u3088\u3046\u3054\u3056\u3044\u307E\u3059."
      ],
      isPublished: true,
      xpReward: 50,
      orderIndex: 2
    },
    {
      levelId: levelMap.get("N5"),
      slug: "n5-bab-1-kalimat-nominal-desu",
      chapterNumber: 1,
      title: "Kalimat Nominal (A \u306F B \u3067\u3059) & Partikel \u306F\u30FB\u3082\u30FB\u306E",
      japaneseTitle: "\u540D\u8A5E\u6587\u3068\u52A9\u8A5E\u300C\u306F\u30FB\u3082\u30FB\u306E\u300D",
      summary: "Membentuk kalimat pernyataan, penyangkalan, dan pertanyaan menggunakan kopula \u3067\u3059 serta partikel topik \u306F, kesamaan \u3082, dan kepemilikan \u306E.",
      objectives: [
        "Menyusun kalimat positif (\u301C\u3067\u3059), negatif (\u301C\u3067\u306F\u3042\u308A\u307E\u305B\u3093 / \u3058\u3083\u3042\u308A\u307E\u305B\u3093), dan tanya (\u301C\u3067\u3059\u304B).",
        "Menggunakan partikel \u306F untuk menandai topik pembicaraan.",
        "Menghubungkan dua kata benda menggunakan partikel \u306E."
      ],
      notes: 'Partikel \u306F ditulis dengan huruf Hiragana "ha" (\u306F), tetapi selalu dibaca "wa" ketika berfungsi sebagai penanda topik.',
      commonMistakes: [
        'Membaca partikel \u306F sebagai "ha" alih-alih "wa".',
        'Membalik urutan partikel \u306E: "Buku bahasa Jepang" adalah \u306B\u307B\u3093\u3054 \u306E \u307B\u3093 (Nihongo no hon), bukan \u307B\u3093 \u306E \u306B\u307B\u3093\u3054.'
      ],
      isPublished: true,
      xpReward: 60,
      orderIndex: 1
    },
    {
      levelId: levelMap.get("N5"),
      slug: "n5-bab-2-kata-kerja-masu",
      chapterNumber: 2,
      title: "Kata Kerja Bentuk \u307E\u3059, Negatif & Lampau",
      japaneseTitle: "\u52D5\u8A5E\u306E\u307E\u3059\u5F62\u30FB\u5426\u5B9A\u30FB\u904E\u53BB",
      summary: "Mempelajari perubahan kata kerja bentuk sopan (\u307E\u3059\u30FB\u307E\u305B\u3093\u30FB\u307E\u3057\u305F\u30FB\u307E\u305B\u3093\u3067\u3057\u305F) serta partikel objek \u3092 dan waktu \u306B.",
      objectives: [
        "Mengubah bentuk sopan kata kerja ke bentuk negatif, lampau, dan lampau negatif.",
        "Menggunakan partikel \u3092 untuk menandai objek langsung kata kerja transitif.",
        "Menyatakan jadwal kegiatan harian dengan keterangan waktu dan partikel \u306B."
      ],
      notes: 'Partikel \u3092 ditulis "wo" tetapi dalam percakapan modern dilafalkan "o". Partikel \u306B dipakai untuk waktu spesifik (jam, hari, tanggal), tetapi tidak dipakai untuk \u304D\u3087\u3046 (hari ini), \u3042\u3057\u305F (besok), atau \u307E\u3044\u306B\u3061 (setiap hari).',
      commonMistakes: [
        "Menambahkan partikel \u306B setelah \u304D\u3087\u3046 atau \u307E\u3044\u306B\u3061 (Salah: \u304D\u3087\u3046\u306B\u3079\u3093\u304D\u3087\u3046\u3057\u307E\u3059 \u2192 Benar: \u304D\u3087\u3046\u3079\u3093\u304D\u3087\u3046\u3057\u307E\u3059).",
        "Tertukar antara bentuk lampau \u307E\u3057\u305F dan bentuk lampau negatif \u307E\u305B\u3093\u3067\u3057\u305F."
      ],
      isPublished: true,
      xpReward: 65,
      orderIndex: 2
    },
    {
      levelId: levelMap.get("N5"),
      slug: "n5-bab-3-partikel-tempat-ni-de-e",
      chapterNumber: 3,
      title: "Membedakan Partikel Tempat \u306B, \u3067, dan \u3078",
      japaneseTitle: "\u5834\u6240\u306E\u52A9\u8A5E\u300C\u306B\u30FB\u3067\u30FB\u3078\u300D\u306E\u4F7F\u3044\u5206\u3051",
      summary: "Memahami perbedaan paling krusial bagi pemula: lokasi keberadaan (\u306B), lokasi aktivitas berlangsung (\u3067), dan arah tujuan (\u3078/\u306B).",
      objectives: [
        "Menggunakan \u3067 untuk menyatakan tempat terjadinya suatu tindakan aktif.",
        "Menggunakan \u306B untuk menyatakan keberadaan (\u3044\u307E\u3059\u30FB\u3042\u308A\u307E\u3059) dan titik tujuan.",
        'Menggunakan \u3078 (dibaca "e") untuk menekankan arah pergerakan.'
      ],
      notes: "Trik cepat: tanyakan apakah ada aktivitas dinamis di tempat itu (makan, belajar, bekerja \u2192 pakai \u3067), atau sekadar keberadaan/tujuan (ada, tinggal, pergi \u2192 pakai \u306B).",
      commonMistakes: [
        "Menggunakan \u306B untuk tempat makan atau belajar (Salah: \u30EC\u30B9\u30C8\u30E9\u30F3\u306B\u305F\u3079\u307E\u3059 \u2192 Benar: \u30EC\u30B9\u30C8\u30E9\u30F3\u3067\u305F\u3079\u307E\u3059).",
        "Menggunakan \u3067 bersama \u3042\u308A\u307E\u3059/\u3044\u307E\u3059 untuk menyatakan lokasi benda (Salah: \u3064\u304F\u3048\u306E\u3046\u3048\u3067\u3042\u308A\u307E\u3059 \u2192 Benar: \u3064\u304F\u3048\u306E\u3046\u3048\u306B\u3042\u308A\u307E\u3059)."
      ],
      isPublished: true,
      xpReward: 70,
      orderIndex: 3
    },
    {
      levelId: levelMap.get("N4"),
      slug: "n4-bab-1-bentuk-te",
      chapterNumber: 1,
      title: "Menguasai Bentuk \u3066 (Te-form) & Fungsinya",
      japaneseTitle: "\u3066\u5F62\u306E\u6D3B\u7528\u3068\u5FDC\u7528\u8868\u73FE",
      summary: "Aturan perubahan golongan kata kerja I, II, III ke bentuk \u3066 untuk membuat permintaan (\u301C\u3066\u304F\u3060\u3055\u3044), tindakan berurutan, dan sedang berlangsung (\u301C\u3066\u3044\u307E\u3059).",
      objectives: [
        "Mengkonjugasikan kata kerja Golongan 1 (Godan), Golongan 2 (Ichidan), dan Golongan 3 (Tidak Beraturan) ke bentuk \u3066.",
        "Membuat kalimat permintaan sopan (\u301C\u3066\u304F\u3060\u3055\u3044) dan izin (\u301C\u3066\u3082\u3044\u3044\u3067\u3059\u304B).",
        "Menggabungkan dua atau lebih kegiatan berurutan dalam satu kalimat."
      ],
      notes: "Hafalkan lagu/pola akhiran Golongan 1: \u3046\u30FB\u3064\u30FB\u308B \u2192 \u3063\u3066 | \u3080\u30FB\u3076\u30FB\u306C \u2192 \u3093\u3067 | \u304F \u2192 \u3044\u3066 (kecuali \u884C\u304F \u2192 \u884C\u3063\u3066) | \u3050 \u2192 \u3044\u3067 | \u3059 \u2192 \u3057\u3066.",
      commonMistakes: [
        "Mengubah \u3044\u304D\u307E\u3059 (pergi) menjadi \u3044\u3044\u3066; bentuk benar yang merupakan pengecualian adalah \u3044\u3063\u3066.",
        "Lupa bahwa \u304B\u3048\u308A\u307E\u3059 (pulang) dan \u306F\u3044\u308A\u307E\u3059 (masuk) termasuk Golongan 1 (\u304B\u3048\u3063\u3066\u30FB\u306F\u3044\u3063\u3066), bukan Golongan 2."
      ],
      isPublished: true,
      xpReward: 80,
      orderIndex: 1
    },
    {
      levelId: levelMap.get("N4"),
      slug: "n4-bab-2-potensial-dan-keinginan",
      chapterNumber: 2,
      title: "Bentuk Potensial (Bisa) & Keinginan (\u301C\u305F\u3044)",
      japaneseTitle: "\u53EF\u80FD\u5F62\u3068\u5E0C\u671B\u8868\u73FE\u300C\u301C\u305F\u3044\u300D",
      summary: "Menyatakan kemampuan melakukan sesuatu (bentuk potensial & \u3053\u3068\u304C\u3067\u304D\u308B) serta keinginan diri sendiri (\u301C\u305F\u3044) maupun orang ketiga (\u301C\u305F\u304C\u308B).",
      objectives: [
        "Membentuk kata kerja potensial untuk menyatakan kemampuan atau kemungkinan.",
        "Memahami pergeseran partikel \u3092 menjadi \u304C pada kalimat potensial dan \u301C\u305F\u3044.",
        "Membedakan \u301C\u305F\u3044 (keinginan pembicara) dengan \u301C\u305F\u304C\u3063\u3066\u3044\u307E\u3059 (keinginan orang lain)."
      ],
      notes: "Pada bentuk potensial, objek yang biasanya memakai partikel \u3092 lebih alami menggunakan \u304C, misalnya \u306B\u307B\u3093\u3054\u304C\u306F\u306A\u305B\u307E\u3059 (Saya bisa berbicara bahasa Jepang).",
      commonMistakes: [
        "Menggunakan \u301C\u305F\u3044 langsung untuk menyatakan keinginan orang ketiga tanpa keterangan dugaan (Salah: \u305F\u306A\u304B\u3055\u3093\u306F\u3059\u3057\u304C\u305F\u3079\u305F\u3044\u3067\u3059 \u2192 Benar: \u305F\u306A\u304B\u3055\u3093\u306F\u3059\u3057\u304C\u305F\u3079\u305F\u304C\u3063\u3066\u3044\u307E\u3059)."
      ],
      isPublished: true,
      xpReward: 85,
      orderIndex: 2
    },
    {
      levelId: levelMap.get("N3"),
      slug: "n3-bab-1-dugaan-dan-tujuan",
      chapterNumber: 1,
      title: "Pola Tujuan (\u301C\u3088\u3046\u306B) & Dugaan Berbasis Bukti (\u301C\u306F\u305A\u3060)",
      japaneseTitle: "\u76EE\u7684\u300C\u301C\u3088\u3046\u306B\u300D\u3068\u78BA\u4FE1\u300C\u301C\u306F\u305A\u3060\u300D",
      summary: "Membedakan pola tujuan \u305F\u3081\u306B dan \u3088\u3046\u306B, serta menyatakan keyakinan logis menggunakan \u301C\u306F\u305A\u3060 dan \u301C\u306F\u305A\u304C\u306A\u3044.",
      objectives: [
        "Membedakan penggunaan \u305F\u3081\u306B (tindakan terkendali) dan \u3088\u3046\u306B (kondisi/kemampuan potensial).",
        "Menggunakan \u301C\u306F\u305A\u3060 untuk menyampaikan kesimpulan berdasarkan alasan objektif."
      ],
      notes: "Sebelum \u3088\u3046\u306B, gunakan kata kerja non-volisional seperti bentuk potensial (\u8A71\u305B\u308B\u3088\u3046\u306B), bentuk negatif (\u5FD8\u308C\u306A\u3044\u3088\u3046\u306B), atau kata kerja keadaan (\u308F\u304B\u308B\u3088\u3046\u306B).",
      commonMistakes: [
        "Menggunakan \u305F\u3081\u306B setelah bentuk potensial (Salah: \u65E5\u672C\u8A9E\u304C\u8A71\u305B\u308B\u305F\u3081\u306B \u2192 Benar: \u65E5\u672C\u8A9E\u304C\u8A71\u305B\u308B\u3088\u3046\u306B)."
      ],
      isPublished: true,
      xpReward: 100,
      orderIndex: 1
    },
    {
      levelId: levelMap.get("N2"),
      slug: "n2-bab-1-bahasa-formal-berita",
      chapterNumber: 1,
      title: "Struktur Formal & Berita: \u301C\u306B\u4F34\u3063\u3066 dan \u301C\u306B\u95A2\u3057\u3066",
      japaneseTitle: "\u66F8\u304D\u8A00\u8449\u3068\u30CB\u30E5\u30FC\u30B9\u8868\u73FE\u300C\u301C\u306B\u4F34\u3063\u3066\u30FB\u301C\u306B\u95A2\u3057\u3066\u300D",
      summary: "Memahami pola penghubung formal yang sering muncul pada artikel ekonomi, pengumuman perusahaan, dan soal bacaan JLPT N2.",
      objectives: [
        "Menggunakan \u301C\u306B\u4F34\u3063\u3066 untuk menyatakan perubahan kedua yang mengikuti perubahan pertama.",
        "Menggunakan \u301C\u306B\u95A2\u3057\u3066 / \u301C\u306B\u95A2\u3059\u308B sebagai bentuk formal dari \u301C\u306B\u3064\u3044\u3066."
      ],
      notes: "Kedua pola ini banyak digunakan dalam presentasi bisnis, laporan resmi, dan berita NHK.",
      commonMistakes: [
        "Menggunakan \u301C\u306B\u4F34\u3063\u3066 untuk kejadian kecil sehari-hari yang tidak bersifat tren atau perubahan skala besar."
      ],
      isPublished: true,
      xpReward: 120,
      orderIndex: 1
    },
    {
      levelId: levelMap.get("N1"),
      slug: "n1-bab-1-ekspresi-akademis",
      chapterNumber: 1,
      title: "Ekspresi Akademis & Resmi: \u301C\u3056\u308B\u3092\u5F97\u306A\u3044 dan \u301C\u3092\u3082\u3063\u3066",
      japaneseTitle: "\u4E0A\u7D1A\u8868\u73FE\u300C\u301C\u3056\u308B\u3092\u5F97\u306A\u3044\u30FB\u301C\u3092\u3082\u3063\u3066\u300D",
      summary: "Menguasai pola keniscayaan terpaksa (\u301C\u3056\u308B\u3092\u5F97\u306A\u3044) serta penanda batas waktu atau sarana formal (\u301C\u3092\u3082\u3063\u3066).",
      objectives: [
        'Memahami nuansa "mau tidak mau harus..." pada \u301C\u3056\u308B\u3092\u5F97\u306A\u3044.',
        "Membaca pengumuman resmi dan tulisan akademis yang memakai \u301C\u3092\u3082\u3063\u3066."
      ],
      notes: "Perhatikan pengecualian kata kerja \u3059\u308B menjadi \u305B\u3056\u308B\u3092\u5F97\u306A\u3044 (bukan \u3057\u3056\u308B\u3092\u5F97\u306A\u3044).",
      commonMistakes: [
        "Salah mengkonjugasikan \u3059\u308B menjadi \u3057\u3056\u308B\u3092\u5F97\u306A\u3044; bentuk klasik yang benar adalah \u305B\u3056\u308B\u3092\u5F97\u306A\u3044."
      ],
      isPublished: true,
      xpReward: 150,
      orderIndex: 1
    }
  ]).returning();
  const lessonMap = new Map(insertedLessons.map((l) => [l.slug, l.id]));
  await db.insert(lessonSections).values([
    {
      lessonId: lessonMap.get("l0-bab-1-sistem-penulisan"),
      sectionType: "theory",
      title: "Tiga Aksara dalam Bahasa Jepang",
      content: "Bahasa Jepang modern memadukan tiga sistem tulisan sekaligus dalam satu kalimat. Hiragana (\u3072\u3089\u304C\u306A) berfungsi untuk partikel tata bahasa, akhiran kata kerja, dan kosakata asli Jepang. Katakana (\u30AB\u30BF\u30AB\u30CA) dipakai untuk kata serapan asing, nama negara/orang asing, dan onomatope. Kanji (\u6F22\u5B57) mewakili makna inti dari kata benda, kata kerja, dan kata sifat.",
      formula: "Contoh: \u308F\u305F\u3057(Hiragana) \u306F \u30B3\u30FC\u30D2\u30FC(Katakana) \u3092 \u98F2(Kanji)\u307F\u307E\u3059\u3002",
      examples: [
        {
          jp: "\u308F\u305F\u3057\u306F \u30B3\u30FC\u30D2\u30FC\u3092 \u306E\u307F\u307E\u3059\u3002",
          furigana: "\u308F\u305F\u3057\u306F \u30B3\u30FC\u30D2\u30FC\u3092 \u306E\u307F\u307E\u3059\u3002",
          romaji: "Watashi wa koohii o nomimasu.",
          id: "Saya minum kopi."
        },
        {
          jp: "\u306B\u307B\u3093\u3054\u306F \u304A\u3082\u3057\u308D\u3044\u3067\u3059\u3002",
          furigana: "\u306B\u307B\u3093\u3054\u306F \u304A\u3082\u3057\u308D\u3044\u3067\u3059\u3002",
          romaji: "Nihongo wa omoshiroi desu.",
          id: "Bahasa Jepang itu menarik."
        }
      ],
      orderIndex: 1
    },
    {
      lessonId: lessonMap.get("l0-bab-1-sistem-penulisan"),
      sectionType: "grammar",
      title: "Aturan Pelafalan: Vokal Panjang (\u9577\u97F3) & Konsonan Ganda (\u4FC3\u97F3)",
      content: "Setiap huruf kana mewakili satu ketukan (mora). Bunyi panjang (\u9577\u97F3/Chouon) menambah satu ketukan penuh, sedangkan huruf \u3063 kecil (\u4FC3\u97F3/Sokuon) menciptakan jeda singkat sebelum konsonan berikutnya. Ketepatan ketukan langsung menentukan makna kata.",
      formula: "\u304A\u3070\u3055\u3093 (4 ketukan = bibi) \u2260 \u304A\u3070\u3042\u3055\u3093 (5 ketukan = nenek)",
      examples: [
        {
          jp: "\u304D\u3063\u3066 (kitte) \u2014 perangko",
          romaji: "kitte",
          id: "Perangko (ada jeda pada huruf t)"
        },
        {
          jp: "\u304D\u3066 (kite) \u2014 datanglah",
          romaji: "kite",
          id: "Datanglah (tanpa jeda)"
        },
        {
          jp: "\u3068\u3046\u304D\u3087\u3046 (Toukyou)",
          romaji: "Toukyou",
          id: "Tokyo (vokal o panjang di kedua suku kata)"
        }
      ],
      orderIndex: 2
    },
    {
      lessonId: lessonMap.get("l0-bab-2-salam-dan-perkenalan"),
      sectionType: "dialogue",
      title: "Dialog Perkenalan Pertama Kali",
      content: "Berikut percakapan alami saat dua orang baru bertemu di kelas bahasa Jepang. Perhatikan intonasi sopan serta urutan penyampaian nama dan asal.",
      formula: "\u306F\u3058\u3081\u307E\u3057\u3066\u3002[Nama] \u3067\u3059\u3002[Asal] \u304B\u3089 \u304D\u307E\u3057\u305F\u3002\u3069\u3046\u305E \u3088\u308D\u3057\u304F \u304A\u306D\u304C\u3044\u3057\u307E\u3059\u3002",
      examples: [
        {
          speaker: "Rina",
          jp: "\u306F\u3058\u3081\u307E\u3057\u3066\u3002\u30EA\u30CA\u3067\u3059\u3002\u30A4\u30F3\u30C9\u30CD\u30B7\u30A2\u304B\u3089 \u304D\u307E\u3057\u305F\u3002",
          romaji: "Hajimemashite. Rina desu. Indoneshia kara kimashita.",
          id: "Perkenalkan. Saya Rina. Saya datang dari Indonesia."
        },
        {
          speaker: "Rina",
          jp: "\u3069\u3046\u305E \u3088\u308D\u3057\u304F \u304A\u306D\u304C\u3044\u3057\u307E\u3059\u3002",
          romaji: "Douzo yoroshiku onegaishimasu.",
          id: "Senang berkenalan dengan Anda / Mohon bimbingannya."
        },
        {
          speaker: "Tanaka",
          jp: "\u306F\u3058\u3081\u307E\u3057\u3066\u3002\u305F\u306A\u304B\u3067\u3059\u3002\u3053\u3061\u3089\u3053\u305D \u3088\u308D\u3057\u304F \u304A\u306D\u304C\u3044\u3057\u307E\u3059\u3002",
          romaji: "Hajimemashite. Tanaka desu. Kochirakoso yoroshiku onegaishimasu.",
          id: "Perkenalkan. Saya Tanaka. Sama-sama, senang berkenalan dengan Anda."
        }
      ],
      orderIndex: 1
    },
    {
      lessonId: lessonMap.get("n5-bab-1-kalimat-nominal-desu"),
      sectionType: "grammar",
      title: "Pola Kalimat Dasar A \u306F B \u3067\u3059",
      content: "Pola ini digunakan untuk menjelaskan identitas, profesi, kebangsaan, atau status dari topik A. Akhiran \u3067\u3059 memberikan nuansa sopan dan resmi. Untuk bentuk negatif sopan gunakan \u3067\u306F\u3042\u308A\u307E\u305B\u3093 (formal) atau \u3058\u3083\u3042\u308A\u307E\u305B\u3093 (percakapan sehari-hari). Untuk bertanya, cukup tambahkan partikel \u304B di akhir kalimat.",
      formula: "Positif: [Subjek] \u306F [Kata Benda] \u3067\u3059\u3002\nNegatif: [Subjek] \u306F [Kata Benda] \u3067\u306F\u3042\u308A\u307E\u305B\u3093\u3002\nTanya: [Subjek] \u306F [Kata Benda] \u3067\u3059\u304B\u3002",
      examples: [
        {
          jp: "\u308F\u305F\u3057\u306F \u304C\u304F\u305B\u3044\u3067\u3059\u3002",
          furigana: "\u308F\u305F\u3057\u306F \u5B66\u751F(\u304C\u304F\u305B\u3044)\u3067\u3059\u3002",
          romaji: "Watashi wa gakusei desu.",
          id: "Saya adalah seorang pelajar/mahasiswa."
        },
        {
          jp: "\u30B5\u30F3\u30C8\u30B9\u3055\u3093\u306F \u304B\u3044\u3057\u3083\u3044\u3093\u3067\u306F \u3042\u308A\u307E\u305B\u3093\u3002",
          romaji: "Santosu-san wa kaishain dewa arimasen.",
          id: "Saudara Santos bukan karyawan perusahaan."
        },
        {
          jp: "\u3042\u306E\u65B9\u306F \u3069\u306A\u305F\u3067\u3059\u304B\u3002",
          furigana: "\u3042\u306E\u65B9(\u304B\u305F)\u306F \u3069\u306A\u305F\u3067\u3059\u304B\u3002",
          romaji: "Ano kata wa donata desu ka.",
          id: "Orang di sana itu siapa (sopan)?"
        }
      ],
      orderIndex: 1
    },
    {
      lessonId: lessonMap.get("n5-bab-2-kata-kerja-masu"),
      sectionType: "grammar",
      title: "Empat Bentuk Sopan Kata Kerja (\u307E\u3059)",
      content: "Dalam bahasa Jepang, waktu kalimat dibagi menjadi non-lampau (sekarang/kebiasaan/masa depan) dan lampau. Akhiran kata kerja langsung menandai waktu sekaligus apakah kalimat bersifat positif atau negatif.",
      formula: "Non-Lampau (+): \u301C\u307E\u3059 | Non-Lampau (-): \u301C\u307E\u305B\u3093\nLampau (+): \u301C\u307E\u3057\u305F | Lampau (-): \u301C\u307E\u305B\u3093\u3067\u3057\u305F",
      examples: [
        {
          jp: "\u307E\u3044\u306B\u3061 \u306B\u307B\u3093\u3054\u3092 \u3079\u3093\u304D\u3087\u3046\u3057\u307E\u3059\u3002",
          romaji: "Mainichi nihongo o benkyou shimasu.",
          id: "Setiap hari saya belajar bahasa Jepang."
        },
        {
          jp: "\u304D\u306E\u3046 \u30C6\u30CB\u30B9\u3092 \u3057\u307E\u305B\u3093\u3067\u3057\u305F\u3002",
          romaji: "Kinou tenisu o shimasen deshita.",
          id: "Kemarin saya tidak bermain tenis."
        },
        {
          jp: "\u3042\u3055 \u308D\u304F\u3058\u306B \u304A\u304D\u307E\u3057\u305F\u3002",
          romaji: "Asa rokuji ni okimashita.",
          id: "Pagi tadi saya bangun pukul 6."
        }
      ],
      orderIndex: 1
    },
    {
      lessonId: lessonMap.get("n5-bab-3-partikel-tempat-ni-de-e"),
      sectionType: "grammar",
      title: "Perbandingan Partikel \u306B vs \u3067 vs \u3078",
      content: 'Ketiga partikel ini sama-sama bisa diterjemahkan sebagai "di" atau "ke" dalam bahasa Indonesia, namun fungsinya sangat tegas dalam bahasa Jepang. Partikel \u3067 selalu menyertai tempat dilakukannya aktivitas aktif, sedangkan \u306B menandai titik keberadaan pasif atau tujuan akhir.',
      formula: "[Tempat] \u3067 [Aksi aktif]  |  [Tempat] \u306B \u3042\u308A\u307E\u3059\u30FB\u3044\u307E\u3059  |  [Tujuan] \u3078 \u884C\u304D\u307E\u3059",
      examples: [
        {
          jp: "\u3068\u3057\u3087\u304B\u3093\u3067 \u307B\u3093\u3092 \u3088\u307F\u307E\u3059\u3002",
          romaji: "Toshokan de hon o yomimasu.",
          id: "Membaca buku di perpustakaan (aktivitas \u2192 \u3067)."
        },
        {
          jp: "\u3078\u3084\u306B \u306D\u3053\u304C \u3044\u307E\u3059\u3002",
          romaji: "Heya ni neko ga imasu.",
          id: "Di kamar ada kucing (keberadaan \u2192 \u306B)."
        },
        {
          jp: "\u3089\u3044\u306D\u3093 \u306B\u307B\u3093\u3078 \u3044\u304D\u307E\u3059\u3002",
          romaji: "Rainen Nihon e ikimasu.",
          id: "Tahun depan pergi ke Jepang (arah tujuan \u2192 \u3078)."
        }
      ],
      orderIndex: 1
    },
    {
      lessonId: lessonMap.get("n4-bab-1-bentuk-te"),
      sectionType: "grammar",
      title: "Konjugasi & Aplikasi Bentuk \u3066",
      content: "Bentuk \u3066 adalah salah satu bentuk paling serbaguna di bahasa Jepang. Setelah menguasai aturannya, Anda dapat membuat kalimat permintaan sopan (\u301C\u3066\u304F\u3060\u3055\u3044), menceritakan aktivitas yang sedang berlangsung (\u301C\u3066\u3044\u307E\u3059), meminta izin (\u301C\u3066\u3082\u3044\u3044\u3067\u3059\u304B), hingga menghubungkan urutan aksi.",
      formula: "[V-\u3066] \u304F\u3060\u3055\u3044 (Tolong...) | [V-\u3066] \u3044\u307E\u3059 (Sedang...) | [V-\u3066] \u3082 \u3044\u3044\u3067\u3059\u304B (Bolehkah...?)",
      examples: [
        {
          jp: "\u3059\u307F\u307E\u305B\u3093\u304C\u3001\u3082\u3046\u3044\u3061\u3069 \u3044\u3063\u3066 \u304F\u3060\u3055\u3044\u3002",
          romaji: "Sumimasen ga, mou ichido itte kudasai.",
          id: "Maaf, tolong ucapkan sekali lagi."
        },
        {
          jp: "\u3053\u3053\u3067 \u3057\u3083\u3057\u3093\u3092 \u3068\u3063\u3066\u3082 \u3044\u3044\u3067\u3059\u304B\u3002",
          romaji: "Koko de shashin o tottemo ii desu ka.",
          id: "Bolehkah mengambil foto di sini?"
        },
        {
          jp: "\u3042\u3055\u3054\u306F\u3093\u3092 \u305F\u3079\u3066\u3001\u304B\u3044\u3057\u3083\u3078 \u3044\u304D\u307E\u3059\u3002",
          romaji: "Asagohan o tabete, kaisha e ikimasu.",
          id: "Makan sarapan, lalu pergi ke kantor."
        }
      ],
      orderIndex: 1
    },
    {
      lessonId: lessonMap.get("n4-bab-2-potensial-dan-keinginan"),
      sectionType: "grammar",
      title: "Menyatakan Kemampuan dan Keinginan",
      content: 'Untuk menyatakan "bisa melakukan", Golongan 1 mengubah vokal akhiran u menjadi e + \u308B (\u304B\u304F \u2192 \u304B\u3051\u308B), Golongan 2 mengubah \u308B menjadi \u3089\u308C\u308B (\u305F\u3079\u308B \u2192 \u305F\u3079\u3089\u308C\u308B), dan \u3059\u308B menjadi \u3067\u304D\u308B. Untuk keinginan pribadi, sambungkan akar bentuk \u307E\u3059 dengan \u305F\u3044.',
      formula: "Potensial: [Objek] \u304C [V-potensial]  |  Keinginan: [V-\u307E\u3059 stem] + \u305F\u3044\u3067\u3059",
      examples: [
        {
          jp: "\u308F\u305F\u3057\u306F \u304B\u3093\u3058\u304C \u3088\u3081\u307E\u3059\u3002",
          romaji: "Watashi wa kanji ga yomemasu.",
          id: "Saya bisa membaca kanji."
        },
        {
          jp: "\u3044\u3064\u304B \u304D\u3087\u3046\u3068\u3078 \u3044\u304D\u305F\u3044\u3067\u3059\u3002",
          romaji: "Itsuka Kyouto e ikitai desu.",
          id: "Suatu hari nanti saya ingin pergi ke Kyoto."
        }
      ],
      orderIndex: 1
    },
    {
      lessonId: lessonMap.get("n3-bab-1-dugaan-dan-tujuan"),
      sectionType: "grammar",
      title: "Pola \u301C\u3088\u3046\u306B dan \u301C\u306F\u305A\u3060",
      content: "Pola \u301C\u3088\u3046\u306B dipakai saat tujuan berupa keadaan atau kemampuan yang tidak sepenuhnya dikendalikan secara langsung dalam satu aksi. Sementara \u301C\u306F\u305A\u3060 menyatakan keyakinan kuat berdasarkan informasi atau logika yang jelas.",
      formula: "[V-potensial / V-\u306A\u3044] + \u3088\u3046\u306B  |  [Bentuk biasa] + \u306F\u305A\u3060",
      examples: [
        {
          jp: "\u306B\u307B\u3093\u3054\u304C \u3058\u3087\u3046\u305A\u306B \u306F\u306A\u305B\u308B\u3088\u3046\u306B\u3001\u307E\u3044\u306B\u3061 \u308C\u3093\u3057\u3085\u3046\u3057\u3066\u3044\u307E\u3059\u3002",
          romaji: "Nihongo ga jouzu ni hanaseru you ni, mainichi renshuu shite imasu.",
          id: "Agar bisa berbicara bahasa Jepang dengan mahir, saya berlatih setiap hari."
        },
        {
          jp: "\u305F\u306A\u304B\u3055\u3093\u306F \u304D\u306E\u3046 \u3068\u3046\u304D\u3087\u3046\u306B \u3064\u3044\u305F \u306F\u305A\u3067\u3059\u3002",
          romaji: "Tanaka-san wa kinou Toukyou ni tsuita hazu desu.",
          id: "Tanaka seharusnya sudah tiba di Tokyo kemarin."
        }
      ],
      orderIndex: 1
    },
    {
      lessonId: lessonMap.get("n2-bab-1-bahasa-formal-berita"),
      sectionType: "grammar",
      title: "Pola Tulisan Formal \u301C\u306B\u4F34\u3063\u3066 dan \u301C\u306B\u95A2\u3057\u3066",
      content: "Dalam bacaan bisnis dan berita JLPT N2, \u301C\u306B\u4F34\u3063\u3066 (seiring dengan) menghubungkan dua perubahan yang berjalan paralel. Sedangkan \u301C\u306B\u95A2\u3057\u3066 (mengenai/terkait) memberikan kesan jauh lebih formal dibandingkan \u301C\u306B\u3064\u3044\u3066.",
      formula: "[Kata Benda / V-kamus] + \u306B\u4F34\u3063\u3066  |  [Kata Benda] + \u306B\u95A2\u3057\u3066 / \u306B\u95A2\u3059\u308B [KB]",
      examples: [
        {
          jp: "\u3058\u3087\u3046\u307B\u3046\u304E\u3058\u3085\u3064\u306E \u306F\u3063\u3066\u3093\u306B \u3068\u3082\u306A\u3063\u3066\u3001\u306F\u305F\u3089\u304D\u304B\u305F\u3082 \u304B\u308F\u3063\u3066\u304D\u305F\u3002",
          romaji: "Jouhou gijutsu no hatten ni tomonatte, hatarakikata mo kawatte kita.",
          id: "Seiring perkembangan teknologi informasi, cara bekerja pun ikut berubah."
        },
        {
          jp: "\u3042\u305F\u3089\u3057\u3044 \u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u306B \u304B\u3093\u3057\u3066\u3001\u304B\u3044\u304E\u3092 \u304A\u3053\u306A\u3044\u307E\u3059\u3002",
          romaji: "Atarashii purojekuto ni kanshite, kaigi o okonaimasu.",
          id: "Kami akan mengadakan rapat mengenai proyek baru."
        }
      ],
      orderIndex: 1
    },
    {
      lessonId: lessonMap.get("n1-bab-1-ekspresi-akademis"),
      sectionType: "grammar",
      title: "Nuansa Formal Tingkat N1",
      content: "\u301C\u3056\u308B\u3092\u5F97\u306A\u3044 menyatakan bahwa meskipun pembicara tidak menginginkannya, situasi memaksa tindakan tersebut harus diambil. Sementara \u301C\u3092\u3082\u3063\u3066 digunakan dalam pengumuman resmi untuk menandai batas waktu penutupan atau sarana formal.",
      formula: "[V-\u306A\u3044 stem] + \u3056\u308B\u3092\u5F97\u306A\u3044 (\u3059\u308B \u2192 \u305B\u3056\u308B\u3092\u5F97\u306A\u3044)  |  [Kata Benda] + \u3092\u3082\u3063\u3066",
      examples: [
        {
          jp: "\u305F\u3044\u3075\u3046\u306E\u305F\u3081\u3001\u30A4\u30D9\u30F3\u30C8\u306F \u3061\u3085\u3046\u3057 \u305B\u3056\u308B\u3092\u3048\u306A\u3044\u3002",
          romaji: "Taifuu no tame, ibento wa chuushi sezaru o enai.",
          id: "Karena topan, acara mau tidak mau harus dibatalkan."
        },
        {
          jp: "\u307B\u3093\u3058\u3064\u3092 \u3082\u3063\u3066\u3001\u3046\u3051\u3064\u3051\u3092 \u3057\u3085\u3046\u308A\u3087\u3046\u3044\u305F\u3057\u307E\u3059\u3002",
          romaji: "Honjitsu o motte, uketsuke o shuuryou itashimasu.",
          id: "Terhitung hari ini, pendaftaran resmi ditutup."
        }
      ],
      orderIndex: 1
    }
  ]);
  const insertedVocabs = await db.insert(vocabularies).values([
    {
      levelCode: "L0",
      lessonId: lessonMap.get("l0-bab-2-salam-dan-perkenalan"),
      japanese: "\u304A\u306F\u3088\u3046\u3054\u3056\u3044\u307E\u3059",
      kanji: null,
      hiragana: "\u304A\u306F\u3088\u3046\u3054\u3056\u3044\u307E\u3059",
      katakana: null,
      romaji: "ohayou gozaimasu",
      meaningId: "Selamat pagi (sopan)",
      category: "Perkenalan",
      partOfSpeech: "Ungkapan",
      exampleJp: "\u305B\u3093\u305B\u3044\u3001\u304A\u306F\u3088\u3046\u3054\u3056\u3044\u307E\u3059\u3002",
      exampleRomaji: "Sensei, ohayou gozaimasu.",
      exampleId: "Selamat pagi, Guru.",
      audioText: "\u304A\u306F\u3088\u3046\u3054\u3056\u3044\u307E\u3059"
    },
    {
      levelCode: "L0",
      lessonId: lessonMap.get("l0-bab-2-salam-dan-perkenalan"),
      japanese: "\u3042\u308A\u304C\u3068\u3046\u3054\u3056\u3044\u307E\u3059",
      kanji: null,
      hiragana: "\u3042\u308A\u304C\u3068\u3046\u3054\u3056\u3044\u307E\u3059",
      katakana: null,
      romaji: "arigatou gozaimasu",
      meaningId: "Terima kasih banyak (sopan)",
      category: "Perkenalan",
      partOfSpeech: "Ungkapan",
      exampleJp: "\u3066\u3064\u3060\u3063\u3066\u304F\u308C\u3066 \u3042\u308A\u304C\u3068\u3046\u3054\u3056\u3044\u307E\u3059\u3002",
      exampleRomaji: "Tetsudatte kurete arigatou gozaimasu.",
      exampleId: "Terima kasih banyak sudah membantu.",
      audioText: "\u3042\u308A\u304C\u3068\u3046\u3054\u3056\u3044\u307E\u3059"
    },
    {
      levelCode: "L0",
      lessonId: lessonMap.get("l0-bab-2-salam-dan-perkenalan"),
      japanese: "\u3059\u307F\u307E\u305B\u3093",
      kanji: null,
      hiragana: "\u3059\u307F\u307E\u305B\u3093",
      katakana: null,
      romaji: "sumimasen",
      meaningId: "Permisi / Maaf",
      category: "Perkenalan",
      partOfSpeech: "Ungkapan",
      exampleJp: "\u3059\u307F\u307E\u305B\u3093\u3001\u3048\u304D\u306F \u3069\u3053\u3067\u3059\u304B\u3002",
      exampleRomaji: "Sumimasen, eki wa doko desu ka.",
      exampleId: "Permisi, di manakah stasiun?",
      audioText: "\u3059\u307F\u307E\u305B\u3093"
    },
    {
      levelCode: "N5",
      lessonId: lessonMap.get("n5-bab-1-kalimat-nominal-desu"),
      japanese: "\u5B66\u751F",
      kanji: "\u5B66\u751F",
      hiragana: "\u304C\u304F\u305B\u3044",
      katakana: null,
      romaji: "gakusei",
      meaningId: "Pelajar / Mahasiswa",
      category: "Sekolah",
      partOfSpeech: "Kata Benda",
      exampleJp: "\u308F\u305F\u3057\u306F \u3060\u3044\u304C\u304F\u306E \u304C\u304F\u305B\u3044\u3067\u3059\u3002",
      exampleRomaji: "Watashi wa daigaku no gakusei desu.",
      exampleId: "Saya adalah mahasiswa universitas.",
      audioText: "\u304C\u304F\u305B\u3044"
    },
    {
      levelCode: "N5",
      lessonId: lessonMap.get("n5-bab-1-kalimat-nominal-desu"),
      japanese: "\u5148\u751F",
      kanji: "\u5148\u751F",
      hiragana: "\u305B\u3093\u305B\u3044",
      katakana: null,
      romaji: "sensei",
      meaningId: "Guru / Dosen / Dokter",
      category: "Sekolah",
      partOfSpeech: "Kata Benda",
      exampleJp: "\u3084\u307E\u3060\u305B\u3093\u305B\u3044\u306F \u3084\u3055\u3057\u3044\u3067\u3059\u3002",
      exampleRomaji: "Yamada-sensei wa yasashii desu.",
      exampleId: "Guru Yamada ramah.",
      audioText: "\u305B\u3093\u305B\u3044"
    },
    {
      levelCode: "N5",
      lessonId: lessonMap.get("n5-bab-1-kalimat-nominal-desu"),
      japanese: "\u4F1A\u793E\u54E1",
      kanji: "\u4F1A\u793E\u54E1",
      hiragana: "\u304B\u3044\u3057\u3083\u3044\u3093",
      katakana: null,
      romaji: "kaishain",
      meaningId: "Karyawan perusahaan",
      category: "Pekerjaan",
      partOfSpeech: "Kata Benda",
      exampleJp: "\u3042\u306B\u306F \u3068\u3046\u304D\u3087\u3046\u306E \u304B\u3044\u3057\u3083\u3044\u3093\u3067\u3059\u3002",
      exampleRomaji: "Ani wa Toukyou no kaishain desu.",
      exampleId: "Kakak laki-laki saya karyawan perusahaan di Tokyo.",
      audioText: "\u304B\u3044\u3057\u3083\u3044\u3093"
    },
    {
      levelCode: "N5",
      lessonId: lessonMap.get("n5-bab-2-kata-kerja-masu"),
      japanese: "\u98DF\u3079\u307E\u3059",
      kanji: "\u98DF\u3079\u307E\u3059",
      hiragana: "\u305F\u3079\u307E\u3059",
      katakana: null,
      romaji: "tabemasu",
      meaningId: "Makan",
      category: "Makanan",
      partOfSpeech: "Kata Kerja",
      exampleJp: "\u3042\u3055\u3054\u306F\u3093\u306B \u30D1\u30F3\u3092 \u305F\u3079\u307E\u3059\u3002",
      exampleRomaji: "Asagohan ni pan o tabemasu.",
      exampleId: "Saya makan roti untuk sarapan.",
      audioText: "\u305F\u3079\u307E\u3059"
    },
    {
      levelCode: "N5",
      lessonId: lessonMap.get("n5-bab-2-kata-kerja-masu"),
      japanese: "\u98F2\u307F\u307E\u3059",
      kanji: "\u98F2\u307F\u307E\u3059",
      hiragana: "\u306E\u307F\u307E\u3059",
      katakana: null,
      romaji: "nomimasu",
      meaningId: "Minum",
      category: "Makanan",
      partOfSpeech: "Kata Kerja",
      exampleJp: "\u307E\u3044\u3042\u3055 \u304A\u3061\u3083\u3092 \u306E\u307F\u307E\u3059\u3002",
      exampleRomaji: "Maiasa ocha o nomimasu.",
      exampleId: "Setiap pagi saya minum teh hijau.",
      audioText: "\u306E\u307F\u307E\u3059"
    },
    {
      levelCode: "N5",
      lessonId: lessonMap.get("n5-bab-3-partikel-tempat-ni-de-e"),
      japanese: "\u96FB\u8ECA",
      kanji: "\u96FB\u8ECA",
      hiragana: "\u3067\u3093\u3057\u3083",
      katakana: null,
      romaji: "densha",
      meaningId: "Kereta listrik",
      category: "Transportasi",
      partOfSpeech: "Kata Benda",
      exampleJp: "\u3067\u3093\u3057\u3083\u3067 \u304B\u3044\u3057\u3083\u3078 \u3044\u304D\u307E\u3059\u3002",
      exampleRomaji: "Densha de kaisha e ikimasu.",
      exampleId: "Pergi ke kantor naik kereta listrik.",
      audioText: "\u3067\u3093\u3057\u3083"
    },
    {
      levelCode: "N5",
      lessonId: lessonMap.get("n5-bab-3-partikel-tempat-ni-de-e"),
      japanese: "\u99C5",
      kanji: "\u99C5",
      hiragana: "\u3048\u304D",
      katakana: null,
      romaji: "eki",
      meaningId: "Stasiun",
      category: "Tempat",
      partOfSpeech: "Kata Benda",
      exampleJp: "\u3048\u304D\u306E \u307E\u3048\u3067 \u3068\u3082\u3060\u3061\u306B \u3042\u3044\u307E\u3059\u3002",
      exampleRomaji: "Eki no mae de tomodachi ni aimasu.",
      exampleId: "Bertemu teman di depan stasiun.",
      audioText: "\u3048\u304D"
    },
    {
      levelCode: "N5",
      lessonId: lessonMap.get("n5-bab-3-partikel-tempat-ni-de-e"),
      japanese: "\u56F3\u66F8\u9928",
      kanji: "\u56F3\u66F8\u9928",
      hiragana: "\u3068\u3057\u3087\u304B\u3093",
      katakana: null,
      romaji: "toshokan",
      meaningId: "Perpustakaan",
      category: "Tempat",
      partOfSpeech: "Kata Benda",
      exampleJp: "\u3068\u3057\u3087\u304B\u3093\u3067 \u3057\u305A\u304B\u306B \u3079\u3093\u304D\u3087\u3046\u3057\u307E\u3059\u3002",
      exampleRomaji: "Toshokan de shizuka ni benkyou shimasu.",
      exampleId: "Belajar dengan tenang di perpustakaan.",
      audioText: "\u3068\u3057\u3087\u304B\u3093"
    },
    {
      levelCode: "N5",
      lessonId: null,
      japanese: "\u5BB6\u65CF",
      kanji: "\u5BB6\u65CF",
      hiragana: "\u304B\u305E\u304F",
      katakana: null,
      romaji: "kazoku",
      meaningId: "Keluarga",
      category: "Keluarga",
      partOfSpeech: "Kata Benda",
      exampleJp: "\u304B\u305E\u304F\u306F \u3088\u306B\u3093\u3067\u3059\u3002",
      exampleRomaji: "Kazoku wa yonin desu.",
      exampleId: "Keluarga saya beranggotakan empat orang.",
      audioText: "\u304B\u305E\u304F"
    },
    {
      levelCode: "N5",
      lessonId: null,
      japanese: "\u6642\u9593",
      kanji: "\u6642\u9593",
      hiragana: "\u3058\u304B\u3093",
      katakana: null,
      romaji: "jikan",
      meaningId: "Waktu / Jam (durasi)",
      category: "Waktu",
      partOfSpeech: "Kata Benda",
      exampleJp: "\u307E\u3044\u306B\u3061 \u3044\u3061\u3058\u304B\u3093 \u3079\u3093\u304D\u3087\u3046\u3057\u307E\u3059\u3002",
      exampleRomaji: "Mainichi ichijikan benkyou shimasu.",
      exampleId: "Setiap hari saya belajar satu jam.",
      audioText: "\u3058\u304B\u3093"
    },
    {
      levelCode: "N5",
      lessonId: null,
      japanese: "\u30B3\u30FC\u30D2\u30FC",
      kanji: null,
      hiragana: "\u3053\u30FC\u3072\u30FC",
      katakana: "\u30B3\u30FC\u30D2\u30FC",
      romaji: "koohii",
      meaningId: "Kopi",
      category: "Makanan",
      partOfSpeech: "Kata Benda",
      exampleJp: "\u3042\u3064\u3044 \u30B3\u30FC\u30D2\u30FC\u3092 \u304F\u3060\u3055\u3044\u3002",
      exampleRomaji: "Atsui koohii o kudasai.",
      exampleId: "Tolong kopi panas.",
      audioText: "\u30B3\u30FC\u30D2\u30FC"
    },
    {
      levelCode: "N5",
      lessonId: null,
      japanese: "\u75C5\u9662",
      kanji: "\u75C5\u9662",
      hiragana: "\u3073\u3087\u3046\u3044\u3093",
      katakana: null,
      romaji: "byouin",
      meaningId: "Rumah sakit",
      category: "Kesehatan",
      partOfSpeech: "Kata Benda",
      exampleJp: "\u306D\u3064\u304C \u3042\u308B\u306E\u3067\u3001\u3073\u3087\u3046\u3044\u3093\u3078 \u3044\u304D\u307E\u3059\u3002",
      exampleRomaji: "Netsu ga aru node, byouin e ikimasu.",
      exampleId: "Karena demam, saya pergi ke rumah sakit.",
      audioText: "\u3073\u3087\u3046\u3044\u3093"
    },
    {
      levelCode: "N5",
      lessonId: null,
      japanese: "\u8CB7\u3044\u7269",
      kanji: "\u8CB7\u3044\u7269",
      hiragana: "\u304B\u3044\u3082\u306E",
      katakana: null,
      romaji: "kaimono",
      meaningId: "Belanja",
      category: "Belanja",
      partOfSpeech: "Kata Benda",
      exampleJp: "\u3057\u3085\u3046\u307E\u3064\u306B \u30B9\u30FC\u30D1\u30FC\u3067 \u304B\u3044\u3082\u306E\u3092 \u3057\u307E\u3059\u3002",
      exampleRomaji: "Shuumatsu ni suupaa de kaimono o shimasu.",
      exampleId: "Di akhir pekan saya berbelanja di supermarket.",
      audioText: "\u304B\u3044\u3082\u306E"
    },
    {
      levelCode: "N4",
      lessonId: lessonMap.get("n4-bab-1-bentuk-te"),
      japanese: "\u7D04\u675F",
      kanji: "\u7D04\u675F",
      hiragana: "\u3084\u304F\u305D\u304F",
      katakana: null,
      romaji: "yakusoku",
      meaningId: "Janji",
      category: "Sosial",
      partOfSpeech: "Kata Benda",
      exampleJp: "\u3068\u3082\u3060\u3061\u3068\u306E \u3084\u304F\u305D\u304F\u3092 \u307E\u3082\u308A\u307E\u3059\u3002",
      exampleRomaji: "Tomodachi to no yakusoku o mamorimasu.",
      exampleId: "Menepati janji dengan teman.",
      audioText: "\u3084\u304F\u305D\u304F"
    },
    {
      levelCode: "N4",
      lessonId: lessonMap.get("n4-bab-1-bentuk-te"),
      japanese: "\u6E96\u5099",
      kanji: "\u6E96\u5099",
      hiragana: "\u3058\u3085\u3093\u3073",
      katakana: null,
      romaji: "junbi",
      meaningId: "Persiapan",
      category: "Aktivitas Sehari-hari",
      partOfSpeech: "Kata Benda / Suru",
      exampleJp: "\u308A\u3087\u3053\u3046\u306E \u3058\u3085\u3093\u3073\u3092 \u3057\u3066\u3044\u307E\u3059\u3002",
      exampleRomaji: "Ryokou no junbi o shite imasu.",
      exampleId: "Sedang melakukan persiapan perjalanan.",
      audioText: "\u3058\u3085\u3093\u3073"
    },
    {
      levelCode: "N4",
      lessonId: lessonMap.get("n4-bab-2-potensial-dan-keinginan"),
      japanese: "\u7D4C\u9A13",
      kanji: "\u7D4C\u9A13",
      hiragana: "\u3051\u3044\u3051\u3093",
      katakana: null,
      romaji: "keiken",
      meaningId: "Pengalaman",
      category: "Pekerjaan",
      partOfSpeech: "Kata Benda / Suru",
      exampleJp: "\u306B\u307B\u3093\u306E \u304B\u3044\u3057\u3083\u3067 \u306F\u305F\u3089\u3044\u305F \u3051\u3044\u3051\u3093\u304C \u3042\u308A\u307E\u3059\u3002",
      exampleRomaji: "Nihon no kaisha de hataraita keiken ga arimasu.",
      exampleId: "Saya memiliki pengalaman bekerja di perusahaan Jepang.",
      audioText: "\u3051\u3044\u3051\u3093"
    },
    {
      levelCode: "N4",
      lessonId: null,
      japanese: "\u5B63\u7BC0",
      kanji: "\u5B63\u7BC0",
      hiragana: "\u304D\u305B\u3064",
      katakana: null,
      romaji: "kisetsu",
      meaningId: "Musim",
      category: "Alam",
      partOfSpeech: "Kata Benda",
      exampleJp: "\u306B\u307B\u3093\u306B\u306F \u3088\u3063\u3064\u306E \u304D\u305B\u3064\u304C \u3042\u308A\u307E\u3059\u3002",
      exampleRomaji: "Nihon ni wa yottsu no kisetsu ga arimasu.",
      exampleId: "Di Jepang terdapat empat musim.",
      audioText: "\u304D\u305B\u3064"
    },
    {
      levelCode: "N3",
      lessonId: lessonMap.get("n3-bab-1-dugaan-dan-tujuan"),
      japanese: "\u76EE\u6A19",
      kanji: "\u76EE\u6A19",
      hiragana: "\u3082\u304F\u3072\u3087\u3046",
      katakana: null,
      romaji: "mokuhyou",
      meaningId: "Target / Tujuan",
      category: "Pekerjaan",
      partOfSpeech: "Kata Benda",
      exampleJp: "\u3053\u3068\u3057\u306E \u3082\u304F\u3072\u3087\u3046\u306F JLPT N3\u306B \u3054\u3046\u304B\u304F\u3059\u308B\u3053\u3068\u3067\u3059\u3002",
      exampleRomaji: "Kotoshi no mokuhyou wa JLPT N3 ni goukaku suru koto desu.",
      exampleId: "Target tahun ini adalah lulus JLPT N3.",
      audioText: "\u3082\u304F\u3072\u3087\u3046"
    },
    {
      levelCode: "N3",
      lessonId: null,
      japanese: "\u74B0\u5883",
      kanji: "\u74B0\u5883",
      hiragana: "\u304B\u3093\u304D\u3087\u3046",
      katakana: null,
      romaji: "kankyou",
      meaningId: "Lingkungan",
      category: "Alam",
      partOfSpeech: "Kata Benda",
      exampleJp: "\u3057\u305C\u3093 \u304B\u3093\u304D\u3087\u3046\u3092 \u307E\u3082\u308B\u3053\u3068\u304C \u305F\u3044\u305B\u3064\u3067\u3059\u3002",
      exampleRomaji: "Shizen kankyou o mamoru koto ga taisetsu desu.",
      exampleId: "Menjaga lingkungan alam adalah hal yang penting.",
      audioText: "\u304B\u3093\u304D\u3087\u3046"
    },
    {
      levelCode: "N2",
      lessonId: lessonMap.get("n2-bab-1-bahasa-formal-berita"),
      japanese: "\u6539\u5584",
      kanji: "\u6539\u5584",
      hiragana: "\u304B\u3044\u305C\u3093",
      katakana: null,
      romaji: "kaizen",
      meaningId: "Perbaikan berkelanjutan",
      category: "Bisnis",
      partOfSpeech: "Kata Benda / Suru",
      exampleJp: "\u304E\u3087\u3046\u3080\u306E \u3053\u3046\u308A\u3064\u3092 \u304B\u3044\u305C\u3093\u3059\u308B\u3002",
      exampleRomaji: "Gyoumu no kouritsu o kaizen suru.",
      exampleId: "Meningkatkan/memperbaiki efisiensi kerja.",
      audioText: "\u304B\u3044\u305C\u3093"
    },
    {
      levelCode: "N1",
      lessonId: lessonMap.get("n1-bab-1-ekspresi-akademis"),
      japanese: "\u628A\u63E1",
      kanji: "\u628A\u63E1",
      hiragana: "\u306F\u3042\u304F",
      katakana: null,
      romaji: "haaku",
      meaningId: "Pemahaman menyeluruh / penguasaan situasi",
      category: "Bisnis",
      partOfSpeech: "Kata Benda / Suru",
      exampleJp: "\u3052\u3093\u3058\u3087\u3046\u3092 \u305B\u3044\u304B\u304F\u306B \u306F\u3042\u304F\u3059\u308B \u3072\u3064\u3088\u3046\u304C\u3042\u308B\u3002",
      exampleRomaji: "Genjou o seikaku ni haaku suru hitsuyou ga aru.",
      exampleId: "Perlu memahami situasi saat ini secara akurat.",
      audioText: "\u306F\u3042\u304F"
    }
  ]).returning();
  const insertedKanji = await db.insert(kanji).values([
    {
      character: "\u65E5",
      meaningId: "Matahari, Hari, Jepang",
      onyomi: "\u30CB\u30C1, \u30B8\u30C4",
      kunyomi: "\u3072, -\u3073, -\u304B",
      strokeCount: 4,
      strokeOrderHint: "1. Garis vertikal kiri \u2192 2. Atas & kanan \u2192 3. Garis tengah horizontal \u2192 4. Tutup bawah.",
      radical: "\u65E5 (Matahari)",
      levelCode: "N5",
      exampleWords: [
        { word: "\u65E5\u672C", reading: "\u306B\u307B\u3093", romaji: "nihon", meaning: "Jepang" },
        { word: "\u6BCE\u65E5", reading: "\u307E\u3044\u306B\u3061", romaji: "mainichi", meaning: "Setiap hari" },
        { word: "\u65E5\u66DC\u65E5", reading: "\u306B\u3061\u3088\u3046\u3073", romaji: "nichiyoubi", meaning: "Hari Minggu" }
      ],
      exampleSentenceJp: "\u6BCE\u65E5 \u65E5\u672C\u8A9E\u3092 \u52C9\u5F37\u3057\u307E\u3059\u3002",
      exampleSentenceRomaji: "Mainichi nihongo o benkyou shimasu.",
      exampleSentenceId: "Setiap hari belajar bahasa Jepang."
    },
    {
      character: "\u672C",
      meaningId: "Buku, Asal, Pokok",
      onyomi: "\u30DB\u30F3",
      kunyomi: "\u3082\u3068",
      strokeCount: 5,
      strokeOrderHint: "Tulis kanji \u6728 (pohon) 4 goresan terlebih dahulu, lalu tambahkan 1 garis pendek horizontal di pangkal batang.",
      radical: "\u6728 (Pohon)",
      levelCode: "N5",
      exampleWords: [
        { word: "\u672C", reading: "\u307B\u3093", romaji: "hon", meaning: "Buku" },
        { word: "\u672C\u5C4B", reading: "\u307B\u3093\u3084", romaji: "honya", meaning: "Toko buku" }
      ],
      exampleSentenceJp: "\u3053\u306E\u672C\u306F \u3068\u3066\u3082 \u304A\u3082\u3057\u308D\u3044\u3067\u3059\u3002",
      exampleSentenceRomaji: "Kono hon wa totemo omoshiroi desu.",
      exampleSentenceId: "Buku ini sangat menarik."
    },
    {
      character: "\u4EBA",
      meaningId: "Orang, Manusia",
      onyomi: "\u30B8\u30F3, \u30CB\u30F3",
      kunyomi: "\u3072\u3068",
      strokeCount: 2,
      strokeOrderHint: "1. Goresan melengkung dari atas ke kiri bawah \u2192 2. Goresan menopang dari tengah ke kanan bawah.",
      radical: "\u4EBA (Orang)",
      levelCode: "N5",
      exampleWords: [
        { word: "\u65E5\u672C\u4EBA", reading: "\u306B\u307B\u3093\u3058\u3093", romaji: "nihonjin", meaning: "Orang Jepang" },
        { word: "\u4E00\u4EBA", reading: "\u3072\u3068\u308A", romaji: "hitori", meaning: "Satu orang / sendirian" }
      ],
      exampleSentenceJp: "\u3042\u306E\u4EBA\u306F \u308F\u305F\u3057\u306E \u53CB\u3060\u3061\u3067\u3059\u3002",
      exampleSentenceRomaji: "Ano hito wa watashi no tomodachi desu.",
      exampleSentenceId: "Orang itu adalah teman saya."
    },
    {
      character: "\u5B66",
      meaningId: "Belajar, Ilmu",
      onyomi: "\u30AC\u30AF",
      kunyomi: "\u307E\u306A(\u3076)",
      strokeCount: 8,
      strokeOrderHint: "1-3. Tiga titik atas \u2192 4-5. Atap \u2192 6-8. Kanji \u5B50 (anak) di bawah atap.",
      radical: "\u5B50 (Anak)",
      levelCode: "N5",
      exampleWords: [
        { word: "\u5B66\u751F", reading: "\u304C\u304F\u305B\u3044", romaji: "gakusei", meaning: "Pelajar / mahasiswa" },
        { word: "\u5927\u5B66", reading: "\u3060\u3044\u304C\u304F", romaji: "daigaku", meaning: "Universitas" }
      ],
      exampleSentenceJp: "\u5927\u5B66\u3067 \u7D4C\u6E08\u3092 \u5B66\u3093\u3067\u3044\u307E\u3059\u3002",
      exampleSentenceRomaji: "Daigaku de keizai o manande imasu.",
      exampleSentenceId: "Saya belajar ekonomi di universitas."
    },
    {
      character: "\u751F",
      meaningId: "Hidup, Lahir, Mentah",
      onyomi: "\u30BB\u30A4, \u30B7\u30E7\u30A6",
      kunyomi: "\u3044(\u304D\u308B), \u3046(\u307E\u308C\u308B), \u306A\u307E",
      strokeCount: 5,
      strokeOrderHint: "1. Garis miring kiri atas \u2192 2. Horizontal atas \u2192 3. Vertikal tengah \u2192 4. Horizontal tengah \u2192 5. Horizontal dasar terpanjang.",
      radical: "\u751F (Hidup)",
      levelCode: "N5",
      exampleWords: [
        { word: "\u5148\u751F", reading: "\u305B\u3093\u305B\u3044", romaji: "sensei", meaning: "Guru" },
        { word: "\u751F\u6D3B", reading: "\u305B\u3044\u304B\u3064", romaji: "seikatsu", meaning: "Kehidupan sehari-hari" }
      ],
      exampleSentenceJp: "\u65E5\u672C\u3067\u306E \u751F\u6D3B\u306B \u6163\u308C\u307E\u3057\u305F\u3002",
      exampleSentenceRomaji: "Nihon de no seikatsu ni naremashita.",
      exampleSentenceId: "Saya sudah terbiasa dengan kehidupan di Jepang."
    },
    {
      character: "\u98DF",
      meaningId: "Makan, Makanan",
      onyomi: "\u30B7\u30E7\u30AF",
      kunyomi: "\u305F(\u3079\u308B), \u304F(\u3046)",
      strokeCount: 9,
      strokeOrderHint: "1-2. Atap \u4EBA \u2192 3. Titik atas \u2192 4-6. Kotak tengah \u2192 7. Garis vertikal berkait kiri \u2192 8-9. Dua goresan penutup kanan.",
      radical: "\u98DF (Makan)",
      levelCode: "N5",
      exampleWords: [
        { word: "\u98DF\u3079\u308B", reading: "\u305F\u3079\u308B", romaji: "taberu", meaning: "Makan" },
        { word: "\u98DF\u4E8B", reading: "\u3057\u3087\u304F\u3058", romaji: "shokuji", meaning: "Santapan / makan bersama" }
      ],
      exampleSentenceJp: "\u307F\u3093\u306A\u3067 \u98DF\u4E8B\u3092 \u3057\u307E\u3057\u3087\u3046\u3002",
      exampleSentenceRomaji: "Minna de shokuji o shimashou.",
      exampleSentenceId: "Mari makan bersama semuanya."
    },
    {
      character: "\u884C",
      meaningId: "Pergi, Baris, Melaksanakan",
      onyomi: "\u30B3\u30A6, \u30AE\u30E7\u30A6",
      kunyomi: "\u3044(\u304F), \u304A\u3053\u306A(\u3046)",
      strokeCount: 6,
      strokeOrderHint: "Sisi kiri \u5F73 (3 goresan langkah kaki) lalu sisi kanan \u4E8D (2 garis horizontal + 1 vertikal berkait).",
      radical: "\u884C (Berjalan)",
      levelCode: "N5",
      exampleWords: [
        { word: "\u884C\u304F", reading: "\u3044\u304F", romaji: "iku", meaning: "Pergi" },
        { word: "\u65C5\u884C", reading: "\u308A\u3087\u3053\u3046", romaji: "ryokou", meaning: "Wisata / perjalanan" }
      ],
      exampleSentenceJp: "\u6765\u6708 \u4EAC\u90FD\u3078 \u65C5\u884C\u306B \u884C\u304D\u307E\u3059\u3002",
      exampleSentenceRomaji: "Raigetsu Kyouto e ryokou ni ikimasu.",
      exampleSentenceId: "Bulan depan pergi berwisata ke Kyoto."
    },
    {
      character: "\u8A9E",
      meaningId: "Bahasa, Kata",
      onyomi: "\u30B4",
      kunyomi: "\u304B\u305F(\u308B)",
      strokeCount: 14,
      strokeOrderHint: "Kiri: radikal \u8A00 (7 goresan ucapan). Kanan atas: \u4E94 (lima), kanan bawah: \u53E3 (mulut).",
      radical: "\u8A00 (Ucapan)",
      levelCode: "N5",
      exampleWords: [
        { word: "\u65E5\u672C\u8A9E", reading: "\u306B\u307B\u3093\u3054", romaji: "nihongo", meaning: "Bahasa Jepang" },
        { word: "\u5916\u56FD\u8A9E", reading: "\u304C\u3044\u3053\u304F\u3054", romaji: "gaikokugo", meaning: "Bahasa asing" }
      ],
      exampleSentenceJp: "\u65E5\u672C\u8A9E\u306E \u767A\u97F3\u306F \u304D\u308C\u3044\u3067\u3059\u3002",
      exampleSentenceRomaji: "Nihongo no hatsuon wa kirei desu.",
      exampleSentenceId: "Pelafalan bahasa Jepang itu indah."
    },
    {
      character: "\u99C5",
      meaningId: "Stasiun",
      onyomi: "\u30A8\u30AD",
      kunyomi: "-",
      strokeCount: 14,
      strokeOrderHint: "Kiri: radikal \u99AC (kuda, 10 goresan). Kanan: \u5C3A (4 goresan).",
      radical: "\u99AC (Kuda)",
      levelCode: "N4",
      exampleWords: [
        { word: "\u99C5\u524D", reading: "\u3048\u304D\u307E\u3048", romaji: "ekimae", meaning: "Depan stasiun" },
        { word: "\u6771\u4EAC\u99C5", reading: "\u3068\u3046\u304D\u3087\u3046\u3048\u304D", romaji: "toukyou-eki", meaning: "Stasiun Tokyo" }
      ],
      exampleSentenceJp: "\u99C5\u306E \u8FD1\u304F\u306B \u30AB\u30D5\u30A7\u304C \u3042\u308A\u307E\u3059\u3002",
      exampleSentenceRomaji: "Eki no chikaku ni kafe ga arimasu.",
      exampleSentenceId: "Di dekat stasiun ada kafe."
    },
    {
      character: "\u50CD",
      meaningId: "Bekerja",
      onyomi: "\u30C9\u30A6",
      kunyomi: "\u306F\u305F\u3089(\u304F)",
      strokeCount: 13,
      strokeOrderHint: "Kiri: \u4EBB(orang) + tengah: \u91CD (berat) + kanan: \u529B (tenaga). Orang yang menggerakkan tenaga = bekerja.",
      radical: "\u4EBB (Orang)",
      levelCode: "N4",
      exampleWords: [
        { word: "\u50CD\u304F", reading: "\u306F\u305F\u3089\u304F", romaji: "hataraku", meaning: "Bekerja" },
        { word: "\u52B4\u50CD", reading: "\u308D\u3046\u3069\u3046", romaji: "roudou", meaning: "Tenaga kerja" }
      ],
      exampleSentenceJp: "\u5C06\u6765 \u65E5\u672C\u3067 \u50CD\u304D\u305F\u3044\u3067\u3059\u3002",
      exampleSentenceRomaji: "Shourai Nihon de hatarakitai desu.",
      exampleSentenceId: "Di masa depan saya ingin bekerja di Jepang."
    },
    {
      character: "\u7D4C",
      meaningId: "Melewati, Pengalaman, Ekonomi",
      onyomi: "\u30B1\u30A4, \u30AD\u30E7\u30A6",
      kunyomi: "\u3078(\u308B)",
      strokeCount: 11,
      strokeOrderHint: "Kiri: \u7CF8 (benang, 6 goresan). Kanan: \u53C8 di atas \u571F (5 goresan).",
      radical: "\u7CF8 (Benang)",
      levelCode: "N3",
      exampleWords: [
        { word: "\u7D4C\u9A13", reading: "\u3051\u3044\u3051\u3093", romaji: "keiken", meaning: "Pengalaman" },
        { word: "\u7D4C\u6E08", reading: "\u3051\u3044\u3056\u3044", romaji: "keizai", meaning: "Ekonomi" }
      ],
      exampleSentenceJp: "\u3044\u3044 \u7D4C\u9A13\u3092 \u3057\u307E\u3057\u305F\u3002",
      exampleSentenceRomaji: "Ii keiken o shimashita.",
      exampleSentenceId: "Saya mendapatkan pengalaman yang baik."
    },
    {
      character: "\u6539",
      meaningId: "Mengubah, Memperbaiki",
      onyomi: "\u30AB\u30A4",
      kunyomi: "\u3042\u3089\u305F(\u3081\u308B)",
      strokeCount: 7,
      strokeOrderHint: "Kiri: \u5DF1 (3 goresan). Kanan: \u6535 (4 goresan).",
      radical: "\u6535 (Memukul/tindakan)",
      levelCode: "N2",
      exampleWords: [
        { word: "\u6539\u5584", reading: "\u304B\u3044\u305C\u3093", romaji: "kaizen", meaning: "Perbaikan berkelanjutan" },
        { word: "\u6539\u672D", reading: "\u304B\u3044\u3055\u3064", romaji: "kaisatsu", meaning: "Gerbang tiket stasiun" }
      ],
      exampleSentenceJp: "\u30B5\u30FC\u30D3\u30B9\u306E \u8CEA\u3092 \u6539\u5584\u3057\u307E\u3057\u305F\u3002",
      exampleSentenceRomaji: "Saabisu no shitsu o kaizen shimashita.",
      exampleSentenceId: "Kami telah meningkatkan kualitas layanan."
    },
    {
      character: "\u628A",
      meaningId: "Menggenggam, Memahami penuh",
      onyomi: "\u30CF",
      kunyomi: "-",
      strokeCount: 7,
      strokeOrderHint: "Kiri: \u624C (tangan, 3 goresan). Kanan: \u5DF4 (4 goresan).",
      radical: "\u624C (Tangan)",
      levelCode: "N1",
      exampleWords: [
        { word: "\u628A\u63E1", reading: "\u306F\u3042\u304F", romaji: "haaku", meaning: "Penguasaan situasi / pemahaman penuh" }
      ],
      exampleSentenceJp: "\u554F\u984C\u70B9\u3092 \u3059\u3079\u3066 \u628A\u63E1\u3057\u3066\u3044\u307E\u3059\u3002",
      exampleSentenceRomaji: "Mondaiten o subete haaku shite imasu.",
      exampleSentenceId: "Saya sudah memahami seluruh poin permasalahan."
    }
  ]).returning();
  await db.insert(flashcards).values(
    insertedVocabs.map((v) => ({
      vocabularyId: v.id,
      kanjiId: null,
      deckName: `${v.levelCode} \xB7 ${v.category}`,
      levelCode: v.levelCode,
      frontText: v.japanese,
      frontSubtext: `${v.hiragana} (${v.romaji})`,
      backMeaning: v.meaningId,
      backExample: `${v.exampleJp} \u2014 ${v.exampleId}`
    }))
  );
  await db.insert(grammarPatterns).values([
    {
      levelCode: "N5",
      lessonId: lessonMap.get("n5-bab-1-kalimat-nominal-desu"),
      pattern: "\u301C\u306F\u301C\u3067\u3059",
      romaji: "~wa ~desu",
      formula: "[Kata Benda 1] \u306F [Kata Benda 2] \u3067\u3059",
      functionDesc: "Menyatakan identitas, sifat, atau status suatu topik secara sopan.",
      explanationId: 'Partikel \u306F (dibaca "wa") menandai topik utama kalimat, sedangkan \u3067\u3059 menutup kalimat secara sopan layaknya "adalah" dalam bahasa Indonesia.',
      positiveExample: {
        jp: "\u308F\u305F\u3057\u306F \u30A4\u30F3\u30C9\u30CD\u30B7\u30A2\u3058\u3093\u3067\u3059\u3002",
        romaji: "Watashi wa Indoneshiajin desu.",
        id: "Saya adalah orang Indonesia."
      },
      negativeExample: {
        jp: "\u308F\u305F\u3057\u306F \u304C\u304F\u305B\u3044\u3067\u306F \u3042\u308A\u307E\u305B\u3093\u3002",
        romaji: "Watashi wa gakusei dewa arimasen.",
        id: "Saya bukan pelajar."
      },
      pastExample: {
        jp: "\u304D\u306E\u3046\u306F \u306B\u3061\u3088\u3046\u3073\u3067\u3057\u305F\u3002",
        romaji: "Kinou wa nichiyoubi deshita.",
        id: "Kemarin adalah hari Minggu."
      },
      usageNotes: "Pada percakapan santai dengan teman dekat, \u3067\u3059 sering diganti \u3060 atau dihilangkan.",
      comparisonNotes: "Berbeda dengan partikel \u304C yang menekankan subjek baru/spesifik, \u306F menekankan topik yang menjadi konteks pembicaraan."
    },
    {
      levelCode: "N5",
      lessonId: lessonMap.get("n5-bab-2-kata-kerja-masu"),
      pattern: "\u301C\u3092\u301C\u307E\u3059",
      romaji: "~o ~masu",
      formula: "[Objek] \u3092 [Kata Kerja bentuk \u307E\u3059]",
      functionDesc: "Menandai objek langsung dari kata kerja transitif.",
      explanationId: "Partikel \u3092 diletakkan tepat setelah kata benda yang dikenai tindakan langsung oleh kata kerja.",
      positiveExample: {
        jp: "\u307E\u3044\u306B\u3061 \u306B\u307B\u3093\u3054\u3092 \u3079\u3093\u304D\u3087\u3046\u3057\u307E\u3059\u3002",
        romaji: "Mainichi nihongo o benkyou shimasu.",
        id: "Setiap hari saya belajar bahasa Jepang."
      },
      negativeExample: {
        jp: "\u3088\u308B\u306F \u30B3\u30FC\u30D2\u30FC\u3092 \u306E\u307F\u307E\u305B\u3093\u3002",
        romaji: "Yoru wa koohii o nomimasen.",
        id: "Malam hari saya tidak minum kopi."
      },
      pastExample: {
        jp: "\u3055\u3063\u304D \u30E9\u30FC\u30E1\u30F3\u3092 \u305F\u3079\u307E\u3057\u305F\u3002",
        romaji: "Sakki raamen o tabemashita.",
        id: "Tadi saya sudah makan ramen."
      },
      usageNotes: "Selalu ditulis menggunakan huruf \u3092, bukan \u304A, meskipun bunyinya sama dalam bahasa modern.",
      comparisonNotes: "Jangan gunakan \u3092 dengan kata kerja keberadaan (\u3042\u308A\u307E\u3059\u30FB\u3044\u307E\u3059) atau kata sifat suka/bisa (\u3059\u304D\u30FB\u308F\u304B\u308A\u307E\u3059); gunakan \u304C."
    },
    {
      levelCode: "N5",
      lessonId: lessonMap.get("n5-bab-3-partikel-tempat-ni-de-e"),
      pattern: "\u301C\u3067 (Lokasi Aksi)",
      romaji: "~de",
      formula: "[Tempat] \u3067 [Kata Kerja Aktivitas]",
      functionDesc: "Menunjukkan tempat berlangsungnya suatu aksi atau sarana/alat.",
      explanationId: "Gunakan \u3067 setiap kali menjelaskan di mana suatu kegiatan dinamis terjadi (belajar, makan, bekerja, membeli).",
      positiveExample: {
        jp: "\u30AB\u30D5\u30A7\u3067 \u3068\u3082\u3060\u3061\u3068 \u306F\u306A\u3057\u307E\u3059\u3002",
        romaji: "Kafe de tomodachi to hanashimasu.",
        id: "Berbicara dengan teman di kafe."
      },
      negativeExample: {
        jp: "\u3078\u3084\u3067 \u305F\u3070\u3053\u3092 \u3059\u3044\u307E\u305B\u3093\u3002",
        romaji: "Heya de tabako o suimasen.",
        id: "Tidak merokok di kamar."
      },
      pastExample: {
        jp: "\u30B9\u30FC\u30D1\u30FC\u3067 \u308A\u3093\u3054\u3092 \u304B\u3044\u307E\u3057\u305F\u3002",
        romaji: "Suupaa de ringo o kaimashita.",
        id: "Membeli apel di supermarket."
      },
      usageNotes: "Partikel \u3067 juga digunakan untuk alat transportasi (\u3067\u3093\u3057\u3083\u3067 = naik kereta) dan bahasa (\u306B\u307B\u3093\u3054\u3067 = dalam bahasa Jepang).",
      comparisonNotes: "Bandingkan: \u3078\u3084\u306B\u3044\u307E\u3059 (berada di kamar \u2192 \u306B) vs \u3078\u3084\u3067\u306D\u307E\u3059 (tidur di kamar \u2192 \u3067)."
    },
    {
      levelCode: "N4",
      lessonId: lessonMap.get("n4-bab-1-bentuk-te"),
      pattern: "\u301C\u3066\u304F\u3060\u3055\u3044",
      romaji: "~te kudasai",
      formula: "[Kata Kerja bentuk \u3066] + \u304F\u3060\u3055\u3044",
      functionDesc: "Meminta tolong atau memberikan instruksi secara sopan.",
      explanationId: "Tambahkan \u304F\u3060\u3055\u3044 setelah kata kerja bentuk \u3066 untuk meminta lawan bicara melakukan sesuatu dengan sopan.",
      positiveExample: {
        jp: "\u3053\u3053\u306B \u306A\u307E\u3048\u3092 \u304B\u3044\u3066 \u304F\u3060\u3055\u3044\u3002",
        romaji: "Koko ni namae o kaite kudasai.",
        id: "Tolong tuliskan nama Anda di sini."
      },
      negativeExample: {
        jp: "\u3053\u3053\u3067 \u3057\u3083\u3057\u3093\u3092 \u3068\u3089\u306A\u3044\u3067 \u304F\u3060\u3055\u3044\u3002",
        romaji: "Koko de shashin o toranaide kudasai.",
        id: "Tolong jangan mengambil foto di sini."
      },
      pastExample: null,
      usageNotes: "Kepada atasan atau klien, pola yang lebih halus adalah \u301C\u3066\u3044\u305F\u3060\u3051\u307E\u3059\u304B.",
      comparisonNotes: "Untuk larangan sopan gunakan bentuk \u306A\u3044 + \u3067\u304F\u3060\u3055\u3044 (~naide kudasai)."
    },
    {
      levelCode: "N4",
      lessonId: lessonMap.get("n4-bab-2-potensial-dan-keinginan"),
      pattern: "\u301C\u305F\u3044\u3067\u3059",
      romaji: "~tai desu",
      formula: "[Akar bentuk \u307E\u3059] + \u305F\u3044\u3067\u3059",
      functionDesc: "Menyatakan keinginan pembicara untuk melakukan suatu tindakan.",
      explanationId: "Hilangkan \u307E\u3059 dari kata kerja lalu tambahkan \u305F\u3044\u3067\u3059. Pola ini berubah seperti kata sifat golongan \u3044.",
      positiveExample: {
        jp: "\u306B\u307B\u3093\u3078 \u3044\u304D\u305F\u3044\u3067\u3059\u3002",
        romaji: "Nihon e ikitai desu.",
        id: "Saya ingin pergi ke Jepang."
      },
      negativeExample: {
        jp: "\u304D\u3087\u3046\u306F \u306A\u306B\u3082 \u3057\u305F\u304F\u306A\u3044\u3067\u3059\u3002",
        romaji: "Kyou wa nanimo shitakunai desu.",
        id: "Hari ini saya tidak ingin melakukan apa pun."
      },
      pastExample: {
        jp: "\u3053\u3069\u3082\u306E \u3068\u304D\u3001\u30D1\u30A4\u30ED\u30C3\u30C8\u306B \u306A\u308A\u305F\u304B\u3063\u305F\u3067\u3059\u3002",
        romaji: "Kodomo no toki, pairotto ni naritakatta desu.",
        id: "Waktu kecil saya ingin menjadi pilot."
      },
      usageNotes: "Hanya digunakan untuk keinginan diri sendiri atau bertanya langsung kepada lawan bicara.",
      comparisonNotes: "Untuk keinginan memiliki kata benda gunakan \u301C\u304C\u307B\u3057\u3044\u3067\u3059, bukan \u301C\u305F\u3044\u3067\u3059."
    },
    {
      levelCode: "N3",
      lessonId: lessonMap.get("n3-bab-1-dugaan-dan-tujuan"),
      pattern: "\u301C\u3088\u3046\u306B (Tujuan)",
      romaji: "~you ni",
      formula: "[V-potensial / V-\u306A\u3044] + \u3088\u3046\u306B",
      functionDesc: "Menyatakan tujuan berupa kondisi atau kemampuan yang ingin dicapai.",
      explanationId: "Digunakan untuk menghubungkan usaha di klausa belakang dengan kondisi ideal/kemampuan yang ingin terwujud di klausa depan.",
      positiveExample: {
        jp: "\u306F\u3084\u304F \u304B\u3093\u3058\u304C \u3088\u3081\u308B\u3088\u3046\u306B\u3001\u307E\u3044\u306B\u3061 \u304B\u3044\u3066\u3044\u307E\u3059\u3002",
        romaji: "Hayaku kanji ga yomeru you ni, mainichi kaite imasu.",
        id: "Agar cepat bisa membaca kanji, saya menulis setiap hari."
      },
      negativeExample: {
        jp: "\u308F\u3059\u308C\u306A\u3044\u3088\u3046\u306B\u3001\u30E1\u30E2\u3092 \u3068\u308A\u307E\u3059\u3002",
        romaji: "Wasurenai you ni, memo o torimasu.",
        id: "Supaya tidak lupa, saya membuat catatan."
      },
      pastExample: null,
      usageNotes: "Selalu didahului kata kerja non-volisional (potensial, negatif, atau keadaan).",
      comparisonNotes: "Gunakan \u301C\u305F\u3081\u306B jika subjek mengendalikan penuh tindakan tujuannya (contoh: \u304F\u308B\u307E\u3092\u304B\u3046\u305F\u3081\u306B \u3061\u3087\u304D\u3093\u3057\u307E\u3059)."
    },
    {
      levelCode: "N2",
      lessonId: lessonMap.get("n2-bab-1-bahasa-formal-berita"),
      pattern: "\u301C\u306B\u4F34\u3063\u3066 (\u306B\u3068\u3082\u306A\u3063\u3066)",
      romaji: "~ni tomonatte",
      formula: "[Kata Benda / V-kamus] + \u306B\u4F34\u3063\u3066 / \u306B\u4F34\u3044",
      functionDesc: "Menyatakan perubahan kedua yang terjadi seiring perubahan pertama.",
      explanationId: "Banyak ditemukan di teks berita, laporan ekonomi, dan presentasi resmi untuk menggambarkan korelasi perubahan berskala luas.",
      positiveExample: {
        jp: "\u3058\u3093\u3053\u3046\u306E \u305E\u3046\u304B\u306B \u3068\u3082\u306A\u3063\u3066\u3001\u3058\u3085\u3046\u305F\u304F\u304C \u3075\u305D\u304F\u3057\u3066\u3044\u308B\u3002",
        romaji: "Jinkou no zouka ni tomonatte, juutaku ga fusoku shite iru.",
        id: "Seiring pertambahan penduduk, perumahan mengalami kekurangan."
      },
      negativeExample: null,
      pastExample: null,
      usageNotes: "Jika memodifikasi kata benda langsung, ubah menjadi \u301C\u306B\u4F34\u3046 [Kata Benda].",
      comparisonNotes: "Mirip dengan \u301C\u306B\u3064\u308C\u3066, tetapi \u301C\u306B\u4F34\u3063\u3066 lebih sering dipakai untuk peristiwa resmi/sosial yang disertai tindakan penyesuaian."
    },
    {
      levelCode: "N1",
      lessonId: lessonMap.get("n1-bab-1-ekspresi-akademis"),
      pattern: "\u301C\u3056\u308B\u3092\u5F97\u306A\u3044",
      romaji: "~zaru o enai",
      formula: "[V-\u306A\u3044 stem] + \u3056\u308B\u3092\u5F97\u306A\u3044 (\u3059\u308B \u2192 \u305B\u3056\u308B\u3092\u5F97\u306A\u3044)",
      functionDesc: 'Menyatakan keterpaksaan logis ("mau tidak mau harus...").',
      explanationId: "Menunjukkan bahwa pembicara tidak punya pilihan lain selain mengambil tindakan tersebut akibat kondisi di luar kendali.",
      positiveExample: {
        jp: "\u3088\u3055\u3093\u304C \u305F\u308A\u306A\u3044\u305F\u3081\u3001\u3051\u3044\u304B\u304F\u3092 \u307F\u306A\u304A\u3055\u3056\u308B\u3092\u3048\u306A\u3044\u3002",
        romaji: "Yosan ga tarinai tame, keikaku o minaosa-zaru o enai.",
        id: "Karena anggaran kurang, rencana mau tidak mau harus ditinjau ulang."
      },
      negativeExample: null,
      pastExample: {
        jp: "\u3073\u3087\u3046\u304D\u306E \u305F\u3081\u3001\u3057\u3085\u3063\u3061\u3087\u3046\u3092 \u30AD\u30E3\u30F3\u30BB\u30EB \u305B\u3056\u308B\u3092\u3048\u306A\u304B\u3063\u305F\u3002",
        romaji: "Byouki no tame, shucchou o kyanseru sezaru o enakatta.",
        id: "Karena sakit, saya terpaksa membatalkan perjalanan dinas."
      },
      usageNotes: "Bernuansa tulisan formal atau pernyataan resmi.",
      comparisonNotes: 'Lebih formal dan menekan nuansa "terpaksa oleh keadaan" dibandingkan \u301C\u306A\u3051\u308C\u3070\u306A\u3089\u306A\u3044.'
    }
  ]);
  const questionSeeds = [
    {
      levelCode: "L0",
      lessonId: lessonMap.get("l0-bab-1-sistem-penulisan"),
      category: "kana",
      questionType: "multiple_choice",
      difficulty: "dasar",
      prompt: "Apa bacaan romaji yang tepat untuk kata Hiragana berikut?",
      japanesePrompt: "\u3042\u308A\u304C\u3068\u3046",
      correctAnswer: "arigatou",
      explanationId: '\u3042(a) \u308A(ri) \u304C(ga) \u3068(to) \u3046(u) dibaca "arigatou" dengan vokal o panjang di akhir.',
      options: [
        { key: "A", label: "arigatou", isCorrect: true },
        { key: "B", label: "arikato", isCorrect: false },
        { key: "C", label: "origatou", isCorrect: false },
        { key: "D", label: "arigado", isCorrect: false }
      ]
    },
    {
      levelCode: "L0",
      lessonId: lessonMap.get("l0-bab-2-salam-dan-perkenalan"),
      category: "vocabulary",
      questionType: "multiple_choice",
      difficulty: "dasar",
      prompt: "Ungkapan mana yang paling tepat diucapkan saat menyapa guru pada pukul 08.00 pagi?",
      japanesePrompt: "08:00 \u2014 \u305B\u3093\u305B\u3044",
      correctAnswer: "\u304A\u306F\u3088\u3046\u3054\u3056\u3044\u307E\u3059",
      explanationId: "\u304A\u306F\u3088\u3046\u3054\u3056\u3044\u307E\u3059 digunakan untuk menyapa pagi hari secara sopan kepada guru atau orang yang lebih tua.",
      options: [
        { key: "A", label: "\u3053\u3093\u3070\u3093\u306F", isCorrect: false },
        { key: "B", label: "\u304A\u306F\u3088\u3046\u3054\u3056\u3044\u307E\u3059", isCorrect: true },
        { key: "C", label: "\u304A\u3084\u3059\u307F\u306A\u3055\u3044", isCorrect: false },
        { key: "D", label: "\u3055\u3088\u3046\u306A\u3089", isCorrect: false }
      ]
    },
    {
      levelCode: "N5",
      lessonId: lessonMap.get("n5-bab-1-kalimat-nominal-desu"),
      category: "particle",
      questionType: "particle",
      difficulty: "dasar",
      prompt: "Pilih partikel yang tepat untuk melengkapi kalimat kepemilikan berikut:",
      japanesePrompt: "\u3053\u308C\u306F \u308F\u305F\u3057\uFF08\u3000\uFF09\u307B\u3093\u3067\u3059\u3002",
      correctAnswer: "\u306E",
      explanationId: 'Partikel \u306E menghubungkan dua kata benda untuk menyatakan kepemilikan ("buku milik saya").',
      options: [
        { key: "A", label: "\u306F", isCorrect: false },
        { key: "B", label: "\u3092", isCorrect: false },
        { key: "C", label: "\u306E", isCorrect: true },
        { key: "D", label: "\u3067", isCorrect: false }
      ]
    },
    {
      levelCode: "N5",
      lessonId: lessonMap.get("n5-bab-3-partikel-tempat-ni-de-e"),
      category: "particle",
      questionType: "particle",
      difficulty: "dasar",
      prompt: "Pilih partikel yang benar untuk tempat berlangsungnya aktivitas membaca:",
      japanesePrompt: "\u3068\u3057\u3087\u304B\u3093\uFF08\u3000\uFF09\u307B\u3093\u3092 \u3088\u307F\u307E\u3059\u3002",
      correctAnswer: "\u3067",
      explanationId: 'Karena "membaca buku" (\u3088\u307F\u307E\u3059) adalah aktivitas dinamis yang terjadi di perpustakaan, gunakan partikel \u3067.',
      options: [
        { key: "A", label: "\u306B", isCorrect: false },
        { key: "B", label: "\u3067", isCorrect: true },
        { key: "C", label: "\u3078", isCorrect: false },
        { key: "D", label: "\u3092", isCorrect: false }
      ]
    },
    {
      levelCode: "N5",
      lessonId: lessonMap.get("n5-bab-2-kata-kerja-masu"),
      category: "grammar",
      questionType: "fill_blank",
      difficulty: "dasar",
      prompt: 'Lengkapi kalimat lampau negatif berikut ("Kemarin tidak makan sushi"):',
      japanesePrompt: "\u304D\u306E\u3046 \u3059\u3057\u3092 \uFF08\u3000\u3000\u3000\uFF09\u3002",
      correctAnswer: "\u305F\u3079\u307E\u305B\u3093\u3067\u3057\u305F",
      explanationId: "Bentuk lampau negatif sopan dari \u305F\u3079\u307E\u3059 adalah \u305F\u3079\u307E\u305B\u3093\u3067\u3057\u305F.",
      options: [
        { key: "A", label: "\u305F\u3079\u307E\u3059", isCorrect: false },
        { key: "B", label: "\u305F\u3079\u307E\u3057\u305F", isCorrect: false },
        { key: "C", label: "\u305F\u3079\u307E\u305B\u3093", isCorrect: false },
        { key: "D", label: "\u305F\u3079\u307E\u305B\u3093\u3067\u3057\u305F", isCorrect: true }
      ]
    },
    {
      levelCode: "N5",
      lessonId: null,
      category: "kanji",
      questionType: "kanji_reading",
      difficulty: "dasar",
      prompt: "Bagaimana cara membaca kata berkanji berikut?",
      japanesePrompt: "\u96FB\u8ECA",
      correctAnswer: "\u3067\u3093\u3057\u3083",
      explanationId: "\u96FB (\u3067\u3093) + \u8ECA (\u3057\u3083) dibaca \u3067\u3093\u3057\u3083 (densha), yang berarti kereta listrik.",
      options: [
        { key: "A", label: "\u3067\u3093\u3057\u3083", isCorrect: true },
        { key: "B", label: "\u3066\u3093\u3057\u3083", isCorrect: false },
        { key: "C", label: "\u3067\u3093\u308F", isCorrect: false },
        { key: "D", label: "\u304F\u308B\u307E", isCorrect: false }
      ]
    },
    {
      levelCode: "N5",
      lessonId: null,
      category: "vocabulary",
      questionType: "translation",
      difficulty: "dasar",
      prompt: "Apa terjemahan bahasa Indonesia dari kalimat berikut?",
      japanesePrompt: "\u307E\u3044\u3042\u3055 \u304A\u3061\u3083\u3092 \u306E\u307F\u307E\u3059\u3002",
      correctAnswer: "Setiap pagi saya minum teh.",
      explanationId: "\u307E\u3044\u3042\u3055 (setiap pagi) + \u304A\u3061\u3083 (teh) + \u306E\u307F\u307E\u3059 (minum).",
      options: [
        { key: "A", label: "Setiap malam saya minum kopi.", isCorrect: false },
        { key: "B", label: "Setiap pagi saya minum teh.", isCorrect: true },
        { key: "C", label: "Pagi tadi saya membeli teh.", isCorrect: false },
        { key: "D", label: "Besok pagi saya akan minum teh.", isCorrect: false }
      ]
    },
    {
      levelCode: "N4",
      lessonId: lessonMap.get("n4-bab-1-bentuk-te"),
      category: "grammar",
      questionType: "multiple_choice",
      difficulty: "menengah",
      prompt: "Bentuk \u3066 (Te-form) yang benar untuk kata kerja \u884C\u304D\u307E\u3059 (pergi) adalah...",
      japanesePrompt: "\u884C\u304D\u307E\u3059 \u2192 \uFF1F",
      correctAnswer: "\u884C\u3063\u3066",
      explanationId: "\u884C\u304F adalah pengecualian khusus Golongan 1: meskipun berakhiran \u304F, bentuk \u3066-nya adalah \u884C\u3063\u3066 (itte), bukan \u3044\u3044\u3066.",
      options: [
        { key: "A", label: "\u884C\u3044\u3066", isCorrect: false },
        { key: "B", label: "\u884C\u3063\u3066", isCorrect: true },
        { key: "C", label: "\u884C\u3093\u3067", isCorrect: false },
        { key: "D", label: "\u884C\u3057\u3066", isCorrect: false }
      ]
    },
    {
      levelCode: "N4",
      lessonId: lessonMap.get("n4-bab-2-potensial-dan-keinginan"),
      category: "grammar",
      questionType: "fill_blank",
      difficulty: "menengah",
      prompt: 'Pilih bentuk yang benar untuk "Saya bisa berbicara bahasa Jepang":',
      japanesePrompt: "\u308F\u305F\u3057\u306F \u306B\u307B\u3093\u3054\u304C \uFF08\u3000\u3000\u3000\uFF09\u3002",
      correctAnswer: "\u306F\u306A\u305B\u307E\u3059",
      explanationId: "Kata kerja Golongan 1 \u306F\u306A\u3059 (berbicara) berubah ke bentuk potensial menjadi \u306F\u306A\u305B\u308B \u2192 bentuk sopan \u306F\u306A\u305B\u307E\u3059.",
      options: [
        { key: "A", label: "\u306F\u306A\u3057\u307E\u3059", isCorrect: false },
        { key: "B", label: "\u306F\u306A\u305B\u307E\u3059", isCorrect: true },
        { key: "C", label: "\u306F\u306A\u3057\u305F\u3044\u3067\u3059", isCorrect: false },
        { key: "D", label: "\u306F\u306A\u3057\u307E\u3057\u305F", isCorrect: false }
      ]
    },
    {
      levelCode: "N4",
      lessonId: null,
      category: "kanji",
      questionType: "kanji_reading",
      difficulty: "menengah",
      prompt: "Apa arti dari kata kanji \u7D4C\u9A13 (\u3051\u3044\u3051\u3093)?",
      japanesePrompt: "\u65E5\u672C\u3067 \u50CD\u3044\u305F \u7D4C\u9A13\u304C \u3042\u308A\u307E\u3059\u3002",
      correctAnswer: "Pengalaman",
      explanationId: "\u7D4C\u9A13 (\u3051\u3044\u3051\u3093 / keiken) berarti pengalaman.",
      options: [
        { key: "A", label: "Persiapan", isCorrect: false },
        { key: "B", label: "Perjanjian", isCorrect: false },
        { key: "C", label: "Pengalaman", isCorrect: true },
        { key: "D", label: "Kesempatan", isCorrect: false }
      ]
    },
    {
      levelCode: "N3",
      lessonId: lessonMap.get("n3-bab-1-dugaan-dan-tujuan"),
      category: "grammar",
      questionType: "fill_blank",
      difficulty: "menengah",
      prompt: "Pilih pola tujuan yang tepat setelah bentuk negatif \u308F\u3059\u308C\u306A\u3044:",
      japanesePrompt: "\u5927\u5207\u306A \u7D04\u675F\u3092 \u308F\u3059\u308C\u306A\u3044\uFF08\u3000\u3000\u3000\uFF09\u3001\u30AB\u30EC\u30F3\u30C0\u30FC\u306B \u66F8\u304D\u307E\u3057\u305F\u3002",
      correctAnswer: "\u3088\u3046\u306B",
      explanationId: 'Setelah kata kerja bentuk negatif (\u308F\u3059\u308C\u306A\u3044), pola tujuan yang tepat adalah \u3088\u3046\u306B ("agar tidak lupa").',
      options: [
        { key: "A", label: "\u305F\u3081\u306B", isCorrect: false },
        { key: "B", label: "\u3088\u3046\u306B", isCorrect: true },
        { key: "C", label: "\u306F\u305A\u3060", isCorrect: false },
        { key: "D", label: "\u3089\u3057\u3044", isCorrect: false }
      ]
    },
    {
      levelCode: "N3",
      lessonId: lessonMap.get("n3-bab-1-dugaan-dan-tujuan"),
      category: "vocabulary",
      questionType: "multiple_choice",
      difficulty: "menengah",
      prompt: "Apa arti dari kosakata \u76EE\u6A19 (\u3082\u304F\u3072\u3087\u3046)?",
      japanesePrompt: "\u4ECA\u5E74\u306E \u76EE\u6A19\u3092 \u6C7A\u3081\u307E\u3057\u305F\u3002",
      correctAnswer: "Target / Tujuan",
      explanationId: "\u76EE\u6A19 (\u3082\u304F\u3072\u3087\u3046 / mokuhyou) berarti target atau tujuan yang ingin dicapai.",
      options: [
        { key: "A", label: "Target / Tujuan", isCorrect: true },
        { key: "B", label: "Lingkungan", isCorrect: false },
        { key: "C", label: "Peraturan", isCorrect: false },
        { key: "D", label: "Keputusan", isCorrect: false }
      ]
    },
    {
      levelCode: "N2",
      lessonId: lessonMap.get("n2-bab-1-bahasa-formal-berita"),
      category: "grammar",
      questionType: "fill_blank",
      difficulty: "lanjut",
      prompt: "Lengkapi kalimat berita formal berikut:",
      japanesePrompt: "AI\u6280\u8853\u306E \u767A\u5C55\uFF08\u3000\u3000\u3000\uFF09\u3001\u65B0\u3057\u3044 \u4ED5\u4E8B\u304C \u751F\u307E\u308C\u3066\u3044\u308B\u3002",
      correctAnswer: "\u306B\u4F34\u3063\u3066",
      explanationId: '\u301C\u306B\u4F34\u3063\u3066 menyatakan perubahan paralel ("Seiring perkembangan teknologi AI, pekerjaan baru bermunculan").',
      options: [
        { key: "A", label: "\u306B\u4F34\u3063\u3066", isCorrect: true },
        { key: "B", label: "\u306B\u3068\u3063\u3066", isCorrect: false },
        { key: "C", label: "\u306E\u304A\u304B\u3052\u3067", isCorrect: false },
        { key: "D", label: "\u308F\u3051\u306B\u306F\u3044\u304B\u306A\u3044", isCorrect: false }
      ]
    },
    {
      levelCode: "N1",
      lessonId: lessonMap.get("n1-bab-1-ekspresi-akademis"),
      category: "grammar",
      questionType: "fill_blank",
      difficulty: "lanjut",
      prompt: "Pilih konjugasi resmi yang tepat untuk menyatakan keterpaksaan:",
      japanesePrompt: "\u5B89\u5168\u4E0A\u306E \u7406\u7531\u304B\u3089\u3001\u8A08\u753B\u3092 \u4E2D\u6B62\uFF08\u3000\u3000\u3000\uFF09\u3002",
      correctAnswer: "\u305B\u3056\u308B\u3092\u5F97\u306A\u3044",
      explanationId: "Bentuk \u301C\u3056\u308B\u3092\u5F97\u306A\u3044 dari kata kerja \u3059\u308B adalah pengecualian klasik: \u305B\u3056\u308B\u3092\u5F97\u306A\u3044.",
      options: [
        { key: "A", label: "\u3057\u3056\u308B\u3092\u5F97\u306A\u3044", isCorrect: false },
        { key: "B", label: "\u305B\u3056\u308B\u3092\u5F97\u306A\u3044", isCorrect: true },
        { key: "C", label: "\u3059\u3056\u308B\u3092\u5F97\u306A\u3044", isCorrect: false },
        { key: "D", label: "\u3057\u306A\u3044\u3092\u5F97\u306A\u3044", isCorrect: false }
      ]
    }
  ];
  for (const q of questionSeeds) {
    const [insertedQ] = await db.insert(questions).values({
      levelCode: q.levelCode,
      lessonId: q.lessonId,
      category: q.category,
      questionType: q.questionType,
      difficulty: q.difficulty,
      prompt: q.prompt,
      japanesePrompt: q.japanesePrompt,
      correctAnswer: q.correctAnswer,
      explanationId: q.explanationId,
      points: 10
    }).returning();
    await db.insert(questionOptions).values(
      q.options.map((opt, idx) => ({
        questionId: insertedQ.id,
        optionKey: opt.key,
        label: opt.label,
        isCorrect: opt.isCorrect,
        orderIndex: idx
      }))
    );
  }
  await db.insert(listeningMaterials).values([
    {
      levelCode: "N5",
      category: "Percakapan Sederhana",
      title: "Memesan Minuman di Kafe Tokyo",
      speakerCount: 2,
      transcriptJp: "\u5E97\u54E1\uFF1A\u3044\u3089\u3063\u3057\u3083\u3044\u307E\u305B\u3002\u3054\u6CE8\u6587\u306F\u304A\u6C7A\u307E\u308A\u3067\u3059\u304B\u3002\n\u5BA2\uFF1A\u306F\u3044\u3001\u30DB\u30C3\u30C8\u30B3\u30FC\u30D2\u30FC\u3092\u4E00\u3064\u3068\u3001\u30C1\u30FC\u30BA\u30B1\u30FC\u30AD\u3092\u4E00\u3064\u304F\u3060\u3055\u3044\u3002\n\u5E97\u54E1\uFF1A\u304B\u3057\u3053\u307E\u308A\u307E\u3057\u305F\u3002\u5E97\u5185\u3067\u304A\u53EC\u3057\u4E0A\u304C\u308A\u3067\u3059\u304B\u3002\n\u5BA2\uFF1A\u306F\u3044\u3001\u3053\u3053\u3067\u98DF\u3079\u307E\u3059\u3002",
      furiganaText: "\u5E97\u54E1(\u3066\u3093\u3044\u3093)\uFF1A\u3044\u3089\u3063\u3057\u3083\u3044\u307E\u305B\u3002\u3054\u6CE8\u6587(\u3061\u3085\u3046\u3082\u3093)\u306F\u304A\u6C7A(\u304D)\u307E\u308A\u3067\u3059\u304B\u3002\n\u5BA2(\u304D\u3083\u304F)\uFF1A\u306F\u3044\u3001\u30DB\u30C3\u30C8\u30B3\u30FC\u30D2\u30FC\u3092\u4E00(\u3072\u3068)\u3064\u3068\u3001\u30C1\u30FC\u30BA\u30B1\u30FC\u30AD\u3092\u4E00(\u3072\u3068)\u3064\u304F\u3060\u3055\u3044\u3002\n\u5E97\u54E1(\u3066\u3093\u3044\u3093)\uFF1A\u304B\u3057\u3053\u307E\u308A\u307E\u3057\u305F\u3002\u5E97\u5185(\u3066\u3093\u306A\u3044)\u3067\u304A\u53EC(\u3081)\u3057\u4E0A(\u3042)\u304C\u308A\u3067\u3059\u304B\u3002\n\u5BA2(\u304D\u3083\u304F)\uFF1A\u306F\u3044\u3001\u3053\u3053\u3067\u98DF(\u305F)\u3079\u307E\u3059\u3002",
      romajiText: "Tenin: Irasshaimase. Go-chuumon wa okimari desu ka.\nKyaku: Hai, hotto koohii o hitotsu to, chiizukeeki o hitotsu kudasai.\nTenin: Kashikomarimashita. Tennai de omeshiagari desu ka.\nKyaku: Hai, koko de tabemasu.",
      translationId: "Staf: Selamat datang. Apakah pesanan Anda sudah siap?\nPelanggan: Ya, tolong satu kopi panas dan satu cheesecake.\nStaf: Baik, mengerti. Apakah ingin dinikmati di dalam kafe?\nPelanggan: Ya, saya makan di sini.",
      questionsJson: [
        {
          prompt: "Apa saja yang dipesan oleh pelanggan?",
          options: [
            "Satu kopi panas dan satu cheesecake",
            "Dua kopi dingin",
            "Teh hijau dan roti",
            "Hanya satu kopi panas"
          ],
          correctIndex: 0,
          explanation: "Pelanggan menyebut \u30DB\u30C3\u30C8\u30B3\u30FC\u30D2\u30FC\u3092\u4E00\u3064 (satu kopi panas) dan \u30C1\u30FC\u30BA\u30B1\u30FC\u30AD\u3092\u4E00\u3064 (satu cheesecake)."
        },
        {
          prompt: "Di mana pelanggan akan menyantap pesanannya?",
          options: ["Dibawa pulang (take away)", "Dimakan di dalam kafe", "Di taman dekat kafe", "Tidak disebutkan"],
          correctIndex: 1,
          explanation: "Pelanggan menjawab \u306F\u3044\u3001\u3053\u3053\u3067\u98DF\u3079\u307E\u3059 (Ya, saya makan di sini)."
        }
      ]
    },
    {
      levelCode: "N4",
      category: "Percakapan Sehari-hari",
      title: "Menanyakan Jalan Menuju Stasiun",
      speakerCount: 2,
      transcriptJp: "\u30EA\u30CA\uFF1A\u3059\u307F\u307E\u305B\u3093\u3001\u65B0\u5BBF\u99C5\u3078\u884C\u304D\u305F\u3044\u3093\u3067\u3059\u304C\u3001\u3069\u3046\u884C\u3051\u3070\u3044\u3044\u3067\u3059\u304B\u3002\n\u901A\u884C\u4EBA\uFF1A\u3053\u306E\u9053\u3092\u307E\u3063\u3059\u3050\u884C\u3063\u3066\u3001\u4E8C\u3064\u76EE\u306E\u4FE1\u53F7\u3092\u53F3\u306B\u66F2\u304C\u3063\u3066\u304F\u3060\u3055\u3044\u3002\u305D\u3046\u3059\u308B\u3068\u3001\u5DE6\u5074\u306B\u5927\u304D\u3044\u99C5\u304C\u898B\u3048\u307E\u3059\u3088\u3002\n\u30EA\u30CA\uFF1A\u6B69\u3044\u3066\u3069\u306E\u304F\u3089\u3044\u304B\u304B\u308A\u307E\u3059\u304B\u3002\n\u901A\u884C\u4EBA\uFF1A\u3060\u3044\u305F\u3044\u4E94\u5206\u304F\u3089\u3044\u3067\u3059\u3002",
      furiganaText: "\u30EA\u30CA\uFF1A\u3059\u307F\u307E\u305B\u3093\u3001\u65B0\u5BBF\u99C5(\u3057\u3093\u3058\u3085\u304F\u3048\u304D)\u3078\u884C(\u3044)\u304D\u305F\u3044\u3093\u3067\u3059\u304C\u3001\u3069\u3046\u884C(\u3044)\u3051\u3070\u3044\u3044\u3067\u3059\u304B\u3002\n\u901A\u884C\u4EBA(\u3064\u3046\u3053\u3046\u306B\u3093)\uFF1A\u3053\u306E\u9053(\u307F\u3061)\u3092\u307E\u3063\u3059\u3050\u884C(\u3044)\u3063\u3066\u3001\u4E8C(\u3075\u305F)\u3064\u76EE(\u3081)\u306E\u4FE1\u53F7(\u3057\u3093\u3054\u3046)\u3092\u53F3(\u307F\u304E)\u306B\u66F2(\u307E)\u304C\u3063\u3066\u304F\u3060\u3055\u3044\u3002\u305D\u3046\u3059\u308B\u3068\u3001\u5DE6\u5074(\u3072\u3060\u308A\u304C\u308F)\u306B\u5927(\u304A\u304A)\u304D\u3044\u99C5(\u3048\u304D)\u304C\u898B(\u307F)\u3048\u307E\u3059\u3088\u3002\n\u30EA\u30CA\uFF1A\u6B69(\u3042\u308B)\u3044\u3066\u3069\u306E\u304F\u3089\u3044\u304B\u304B\u308A\u307E\u3059\u304B\u3002\n\u901A\u884C\u4EBA(\u3064\u3046\u3053\u3046\u306B\u3093)\uFF1A\u3060\u3044\u305F\u3044\u4E94\u5206(\u3054\u3075\u3093)\u304F\u3089\u3044\u3067\u3059\u3002",
      romajiText: "Rina: Sumimasen, Shinjuku-eki e ikitai n desu ga, dou ikeba ii desu ka.\nTsuukounin: Kono michi o massugu itte, futatsume no shingou o migi ni magatte kudasai. Sou suru to, hidarigawa ni ookii eki ga miemasu yo.\nRina: Aruite dono kurai kakarimasu ka.\nTsuukounin: Daitai gofun kurai desu.",
      translationId: "Rina: Permisi, saya ingin pergi ke Stasiun Shinjuku, bagaimana cara ke sana?\nPejalan kaki: Jalan lurus di jalan ini, lalu belok kanan di lampu merah kedua. Setelah itu stasiun besar akan terlihat di sebelah kiri.\nRina: Kalau jalan kaki kira-kira berapa lama?\nPejalan kaki: Sekitar lima menit.",
      questionsJson: [
        {
          prompt: "Di lampu merah ke berapa Rina harus belok kanan?",
          options: ["Lampu merah pertama", "Lampu merah kedua", "Lampu merah ketiga", "Tidak perlu belok"],
          correctIndex: 1,
          explanation: "\u4E8C\u3064\u76EE\u306E\u4FE1\u53F7\u3092\u53F3\u306B\u66F2\u304C\u3063\u3066\u304F\u3060\u3055\u3044 berarti belok kanan di lampu merah kedua."
        },
        {
          prompt: "Berapa lama waktu tempuh dengan berjalan kaki?",
          options: ["Sekitar 2 menit", "Sekitar 5 menit", "Sekitar 15 menit", "Sekitar 20 menit"],
          correctIndex: 1,
          explanation: "Pejalan kaki menjawab \u3060\u3044\u305F\u3044\u4E94\u5206\u304F\u3089\u3044\u3067\u3059 (sekitar 5 menit)."
        }
      ]
    },
    {
      levelCode: "N3",
      category: "Pengumuman",
      title: "Pengumuman Perubahan Jadwal Rapat Kantor",
      speakerCount: 1,
      transcriptJp: "\u793E\u54E1\u306E\u7686\u3055\u3093\u306B\u304A\u77E5\u3089\u305B\u3057\u307E\u3059\u3002\u660E\u65E5\u5348\u524D\u5341\u6642\u304B\u3089\u4E88\u5B9A\u3055\u308C\u3066\u3044\u305F\u55B6\u696D\u4F1A\u8B70\u3067\u3059\u304C\u3001\u4F1A\u8B70\u5BA4\u306E\u5DE5\u4E8B\u306E\u305F\u3081\u3001\u5348\u5F8C\u4E8C\u6642\u304B\u3089\u306B\u5909\u66F4\u306B\u306A\u308A\u307E\u3057\u305F\u3002\u5834\u6240\u306F\u4E09\u968E\u306E\u7B2C\u4E8C\u4F1A\u8B70\u5BA4\u3067\u3059\u3002\u8CC7\u6599\u306F\u4E8B\u524D\u306B\u30E1\u30FC\u30EB\u3067\u5171\u6709\u3057\u307E\u3059\u306E\u3067\u3001\u5FC5\u305A\u78BA\u8A8D\u3057\u3066\u304A\u3044\u3066\u304F\u3060\u3055\u3044\u3002",
      furiganaText: "\u793E\u54E1(\u3057\u3083\u3044\u3093)\u306E\u7686(\u307F\u306A)\u3055\u3093\u306B\u304A\u77E5(\u3057)\u3089\u305B\u3057\u307E\u3059\u3002\u660E\u65E5(\u3042\u3057\u305F)\u5348\u524D(\u3054\u305C\u3093)\u5341\u6642(\u3058\u3085\u3046\u3058)\u304B\u3089\u4E88\u5B9A(\u3088\u3066\u3044)\u3055\u308C\u3066\u3044\u305F\u55B6\u696D\u4F1A\u8B70(\u3048\u3044\u304E\u3087\u3046\u304B\u3044\u304E)\u3067\u3059\u304C\u3001\u4F1A\u8B70\u5BA4(\u304B\u3044\u304E\u3057\u3064)\u306E\u5DE5\u4E8B(\u3053\u3046\u3058)\u306E\u305F\u3081\u3001\u5348\u5F8C(\u3054\u3054)\u4E8C\u6642(\u306B\u3058)\u304B\u3089\u306B\u5909\u66F4(\u3078\u3093\u3053\u3046)\u306B\u306A\u308A\u307E\u3057\u305F\u3002\u5834\u6240(\u3070\u3057\u3087)\u306F\u4E09\u968E(\u3055\u3093\u304C\u3044)\u306E\u7B2C\u4E8C\u4F1A\u8B70\u5BA4(\u3060\u3044\u306B\u304B\u3044\u304E\u3057\u3064)\u3067\u3059\u3002\u8CC7\u6599(\u3057\u308A\u3087\u3046)\u306F\u4E8B\u524D(\u3058\u305C\u3093)\u306B\u30E1\u30FC\u30EB\u3067\u5171\u6709(\u304D\u3087\u3046\u3086\u3046)\u3057\u307E\u3059\u306E\u3067\u3001\u5FC5(\u304B\u306A\u3089)\u305A\u78BA\u8A8D(\u304B\u304F\u306B\u3093)\u3057\u3066\u304A\u3044\u3066\u304F\u3060\u3055\u3044\u3002",
      romajiText: "Shain no minasan ni oshirase shimasu. Ashita gozen juuji kara yotei sarete ita eigyou kaigi desu ga, kaigishitsu no kouji no tame, gogo niji kara ni henkou ni narimashita. Basho wa sangai no daini kaigishitsu desu. Shiryou wa jizen ni meeru de kyouyuu shimasu node, kanarazu kakunin shite oite kudasai.",
      translationId: "Pemberitahuan kepada seluruh karyawan. Rapat penjualan yang dijadwalkan besok pukul 10.00 pagi diubah menjadi pukul 14.00 siang karena renovasi ruang rapat. Lokasinya di Ruang Rapat 2 lantai 3. Materi akan dibagikan sebelumnya melalui email, jadi pastikan untuk memeriksanya.",
      questionsJson: [
        {
          prompt: "Mengapa jadwal rapat diubah?",
          options: [
            "Karena manajer sedang dinas luar",
            "Karena ada pekerjaan konstruksi/renovasi ruang rapat",
            "Karena materi belum selesai dibuat",
            "Karena hari libur nasional"
          ],
          correctIndex: 1,
          explanation: "\u4F1A\u8B70\u5BA4\u306E\u5DE5\u4E8B\u306E\u305F\u3081 berarti karena perbaikan/renovasi ruang rapat."
        }
      ]
    }
  ]);
  await db.insert(readingMaterials).values([
    {
      levelCode: "N5",
      theme: "Kehidupan Sehari-hari",
      title: "Akhir Pekan Budi di Tokyo",
      japaneseTitle: "\u30D6\u30C7\u30A3\u3055\u3093\u306E \u3057\u3085\u3046\u307E\u3064",
      contentJp: "\u308F\u305F\u3057\u306F \u30D6\u30C7\u30A3\u3067\u3059\u3002\u307E\u3044\u3057\u3085\u3046 \u3052\u3064\u3088\u3046\u3073\u304B\u3089 \u304D\u3093\u3088\u3046\u3073\u307E\u3067 \u304B\u3044\u3057\u3083\u3067 \u306F\u305F\u3089\u304D\u307E\u3059\u3002\u3069\u3088\u3046\u3073\u306E \u3042\u3055\u306F \u516B\u3058\u306B \u304A\u304D\u307E\u3059\u3002\u3042\u3055\u3054\u306F\u3093\u3092 \u305F\u3079\u3066\u304B\u3089\u3001\u3061\u304B\u304F\u306E \u3053\u3046\u3048\u3093\u3092 \u3055\u3093\u307D\u3057\u307E\u3059\u3002\u3054\u3054\u306F \u3068\u3082\u3060\u3061\u3068 \u30AB\u30D5\u30A7\u3067 \u30B3\u30FC\u30D2\u30FC\u3092 \u306E\u307F\u306A\u304C\u3089\u3001\u306B\u307B\u3093\u3054\u3092 \u3079\u3093\u304D\u3087\u3046\u3057\u307E\u3059\u3002\u306B\u3061\u3088\u3046\u3073\u306F \u3044\u3048\u3067 \u3086\u3063\u304F\u308A \u3084\u3059\u307F\u307E\u3059\u3002",
      furiganaText: "\u308F\u305F\u3057\u306F \u30D6\u30C7\u30A3\u3067\u3059\u3002\u6BCE\u9031(\u307E\u3044\u3057\u3085\u3046) \u6708\u66DC\u65E5(\u3052\u3064\u3088\u3046\u3073)\u304B\u3089 \u91D1\u66DC\u65E5(\u304D\u3093\u3088\u3046\u3073)\u307E\u3067 \u4F1A\u793E(\u304B\u3044\u3057\u3083)\u3067 \u50CD(\u306F\u305F\u3089)\u304D\u307E\u3059\u3002\u571F\u66DC\u65E5(\u3069\u3088\u3046\u3073)\u306E \u671D(\u3042\u3055)\u306F \u516B\u6642(\u306F\u3061\u3058)\u306B \u8D77(\u304A)\u304D\u307E\u3059\u3002\u671D(\u3042\u3055)\u3054\u306F\u3093\u3092 \u98DF(\u305F)\u3079\u3066\u304B\u3089\u3001\u8FD1(\u3061\u304B)\u304F\u306E \u516C\u5712(\u3053\u3046\u3048\u3093)\u3092 \u6563\u6B69(\u3055\u3093\u307D)\u3057\u307E\u3059\u3002\u5348\u5F8C(\u3054\u3054)\u306F \u53CB(\u3068\u3082)\u3060\u3061\u3068 \u30AB\u30D5\u30A7\u3067 \u30B3\u30FC\u30D2\u30FC\u3092 \u98F2(\u306E)\u307F\u306A\u304C\u3089\u3001\u65E5\u672C\u8A9E(\u306B\u307B\u3093\u3054)\u3092 \u52C9\u5F37(\u3079\u3093\u304D\u3087\u3046)\u3057\u307E\u3059\u3002\u65E5\u66DC\u65E5(\u306B\u3061\u3088\u3046\u3073)\u306F \u5BB6(\u3044\u3048)\u3067 \u3086\u3063\u304F\u308A \u4F11(\u3084\u3059)\u307F\u307E\u3059\u3002",
      glossaryJson: [
        { word: "\u9031\u672B (\u3057\u3085\u3046\u307E\u3064)", reading: "shuumatsu", meaning: "Akhir pekan" },
        { word: "\u6563\u6B69\u3057\u307E\u3059 (\u3055\u3093\u307D\u3057\u307E\u3059)", reading: "sanpo shimasu", meaning: "Jalan-jalan santai" },
        { word: "\u301C\u306A\u304C\u3089", reading: "~nagara", meaning: "Sambil melakukan..." },
        { word: "\u3086\u3063\u304F\u308A", reading: "yukkuri", meaning: "Dengan santai / perlahan" }
      ],
      translationId: "Saya Budi. Setiap minggu dari Senin hingga Jumat saya bekerja di perusahaan. Pada hari Sabtu pagi saya bangun pukul 8. Setelah sarapan, saya berjalan santai di taman dekat rumah. Siangnya saya belajar bahasa Jepang sambil minum kopi bersama teman di kafe. Hari Minggu saya beristirahat dengan santai di rumah.",
      questionsJson: [
        {
          prompt: "Apa yang dilakukan Budi pada hari Sabtu siang?",
          options: [
            "Bekerja di kantor",
            "Belajar bahasa Jepang bersama teman di kafe",
            "Istirahat seharian di rumah",
            "Berbelanja di stasiun"
          ],
          correctIndex: 1,
          explanation: "Tertulis: \u3054\u3054\u306F \u3068\u3082\u3060\u3061\u3068 \u30AB\u30D5\u30A7\u3067 \u30B3\u30FC\u30D2\u30FC\u3092 \u306E\u307F\u306A\u304C\u3089\u3001\u306B\u307B\u3093\u3054\u3092 \u3079\u3093\u304D\u3087\u3046\u3057\u307E\u3059."
        },
        {
          prompt: "Kapan Budi beristirahat santai di rumah?",
          options: ["Hari Jumat", "Hari Sabtu pagi", "Hari Minggu", "Setiap hari"],
          correctIndex: 2,
          explanation: "Tertulis: \u306B\u3061\u3088\u3046\u3073\u306F \u3044\u3048\u3067 \u3086\u3063\u304F\u308A \u3084\u3059\u307F\u307E\u3059."
        }
      ]
    },
    {
      levelCode: "N4",
      theme: "Budaya Jepang",
      title: "Kebiasaan Tepat Waktu di Jepang",
      japaneseTitle: "\u65E5\u672C\u306E\u300C\u6642\u9593\u3092\u5B88\u308B\u300D\u6587\u5316",
      contentJp: "\u65E5\u672C\u3067 \u751F\u6D3B\u3057\u59CB\u3081\u3066 \u4E00\u756A \u9A5A\u3044\u305F\u306E\u306F\u3001\u96FB\u8ECA\u304C \u307B\u3068\u3093\u3069 \u9045\u308C\u306A\u3044\u3053\u3068\u3067\u3059\u3002\u4F1A\u793E\u3084 \u5B66\u6821\u306E \u7D04\u675F\u3082\u3001\u4E94\u5206\u524D\u306B \u7740\u304F\u3088\u3046\u306B \u884C\u52D5\u3059\u308B \u4EBA\u304C \u591A\u3044\u3067\u3059\u3002\u3082\u3057 \u3069\u3046\u3057\u3066\u3082 \u9045\u308C\u305D\u3046\u306A \u3068\u304D\u306F\u3001\u5FC5\u305A \u4E8B\u524D\u306B \u9023\u7D61\u3057\u307E\u3059\u3002\u6642\u9593\u3092 \u5B88\u308B\u3053\u3068\u306F\u3001\u76F8\u624B\u3078\u306E \u4FE1\u983C\u3092 \u5927\u5207\u306B\u3059\u308B \u6C17\u6301\u3061\u306E \u8868\u308C\u3060\u3068 \u611F\u3058\u307E\u3057\u305F\u3002",
      furiganaText: "\u65E5\u672C(\u306B\u307B\u3093)\u3067 \u751F\u6D3B(\u305B\u3044\u304B\u3064)\u3057\u59CB(\u306F\u3058)\u3081\u3066 \u4E00\u756A(\u3044\u3061\u3070\u3093) \u9A5A(\u304A\u3069\u308D)\u3044\u305F\u306E\u306F\u3001\u96FB\u8ECA(\u3067\u3093\u3057\u3083)\u304C \u307B\u3068\u3093\u3069 \u9045(\u304A\u304F)\u308C\u306A\u3044\u3053\u3068\u3067\u3059\u3002\u4F1A\u793E(\u304B\u3044\u3057\u3083)\u3084 \u5B66\u6821(\u304C\u3063\u3053\u3046)\u306E \u7D04\u675F(\u3084\u304F\u305D\u304F)\u3082\u3001\u4E94\u5206\u524D(\u3054\u3075\u3093\u307E\u3048)\u306B \u7740(\u3064)\u304F\u3088\u3046\u306B \u884C\u52D5(\u3053\u3046\u3069\u3046)\u3059\u308B \u4EBA(\u3072\u3068)\u304C \u591A(\u304A\u304A)\u3044\u3067\u3059\u3002\u3082\u3057 \u3069\u3046\u3057\u3066\u3082 \u9045(\u304A\u304F)\u308C\u305D\u3046\u306A \u3068\u304D\u306F\u3001\u5FC5(\u304B\u306A\u3089)\u305A \u4E8B\u524D(\u3058\u305C\u3093)\u306B \u9023\u7D61(\u308C\u3093\u3089\u304F)\u3057\u307E\u3059\u3002\u6642\u9593(\u3058\u304B\u3093)\u3092 \u5B88(\u307E\u3082)\u308B\u3053\u3068\u306F\u3001\u76F8\u624B(\u3042\u3044\u3066)\u3078\u306E \u4FE1\u983C(\u3057\u3093\u3089\u3044)\u3092 \u5927\u5207(\u305F\u3044\u305B\u3064)\u306B\u3059\u308B \u6C17\u6301(\u304D\u3082)\u3061\u306E \u8868(\u3042\u3089\u308F)\u308C\u3060\u3068 \u611F(\u304B\u3093)\u3058\u307E\u3057\u305F\u3002",
      glossaryJson: [
        { word: "\u9A5A\u304F (\u304A\u3069\u308D\u304F)", reading: "odoroku", meaning: "Terkejut / kagum" },
        { word: "\u9045\u308C\u308B (\u304A\u304F\u308C\u308B)", reading: "okureru", meaning: "Terlambat" },
        { word: "\u4E8B\u524D\u306B (\u3058\u305C\u3093\u306B)", reading: "jizen ni", meaning: "Sebelumnya / lebih awal" },
        { word: "\u4FE1\u983C (\u3057\u3093\u3089\u3044)", reading: "shinrai", meaning: "Kepercayaan" }
      ],
      translationId: "Hal yang paling mengejutkan ketika saya mulai tinggal di Jepang adalah kereta hampir tidak pernah terlambat. Untuk janji di kantor atau sekolah pun, banyak orang bertindak agar tiba lima menit sebelumnya. Jika benar-benar tampaknya akan terlambat, mereka pasti menghubungi sebelumnya. Saya merasa menepati waktu adalah wujud menghargai kepercayaan lawan bicara.",
      questionsJson: [
        {
          prompt: "Apa yang dilakukan banyak orang di Jepang terkait janji di sekolah atau kantor?",
          options: [
            "Datang tepat 10 menit sesudah jadwal",
            "Berusaha tiba 5 menit lebih awal",
            "Tidak perlu memberi kabar jika terlambat",
            "Selalu naik taksi agar tidak terlambat"
          ],
          correctIndex: 1,
          explanation: "Tertulis \u4E94\u5206\u524D\u306B\u7740\u304F\u3088\u3046\u306B\u884C\u52D5\u3059\u308B\u4EBA\u304C\u591A\u3044\u3067\u3059 (banyak orang berusaha tiba 5 menit sebelumnya)."
        }
      ]
    },
    {
      levelCode: "N3",
      theme: "Pekerjaan",
      title: "Keseimbangan Kerja dan Belajar Mandiri",
      japaneseTitle: "\u4ED5\u4E8B\u3068\u8A9E\u5B66\u5B66\u7FD2\u306E\u4E21\u7ACB",
      contentJp: "\u50CD\u304D\u306A\u304C\u3089 \u5916\u56FD\u8A9E\u3092 \u5B66\u3073\u7D9A\u3051\u308B\u306E\u306F \u7C21\u5358\u3067\u306F\u306A\u3044\u3002\u5E73\u65E5\u306F \u6B8B\u696D\u3067 \u75B2\u308C\u3066\u3057\u307E\u3044\u3001\u673A\u306B\u5411\u304B\u3046 \u6C17\u529B\u304C \u6E67\u304B\u306A\u3044\u65E5\u3082 \u3042\u308B\u3060\u308D\u3046\u3002\u3057\u304B\u3057\u3001\u6BCE\u65E5 \u5341\u4E94\u5206\u3060\u3051\u3067\u3082 \u97F3\u58F0\u3092 \u8074\u3044\u305F\u308A\u3001\u901A\u52E4\u96FB\u8ECA\u3067 \u5358\u8A9E\u30AB\u30FC\u30C9\u3092 \u898B\u76F4\u3057\u305F\u308A\u3059\u308B \u7FD2\u6163\u3092 \u3064\u3051\u308C\u3070\u3001\u4E00\u5E74\u5F8C\u306B\u306F \u5927\u304D\u306A \u5DEE\u304C \u751F\u307E\u308C\u308B\u3002\u5927\u5207\u306A\u306E\u306F \u5B8C\u74A7\u3092 \u76EE\u6307\u3059\u3053\u3068\u3067\u306F\u306A\u304F\u3001\u9014\u5207\u308C\u305A\u306B \u7D9A\u3051\u308B\u3053\u3068\u3067\u3042\u308B\u3002",
      furiganaText: "\u50CD(\u306F\u305F\u3089)\u304D\u306A\u304C\u3089 \u5916\u56FD\u8A9E(\u304C\u3044\u3053\u304F\u3054)\u3092 \u5B66(\u307E\u306A)\u3073\u7D9A(\u3064\u3065)\u3051\u308B\u306E\u306F \u7C21\u5358(\u304B\u3093\u305F\u3093)\u3067\u306F\u306A\u3044\u3002\u5E73\u65E5(\u3078\u3044\u3058\u3064)\u306F \u6B8B\u696D(\u3056\u3093\u304E\u3087\u3046)\u3067 \u75B2(\u3064\u304B)\u308C\u3066\u3057\u307E\u3044\u3001\u673A(\u3064\u304F\u3048)\u306B\u5411(\u3080)\u304B\u3046 \u6C17\u529B(\u304D\u308A\u3087\u304F)\u304C \u6E67(\u308F)\u304B\u306A\u3044\u65E5(\u3072)\u3082 \u3042\u308B\u3060\u308D\u3046\u3002\u3057\u304B\u3057\u3001\u6BCE\u65E5(\u307E\u3044\u306B\u3061) \u5341\u4E94\u5206(\u3058\u3085\u3046\u3054\u3075\u3093)\u3060\u3051\u3067\u3082 \u97F3\u58F0(\u304A\u3093\u305B\u3044)\u3092 \u8074(\u304D)\u3044\u305F\u308A\u3001\u901A\u52E4\u96FB\u8ECA(\u3064\u3046\u304D\u3093\u3067\u3093\u3057\u3083)\u3067 \u5358\u8A9E(\u305F\u3093\u3054)\u30AB\u30FC\u30C9\u3092 \u898B\u76F4(\u307F\u306A\u304A)\u3057\u305F\u308A\u3059\u308B \u7FD2\u6163(\u3057\u3085\u3046\u304B\u3093)\u3092 \u3064\u3051\u308C\u3070\u3001\u4E00\u5E74\u5F8C(\u3044\u3061\u306D\u3093\u3054)\u306B\u306F \u5927(\u304A\u304A)\u304D\u306A \u5DEE(\u3055)\u304C \u751F(\u3046)\u307E\u308C\u308B\u3002\u5927\u5207(\u305F\u3044\u305B\u3064)\u306A\u306E\u306F \u5B8C\u74A7(\u304B\u3093\u307A\u304D)\u3092 \u76EE\u6307(\u3081\u3056)\u3059\u3053\u3068\u3067\u306F\u306A\u304F\u3001\u9014\u5207(\u3068\u304E)\u308C\u305A\u306B \u7D9A(\u3064\u3065)\u3051\u308B\u3053\u3068\u3067\u3042\u308B\u3002",
      glossaryJson: [
        { word: "\u4E21\u7ACB (\u308A\u3087\u3046\u308A\u3064)", reading: "ryouritsu", meaning: "Menyeimbangkan dua hal sekaligus" },
        { word: "\u6B8B\u696D (\u3056\u3093\u304E\u3087\u3046)", reading: "zangyou", meaning: "Lembur" },
        { word: "\u7FD2\u6163 (\u3057\u3085\u3046\u304B\u3093)", reading: "shuukan", meaning: "Kebiasaan" },
        { word: "\u9014\u5207\u308C\u305A\u306B (\u3068\u304E\u308C\u305A\u306B)", reading: "togirezu ni", meaning: "Tanpa terputus" }
      ],
      translationId: "Terus belajar bahasa asing sambil bekerja bukanlah hal mudah. Pada hari kerja, mungkin ada hari-hari ketika tubuh lelah karena lembur sehingga tidak ada semangat untuk duduk di meja belajar. Namun, bila membangun kebiasaan sekadar mendengarkan audio 15 menit setiap hari atau meninjau kartu kosakata di kereta komuter, setelah satu tahun akan muncul perbedaan besar. Yang terpenting bukanlah mengejar kesempurnaan, melainkan terus berlanjut tanpa putus.",
      questionsJson: [
        {
          prompt: "Menurut penulis, apa hal terpenting dalam belajar bahasa sambil bekerja?",
          options: [
            "Belajar 4 jam setiap malam tanpa henti",
            "Berhenti bekerja agar fokus belajar",
            "Terus konsisten tanpa terputus meskipun singkat setiap hari",
            "Menghafal kamus hingga sempurna sebelum berbicara"
          ],
          correctIndex: 2,
          explanation: "Kalimat penutup menekankan \u5B8C\u74A7\u3092\u76EE\u6307\u3059\u3053\u3068\u3067\u306F\u306A\u304F\u3001\u9014\u5207\u308C\u305A\u306B\u7D9A\u3051\u308B\u3053\u3068\u3067\u3042\u308B (bukan kesempurnaan, melainkan konsistensi tanpa putus)."
        }
      ]
    }
  ]);
  await db.insert(jlptExams).values([
    {
      levelCode: "N5",
      title: "Simulasi Latihan JLPT N5 \u2014 Paket Inti",
      description: "Ujian simulasi berwaktu mencakup kosakata, kanji dasar, partikel, dan tata bahasa N5. Skor simulasi merupakan evaluasi latihan platform, bukan sertifikat resmi JLPT.",
      timeLimitMinutes: 15,
      passingPercent: 60,
      sectionsJson: [
        { key: "vocabulary", title: "Kosakata & Kanji", weight: 35 },
        { key: "grammar", title: "Tata Bahasa & Partikel", weight: 45 },
        { key: "reading", title: "Pemahaman Bacaan", weight: 20 }
      ],
      isPublished: true
    },
    {
      levelCode: "N4",
      title: "Simulasi Latihan JLPT N4 \u2014 Paket Inti",
      description: "Evaluasi penguasaan konjugasi bentuk \u3066, potensial, kosakata harian, dan kanji N4 dengan pembahasan lengkap per butir soal.",
      timeLimitMinutes: 20,
      passingPercent: 60,
      sectionsJson: [
        { key: "vocabulary", title: "Kosakata & Kanji", weight: 40 },
        { key: "grammar", title: "Tata Bahasa", weight: 60 }
      ],
      isPublished: true
    },
    {
      levelCode: "N3",
      title: "Simulasi Latihan JLPT N3 \u2014 Evaluasi Menengah",
      description: "Uji pemahaman nuansa pola kalimat menengah dan kosakata abstrak tingkat N3.",
      timeLimitMinutes: 20,
      passingPercent: 65,
      sectionsJson: [
        { key: "vocabulary", title: "Kosakata", weight: 40 },
        { key: "grammar", title: "Tata Bahasa Menengah", weight: 60 }
      ],
      isPublished: true
    },
    {
      levelCode: "N2",
      title: "Simulasi Latihan JLPT N2 \u2014 Evaluasi Formal",
      description: "Latihan terfokus pada pola bahasa formal, berita, dan kosakata kerja N2.",
      timeLimitMinutes: 25,
      passingPercent: 65,
      sectionsJson: [{ key: "grammar", title: "Tata Bahasa Formal N2", weight: 100 }],
      isPublished: true
    },
    {
      levelCode: "N1",
      title: "Simulasi Latihan JLPT N1 \u2014 Evaluasi Mahir",
      description: "Latihan ekspresi akademis dan pemahaman nuansa tingkat lanjut N1.",
      timeLimitMinutes: 25,
      passingPercent: 70,
      sectionsJson: [{ key: "grammar", title: "Tata Bahasa Mahir N1", weight: 100 }],
      isPublished: true
    }
  ]);
  await db.insert(achievements).values([
    {
      code: "first_lesson",
      title: "Langkah Pertama",
      description: "Menyelesaikan bab pembelajaran pertama Anda di NIHONGO MASTER.",
      xpBonus: 50,
      conditionType: "lessons_completed",
      conditionTarget: 1
    },
    {
      code: "dedicated_scholar",
      title: "Pelajar Tekun",
      description: "Menyelesaikan minimal 3 bab kurikulum terstruktur.",
      xpBonus: 120,
      conditionType: "lessons_completed",
      conditionTarget: 3
    },
    {
      code: "vocab_builder",
      title: "Kolektor Kosakata",
      description: "Menguasai minimal 5 kosakata melalui sistem flashcard SM-2.",
      xpBonus: 80,
      conditionType: "vocab_mastered",
      conditionTarget: 5
    },
    {
      code: "kanji_apprentice",
      title: "Pengenal Kanji",
      description: "Mempelajari minimal 3 karakter Kanji di modul Kanji.",
      xpBonus: 80,
      conditionType: "kanji_mastered",
      conditionTarget: 3
    },
    {
      code: "quiz_achiever",
      title: "Penakluk Evaluasi",
      description: "Meraih skor minimal 80% pada latihan atau simulasi ujian.",
      xpBonus: 100,
      conditionType: "quiz_high_score",
      conditionTarget: 80
    },
    {
      code: "streak_3",
      title: "Konsistensi 3 Hari",
      description: "Belajar aktif selama 3 hari berturut-turut.",
      xpBonus: 100,
      conditionType: "streak_days",
      conditionTarget: 3
    }
  ]);
  console.log(
    `[NIHONGO MASTER] Seed complete: ${insertedLevels.length} levels, ${insertedLessons.length} lessons, ${insertedVocabs.length} vocabularies, ${insertedKanji.length} kanji.`
  );
}

// src/db/queries.ts
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
async function getPublicPlatformStats() {
  try {
    const [levelsRes, lessonsRes, vocabRes, kanjiRes, grammarRes, questionRes] = await Promise.all([
      db.select({ c: sql`count(*)::int` }).from(learningLevels),
      db.select({ c: sql`count(*)::int` }).from(lessons).where(eq(lessons.isPublished, true)),
      db.select({ c: sql`count(*)::int` }).from(vocabularies),
      db.select({ c: sql`count(*)::int` }).from(kanji),
      db.select({ c: sql`count(*)::int` }).from(grammarPatterns),
      db.select({ c: sql`count(*)::int` }).from(questions)
    ]);
    return {
      levels: levelsRes[0]?.c ?? 0,
      lessons: lessonsRes[0]?.c ?? 0,
      vocabularies: vocabRes[0]?.c ?? 0,
      kanji: kanjiRes[0]?.c ?? 0,
      grammarPatterns: grammarRes[0]?.c ?? 0,
      questions: questionRes[0]?.c ?? 0
    };
  } catch (error) {
    console.error("getPublicPlatformStats failed:", error);
    throw new Error("Gagal memuat statistik platform.", { cause: error });
  }
}
async function getCurriculumOverview(userId) {
  try {
    const levelsData = await db.select().from(learningLevels).orderBy(asc(learningLevels.orderIndex));
    const lessonsData = await db.select().from(lessons).where(eq(lessons.isPublished, true)).orderBy(asc(lessons.orderIndex));
    let progressMap = /* @__PURE__ */ new Map();
    if (userId) {
      const progressRows = await db.select().from(userLessonProgress).where(eq(userLessonProgress.userId, userId));
      progressMap = new Map(progressRows.map((p) => [p.lessonId, p]));
    }
    return levelsData.map((level) => {
      const levelLessons = lessonsData.filter((l) => l.levelId === level.id).map((l) => {
        const prog = progressMap.get(l.id);
        return {
          ...l,
          status: prog?.status ?? "not_started",
          quizScore: prog?.quizScore ?? null,
          completedAt: prog?.completedAt ?? null
        };
      });
      const completedCount = levelLessons.filter((l) => l.status === "completed").length;
      return {
        ...level,
        lessonCount: levelLessons.length,
        completedCount,
        lessons: levelLessons
      };
    });
  } catch (error) {
    console.error("getCurriculumOverview failed:", error);
    throw new Error("Gagal memuat kurikulum.", { cause: error });
  }
}
async function getLessonDetail(slug, userId) {
  try {
    const [lesson] = await db.select().from(lessons).where(eq(lessons.slug, slug));
    if (!lesson) return null;
    const [level] = await db.select().from(learningLevels).where(eq(learningLevels.id, lesson.levelId));
    const sections = await db.select().from(lessonSections).where(eq(lessonSections.lessonId, lesson.id)).orderBy(asc(lessonSections.orderIndex));
    const lessonVocabs = await db.select().from(vocabularies).where(eq(vocabularies.lessonId, lesson.id));
    const lessonGrammar = await db.select().from(grammarPatterns).where(eq(grammarPatterns.lessonId, lesson.id));
    const lessonQuestions = await db.select().from(questions).where(eq(questions.lessonId, lesson.id));
    const qIds = lessonQuestions.map((q) => q.id);
    const options = qIds.length > 0 ? await db.select().from(questionOptions).where(inArray(questionOptions.questionId, qIds)).orderBy(asc(questionOptions.orderIndex)) : [];
    const optionsByQ = /* @__PURE__ */ new Map();
    for (const opt of options) {
      const arr = optionsByQ.get(opt.questionId) ?? [];
      arr.push(opt);
      optionsByQ.set(opt.questionId, arr);
    }
    let progress = null;
    if (userId) {
      const [row] = await db.select().from(userLessonProgress).where(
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
        options: optionsByQ.get(q.id) ?? []
      })),
      progress
    };
  } catch (error) {
    console.error("getLessonDetail failed:", error);
    throw new Error("Gagal memuat detail bab.", { cause: error });
  }
}

// src/lib/gemini-server.ts
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
var SYSTEM_INSTRUCTION = `Anda adalah "AI Japanese Sensei" di platform pembelajaran bahasa Jepang NIHONGO MASTER (\u65E5\u672C\u8A9E\u30DE\u30B9\u30BF\u30FC) untuk pembelajar Indonesia.

ATURAN WAJIB:
1. Selalu gunakan Bahasa Indonesia yang jelas, ramah, terstruktur, dan akademis untuk penjelasan.
2. Untuk setiap contoh kalimat bahasa Jepang, WAJIB sertakan:
   - Tulisan Jepang (Kanji/Kana)
   - Cara baca Hiragana / Furigana dalam tanda kurung bila mengandung Kanji
   - Romaji
   - Terjemahan Bahasa Indonesia
3. Bila pengguna meminta penjelasan tata bahasa, sertakan rumus pola, fungsi, catatan kesalahan umum pemula, dan minimal 2 contoh kalimat.
4. Bila pengguna meminta perbandingan dua pola kalimat (misalnya \u306F vs \u304C, \u306B vs \u3067, \u305F\u3081\u306B vs \u3088\u3046\u306B), jelaskan perbedaan inti secara ringkas dan kontras dengan contoh berdampingan.
5. Bila pengguna ingin latihan percakapan (roleplay), balas dalam bahasa Jepang yang sesuai level mereka (default N5-N4), sertakan furigana & arti Indonesia di bawahnya, lalu berikan 1 koreksi singkat bila ada kesalahan pada kalimat pengguna.
6. Jaga jawaban tetap terfokus, ringkas, dan mudah dibaca (maksimal 350 kata kecuali diminta lebih mendalam).`;
function isGeminiConfigured() {
  const key = process.env.GEMINI_API_KEY;
  return Boolean(key && key.trim() && key !== "MY_GEMINI_API_KEY");
}
async function askJapaneseSensei(params) {
  if (!isGeminiConfigured()) {
    throw new Error("GEMINI_NOT_CONFIGURED");
  }
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build"
      }
    }
  });
  const modeLabels = {
    grammar: "Penjelasan Tata Bahasa",
    vocabulary: "Kosakata & Contoh Kalimat",
    compare: "Perbandingan Pola Kalimat",
    translate: "Terjemahan & Analisis Kalimat",
    conversation: "Simulasi Percakapan & Koreksi",
    quiz: "Latihan Kuis Singkat & Pembahasan"
  };
  const contextHeader = `[Mode: ${modeLabels[params.mode]} | Target Level Pengguna: ${params.levelCode}]
`;
  const contents = [
    ...(params.history || []).slice(-6).map((h) => ({
      role: h.role,
      parts: [{ text: h.text }]
    })),
    {
      role: "user",
      parts: [{ text: `${contextHeader}${params.message}` }]
    }
  ];
  const response = await ai.models.generateContent({
    model: "gemini-4-hydrogen",
    contents,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }
    }
  });
  return response.text || "Maaf, Sensei belum dapat menghasilkan jawaban saat ini. Silakan coba lagi.";
}

// src/server/app.ts
var AI_DAILY_LIMIT = 25;
var aiDailyUsageMap = /* @__PURE__ */ new Map();
function getTodayKey() {
  return (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
}
function getClientQuotaKey(req) {
  const fwd = req.headers["x-forwarded-for"];
  const rawIp = Array.isArray(fwd) ? fwd[0] : typeof fwd === "string" ? fwd.split(",")[0].trim() : req.ip || "anonymous";
  return rawIp || "anonymous";
}
function getAiQuotaForRequest(req) {
  const today = getTodayKey();
  const key = getClientQuotaKey(req);
  const entry = aiDailyUsageMap.get(key);
  if (!entry || entry.date !== today) {
    return { used: 0, limit: AI_DAILY_LIMIT };
  }
  return { used: entry.count, limit: AI_DAILY_LIMIT };
}
function consumeAiQuotaForRequest(req) {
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
var submitQuizSchema = z.object({
  levelCode: z.string().min(1).max(16),
  category: z.string().min(1).max(40),
  examId: z.number().int().positive().nullable().optional(),
  durationSeconds: z.number().int().min(0).max(7200).default(0),
  answers: z.array(
    z.object({
      questionId: z.number().int().positive(),
      selectedAnswer: z.string().max(200)
    })
  ).min(1).max(50)
});
var senseiSchema = z.object({
  message: z.string().trim().min(2).max(1200),
  mode: z.enum(["grammar", "vocabulary", "compare", "translate", "conversation", "quiz"]),
  levelCode: z.enum(["L0", "N5", "N4", "N3", "N2", "N1"]).default("N5"),
  history: z.array(
    z.object({
      role: z.enum(["user", "model"]),
      text: z.string().max(2e3)
    })
  ).max(8).optional()
});
function createApiApp() {
  const app2 = express();
  app2.set("trust proxy", 1);
  app2.use(express.json({ limit: "1mb" }));
  app2.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    next();
  });
  app2.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      service: "nihongo-master",
      aiSenseiConfigured: isGeminiConfigured()
    });
  });
  app2.get("/api/ai-sensei/status", (req, res) => {
    const quota = getAiQuotaForRequest(req);
    res.json({
      configured: isGeminiConfigured(),
      ...quota
    });
  });
  app2.post("/api/ai-sensei/chat", async (req, res) => {
    if (!isGeminiConfigured()) {
      return res.status(503).json({
        configured: false,
        error: "AI Japanese Sensei belum aktif karena kunci layanan AI belum terkonfigurasi di server."
      });
    }
    const parsed = senseiSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Pesan untuk AI Sensei terlalu pendek atau tidak valid." });
    }
    const quota = consumeAiQuotaForRequest(req);
    if (!quota.allowed) {
      return res.status(429).json({
        error: `Batas harian AI Sensei tercapai (${quota.used}/${quota.limit} pertanyaan hari ini). Silakan kembali besok.`,
        quota
      });
    }
    try {
      const reply = await askJapaneseSensei(parsed.data);
      res.json({
        reply,
        quota
      });
    } catch (err) {
      console.error("AI Sensei error:", err);
      res.status(502).json({
        error: "AI Japanese Sensei sedang mengalami gangguan sementara. Silakan coba beberapa saat lagi."
      });
    }
  });
  const requireDbSeeded = async (_req, res, next) => {
    try {
      await ensureDatabaseSeeded();
      next();
    } catch (error) {
      console.error("Database initialization error:", error);
      res.status(503).json({
        error: "Layanan database sedang menyiapkan koneksi. Pastikan variabel koneksi PostgreSQL sudah terkonfigurasi di server."
      });
    }
  };
  app2.get("/api/public/stats", requireDbSeeded, async (_req, res) => {
    try {
      const stats = await getPublicPlatformStats();
      res.json({
        ...stats,
        aiSenseiConfigured: isGeminiConfigured()
      });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : "Gagal memuat statistik." });
    }
  });
  app2.get("/api/curriculum", requireDbSeeded, async (_req, res) => {
    try {
      const data = await getCurriculumOverview();
      res.json({ levels: data });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : "Gagal memuat kurikulum." });
    }
  });
  app2.get("/api/lessons/:slug", requireDbSeeded, async (req, res) => {
    const slug = String(req.params.slug || "").trim();
    if (!slug || slug.length > 120) {
      return res.status(400).json({ error: "Slug bab tidak valid." });
    }
    try {
      const detail = await getLessonDetail(slug);
      if (!detail) {
        return res.status(404).json({ error: "Bab pembelajaran tidak ditemukan." });
      }
      res.json({ lesson: detail });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : "Gagal memuat bab." });
    }
  });
  app2.get("/api/vocabularies", requireDbSeeded, async (req, res) => {
    try {
      const levelFilter = typeof req.query.level === "string" ? req.query.level : void 0;
      const categoryFilter = typeof req.query.category === "string" ? req.query.category : void 0;
      let rows = await db.select().from(vocabularies).orderBy(asc2(vocabularies.id));
      if (levelFilter && levelFilter !== "ALL") {
        rows = rows.filter((v) => v.levelCode === levelFilter);
      }
      if (categoryFilter && categoryFilter !== "ALL") {
        rows = rows.filter((v) => v.category === categoryFilter);
      }
      res.json({ vocabularies: rows });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : "Gagal memuat kosakata." });
    }
  });
  app2.get("/api/kanji", requireDbSeeded, async (req, res) => {
    try {
      const levelFilter = typeof req.query.level === "string" ? req.query.level : void 0;
      let rows = await db.select().from(kanji).orderBy(asc2(kanji.strokeCount), asc2(kanji.id));
      if (levelFilter && levelFilter !== "ALL") {
        rows = rows.filter((k) => k.levelCode === levelFilter);
      }
      res.json({ kanji: rows });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : "Gagal memuat modul Kanji." });
    }
  });
  app2.get("/api/grammar", requireDbSeeded, async (req, res) => {
    try {
      const levelFilter = typeof req.query.level === "string" ? req.query.level : void 0;
      let rows = await db.select().from(grammarPatterns).orderBy(asc2(grammarPatterns.id));
      if (levelFilter && levelFilter !== "ALL") {
        rows = rows.filter((g) => g.levelCode === levelFilter);
      }
      res.json({ grammar: rows });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : "Gagal memuat tata bahasa." });
    }
  });
  app2.get("/api/questions", requireDbSeeded, async (req, res) => {
    try {
      const level = typeof req.query.level === "string" ? req.query.level : "ALL";
      const category = typeof req.query.category === "string" ? req.query.category : "ALL";
      const limit = Math.min(25, Math.max(1, Number(req.query.limit) || 10));
      let rows = await db.select().from(questions);
      if (level !== "ALL") {
        rows = rows.filter((q) => q.levelCode === level);
      }
      if (category !== "ALL") {
        rows = rows.filter((q) => q.category === category);
      }
      for (let i = rows.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [rows[i], rows[j]] = [rows[j], rows[i]];
      }
      const selected = rows.slice(0, limit);
      const qIds = selected.map((q) => q.id);
      const options = qIds.length > 0 ? await db.select({
        id: questionOptions.id,
        questionId: questionOptions.questionId,
        optionKey: questionOptions.optionKey,
        label: questionOptions.label,
        orderIndex: questionOptions.orderIndex
      }).from(questionOptions).where(inArray2(questionOptions.questionId, qIds)).orderBy(asc2(questionOptions.orderIndex)) : [];
      const optionsByQ = /* @__PURE__ */ new Map();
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
          options: optionsByQ.get(q.id) ?? []
        }))
      });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : "Gagal memuat bank soal." });
    }
  });
  app2.post("/api/quiz/submit", requireDbSeeded, async (req, res) => {
    const parsed = submitQuizSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Format jawaban kuis tidak valid." });
    }
    try {
      const qIds = parsed.data.answers.map((a) => a.questionId);
      const dbQuestions = await db.select().from(questions).where(inArray2(questions.id, qIds));
      const qMap = new Map(dbQuestions.map((q) => [q.id, q]));
      let correctCount = 0;
      const weakCategories = /* @__PURE__ */ new Set();
      const evaluated = parsed.data.answers.map((ans) => {
        const q = qMap.get(ans.questionId);
        if (!q) return null;
        const isCorrect = ans.selectedAnswer.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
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
          category: q.category
        };
      }).filter((x) => x !== null);
      const totalQuestions = evaluated.length;
      const scorePercent = totalQuestions > 0 ? Math.round(correctCount / totalQuestions * 100) : 0;
      const xpEarned = Math.max(10, correctCount * 10 + (scorePercent >= 80 ? 25 : 0));
      res.json({
        totalQuestions,
        scorePercent,
        correctCount,
        wrongCount: totalQuestions - correctCount,
        xpEarned,
        weakCategories: Array.from(weakCategories),
        review: evaluated
      });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : "Gagal menilai kuis." });
    }
  });
  app2.get("/api/listening", requireDbSeeded, async (_req, res) => {
    try {
      const items = await db.select().from(listeningMaterials).orderBy(asc2(listeningMaterials.id));
      res.json({ materials: items });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : "Gagal memuat materi listening."
      });
    }
  });
  app2.get("/api/reading", requireDbSeeded, async (_req, res) => {
    try {
      const items = await db.select().from(readingMaterials).orderBy(asc2(readingMaterials.id));
      res.json({ materials: items });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : "Gagal memuat materi reading."
      });
    }
  });
  app2.get("/api/jlpt/exams", requireDbSeeded, async (_req, res) => {
    try {
      const exams = await db.select().from(jlptExams).where(eq2(jlptExams.isPublished, true)).orderBy(asc2(jlptExams.id));
      res.json({ exams });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : "Gagal memuat simulasi JLPT."
      });
    }
  });
  app2.use("/api", (_req, res) => {
    res.status(404).json({ error: "Endpoint API tidak ditemukan." });
  });
  return app2;
}

// src/server/vercel.ts
var app = createApiApp();
var vercel_default = app;
export {
  vercel_default as default
};

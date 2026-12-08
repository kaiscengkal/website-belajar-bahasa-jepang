import { relations } from 'drizzle-orm';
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
  uniqueIndex,
} from 'drizzle-orm/pg-core';

// 1. profiles (linked to Firebase Auth UID)
export const profiles = pgTable(
  'profiles',
  {
    id: serial('id').primaryKey(),
    uid: text('uid').notNull().unique(),
    email: text('email').notNull(),
    fullName: text('full_name').notNull(),
    avatarUrl: text('avatar_url'),
    currentLevelCode: text('current_level_code').notNull().default('L0'),
    dailyGoalMinutes: integer('daily_goal_minutes').notNull().default(20),
    xp: integer('xp').notNull().default(0),
    userLevel: integer('user_level').notNull().default(1),
    streakDays: integer('streak_days').notNull().default(0),
    lastActivityDate: text('last_activity_date'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('profiles_uid_idx').on(table.uid)]
);

// 2. user_roles
export const userRoles = pgTable(
  'user_roles',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => profiles.id, { onDelete: 'cascade' })
      .notNull(),
    role: text('role').notNull().default('student'), // 'student' | 'admin'
    assignedAt: timestamp('assigned_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('user_roles_user_role_idx').on(table.userId, table.role)]
);

// 3. learning_levels
export const learningLevels = pgTable('learning_levels', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(), // L0, N5, N4, N3, N2, N1
  title: text('title').notNull(),
  japaneseTitle: text('japanese_title').notNull(),
  subtitle: text('subtitle').notNull(),
  description: text('description').notNull(),
  status: text('status').notNull().default('available'), // available | partial | coming_soon
  orderIndex: integer('order_index').notNull(),
  estimatedHours: integer('estimated_hours').notNull().default(20),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 4. lessons
export const lessons = pgTable(
  'lessons',
  {
    id: serial('id').primaryKey(),
    levelId: integer('level_id')
      .references(() => learningLevels.id, { onDelete: 'cascade' })
      .notNull(),
    slug: text('slug').notNull().unique(),
    chapterNumber: integer('chapter_number').notNull(),
    title: text('title').notNull(),
    japaneseTitle: text('japanese_title').notNull(),
    summary: text('summary').notNull(),
    objectives: jsonb('objectives').$type<string[]>().notNull().default([]),
    notes: text('notes').notNull().default(''),
    commonMistakes: jsonb('common_mistakes').$type<string[]>().notNull().default([]),
    isPublished: boolean('is_published').notNull().default(true),
    xpReward: integer('xp_reward').notNull().default(50),
    orderIndex: integer('order_index').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('lessons_level_idx').on(table.levelId)]
);

// 5. lesson_sections
export const lessonSections = pgTable(
  'lesson_sections',
  {
    id: serial('id').primaryKey(),
    lessonId: integer('lesson_id')
      .references(() => lessons.id, { onDelete: 'cascade' })
      .notNull(),
    sectionType: text('section_type').notNull(), // theory | grammar | examples | dialogue | cultural
    title: text('title').notNull(),
    content: text('content').notNull(),
    formula: text('formula'),
    examples: jsonb('examples')
      .$type<
        Array<{
          jp: string;
          furigana?: string;
          romaji: string;
          id: string;
          speaker?: string;
        }>
      >()
      .notNull()
      .default([]),
    orderIndex: integer('order_index').notNull(),
  },
  (table) => [index('lesson_sections_lesson_idx').on(table.lessonId)]
);

// 6. vocabularies
export const vocabularies = pgTable(
  'vocabularies',
  {
    id: serial('id').primaryKey(),
    levelCode: text('level_code').notNull(),
    lessonId: integer('lesson_id').references(() => lessons.id, { onDelete: 'set null' }),
    japanese: text('japanese').notNull(),
    kanji: text('kanji'),
    hiragana: text('hiragana').notNull(),
    katakana: text('katakana'),
    romaji: text('romaji').notNull(),
    meaningId: text('meaning_id').notNull(),
    category: text('category').notNull(),
    partOfSpeech: text('part_of_speech').notNull().default('Kata Benda'),
    exampleJp: text('example_jp').notNull(),
    exampleRomaji: text('example_romaji').notNull(),
    exampleId: text('example_id').notNull(),
    audioText: text('audio_text').notNull(),
  },
  (table) => [
    index('vocabularies_level_idx').on(table.levelCode),
    index('vocabularies_category_idx').on(table.category),
  ]
);

// 7. kanji
export const kanji = pgTable(
  'kanji',
  {
    id: serial('id').primaryKey(),
    character: text('character').notNull().unique(),
    meaningId: text('meaning_id').notNull(),
    onyomi: text('onyomi').notNull(),
    kunyomi: text('kunyomi').notNull(),
    strokeCount: integer('stroke_count').notNull(),
    strokeOrderHint: text('stroke_order_hint').notNull(),
    radical: text('radical').notNull(),
    levelCode: text('level_code').notNull(),
    exampleWords: jsonb('example_words')
      .$type<Array<{ word: string; reading: string; romaji: string; meaning: string }>>()
      .notNull()
      .default([]),
    exampleSentenceJp: text('example_sentence_jp').notNull(),
    exampleSentenceRomaji: text('example_sentence_romaji').notNull(),
    exampleSentenceId: text('example_sentence_id').notNull(),
  },
  (table) => [index('kanji_level_idx').on(table.levelCode)]
);

// 8. grammar_patterns
export const grammarPatterns = pgTable(
  'grammar_patterns',
  {
    id: serial('id').primaryKey(),
    levelCode: text('level_code').notNull(),
    lessonId: integer('lesson_id').references(() => lessons.id, { onDelete: 'set null' }),
    pattern: text('pattern').notNull(),
    romaji: text('romaji').notNull(),
    formula: text('formula').notNull(),
    functionDesc: text('function_desc').notNull(),
    explanationId: text('explanation_id').notNull(),
    positiveExample: jsonb('positive_example')
      .$type<{ jp: string; romaji: string; id: string }>()
      .notNull(),
    negativeExample: jsonb('negative_example').$type<{
      jp: string;
      romaji: string;
      id: string;
    } | null>(),
    pastExample: jsonb('past_example').$type<{
      jp: string;
      romaji: string;
      id: string;
    } | null>(),
    usageNotes: text('usage_notes').notNull(),
    comparisonNotes: text('comparison_notes').notNull().default(''),
  },
  (table) => [index('grammar_level_idx').on(table.levelCode)]
);

// 9. questions
export const questions = pgTable(
  'questions',
  {
    id: serial('id').primaryKey(),
    levelCode: text('level_code').notNull(),
    lessonId: integer('lesson_id').references(() => lessons.id, { onDelete: 'set null' }),
    category: text('category').notNull(), // vocabulary | grammar | kanji | particle | reading | listening | kana
    questionType: text('question_type').notNull(), // multiple_choice | true_false | fill_blank | arrange_words | particle | kanji_reading | translation | listening | reading
    difficulty: text('difficulty').notNull().default('dasar'), // dasar | menengah | lanjut
    prompt: text('prompt').notNull(),
    japanesePrompt: text('japanese_prompt'),
    audioText: text('audio_text'),
    correctAnswer: text('correct_answer').notNull(),
    explanationId: text('explanation_id').notNull(),
    points: integer('points').notNull().default(10),
  },
  (table) => [
    index('questions_level_idx').on(table.levelCode),
    index('questions_category_idx').on(table.category),
  ]
);

// 10. question_options
export const questionOptions = pgTable(
  'question_options',
  {
    id: serial('id').primaryKey(),
    questionId: integer('question_id')
      .references(() => questions.id, { onDelete: 'cascade' })
      .notNull(),
    optionKey: text('option_key').notNull(), // A, B, C, D
    label: text('label').notNull(),
    isCorrect: boolean('is_correct').notNull().default(false),
    orderIndex: integer('order_index').notNull(),
  },
  (table) => [index('question_options_q_idx').on(table.questionId)]
);

// 23. jlpt_exams (declared before quiz_attempts for FK reference)
export const jlptExams = pgTable('jlpt_exams', {
  id: serial('id').primaryKey(),
  levelCode: text('level_code').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  timeLimitMinutes: integer('time_limit_minutes').notNull().default(25),
  passingPercent: integer('passing_percent').notNull().default(60),
  sectionsJson: jsonb('sections_json')
    .$type<Array<{ key: string; title: string; weight: number }>>()
    .notNull()
    .default([]),
  isPublished: boolean('is_published').notNull().default(true),
});

// 11. quiz_attempts
export const quizAttempts = pgTable(
  'quiz_attempts',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => profiles.id, { onDelete: 'cascade' })
      .notNull(),
    examId: integer('exam_id').references(() => jlptExams.id, { onDelete: 'set null' }),
    levelCode: text('level_code').notNull(),
    category: text('category').notNull(),
    totalQuestions: integer('total_questions').notNull(),
    correctCount: integer('correct_count').notNull(),
    scorePercent: integer('score_percent').notNull(),
    xpEarned: integer('xp_earned').notNull().default(0),
    durationSeconds: integer('duration_seconds').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('quiz_attempts_user_idx').on(table.userId)]
);

// 12. quiz_answers
export const quizAnswers = pgTable(
  'quiz_answers',
  {
    id: serial('id').primaryKey(),
    attemptId: integer('attempt_id')
      .references(() => quizAttempts.id, { onDelete: 'cascade' })
      .notNull(),
    questionId: integer('question_id')
      .references(() => questions.id, { onDelete: 'cascade' })
      .notNull(),
    selectedAnswer: text('selected_answer').notNull(),
    isCorrect: boolean('is_correct').notNull(),
  },
  (table) => [index('quiz_answers_attempt_idx').on(table.attemptId)]
);

// 13. flashcards
export const flashcards = pgTable('flashcards', {
  id: serial('id').primaryKey(),
  vocabularyId: integer('vocabulary_id').references(() => vocabularies.id, {
    onDelete: 'cascade',
  }),
  kanjiId: integer('kanji_id').references(() => kanji.id, { onDelete: 'cascade' }),
  deckName: text('deck_name').notNull(),
  levelCode: text('level_code').notNull(),
  frontText: text('front_text').notNull(),
  frontSubtext: text('front_subtext').notNull(),
  backMeaning: text('back_meaning').notNull(),
  backExample: text('back_example').notNull(),
});

// 14. user_vocabulary_progress (SM-2 Spaced Repetition)
export const userVocabularyProgress = pgTable(
  'user_vocabulary_progress',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => profiles.id, { onDelete: 'cascade' })
      .notNull(),
    vocabularyId: integer('vocabulary_id')
      .references(() => vocabularies.id, { onDelete: 'cascade' })
      .notNull(),
    status: text('status').notNull().default('learning'), // new | learning | mastered
    easeFactor: real('ease_factor').notNull().default(2.5),
    intervalDays: integer('interval_days').notNull().default(1),
    repetitions: integer('repetitions').notNull().default(0),
    nextReviewAt: timestamp('next_review_at').defaultNow().notNull(),
    lastReviewedAt: timestamp('last_reviewed_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('user_vocab_unique_idx').on(table.userId, table.vocabularyId),
  ]
);

// 15. user_kanji_progress
export const userKanjiProgress = pgTable(
  'user_kanji_progress',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => profiles.id, { onDelete: 'cascade' })
      .notNull(),
    kanjiId: integer('kanji_id')
      .references(() => kanji.id, { onDelete: 'cascade' })
      .notNull(),
    status: text('status').notNull().default('learning'), // new | learning | mastered
    practiceCount: integer('practice_count').notNull().default(1),
    lastReviewedAt: timestamp('last_reviewed_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('user_kanji_unique_idx').on(table.userId, table.kanjiId)]
);

// 16. user_lesson_progress
export const userLessonProgress = pgTable(
  'user_lesson_progress',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => profiles.id, { onDelete: 'cascade' })
      .notNull(),
    lessonId: integer('lesson_id')
      .references(() => lessons.id, { onDelete: 'cascade' })
      .notNull(),
    status: text('status').notNull().default('in_progress'), // not_started | in_progress | completed
    quizScore: integer('quiz_score'),
    completedAt: timestamp('completed_at'),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('user_lesson_unique_idx').on(table.userId, table.lessonId)]
);

// 17. listening_materials
export const listeningMaterials = pgTable('listening_materials', {
  id: serial('id').primaryKey(),
  levelCode: text('level_code').notNull(),
  category: text('category').notNull(),
  title: text('title').notNull(),
  speakerCount: integer('speaker_count').notNull().default(2),
  transcriptJp: text('transcript_jp').notNull(),
  furiganaText: text('furigana_text').notNull(),
  romajiText: text('romaji_text').notNull(),
  translationId: text('translation_id').notNull(),
  questionsJson: jsonb('questions_json')
    .$type<
      Array<{
        prompt: string;
        options: string[];
        correctIndex: number;
        explanation: string;
      }>
    >()
    .notNull()
    .default([]),
});

// 18. reading_materials
export const readingMaterials = pgTable('reading_materials', {
  id: serial('id').primaryKey(),
  levelCode: text('level_code').notNull(),
  theme: text('theme').notNull(),
  title: text('title').notNull(),
  japaneseTitle: text('japanese_title').notNull(),
  contentJp: text('content_jp').notNull(),
  furiganaText: text('furigana_text').notNull(),
  glossaryJson: jsonb('glossary_json')
    .$type<Array<{ word: string; reading: string; meaning: string }>>()
    .notNull()
    .default([]),
  translationId: text('translation_id').notNull(),
  questionsJson: jsonb('questions_json')
    .$type<
      Array<{
        prompt: string;
        options: string[];
        correctIndex: number;
        explanation: string;
      }>
    >()
    .notNull()
    .default([]),
});

// 19. user_favorites
export const userFavorites = pgTable(
  'user_favorites',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => profiles.id, { onDelete: 'cascade' })
      .notNull(),
    itemType: text('item_type').notNull(), // vocabulary | kanji | grammar | lesson
    itemId: integer('item_id').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('user_fav_unique_idx').on(table.userId, table.itemType, table.itemId),
  ]
);

// 20. achievements
export const achievements = pgTable('achievements', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  xpBonus: integer('xp_bonus').notNull().default(50),
  conditionType: text('condition_type').notNull(),
  conditionTarget: integer('condition_target').notNull().default(1),
});

// 21. user_achievements
export const userAchievements = pgTable(
  'user_achievements',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => profiles.id, { onDelete: 'cascade' })
      .notNull(),
    achievementId: integer('achievement_id')
      .references(() => achievements.id, { onDelete: 'cascade' })
      .notNull(),
    unlockedAt: timestamp('unlocked_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('user_achievement_unique_idx').on(table.userId, table.achievementId),
  ]
);

// 22. daily_activity
export const dailyActivity = pgTable(
  'daily_activity',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => profiles.id, { onDelete: 'cascade' })
      .notNull(),
    activityDate: text('activity_date').notNull(), // YYYY-MM-DD
    xpEarned: integer('xp_earned').notNull().default(0),
    lessonsCompleted: integer('lessons_completed').notNull().default(0),
    cardsReviewed: integer('cards_reviewed').notNull().default(0),
    quizzesCompleted: integer('quizzes_completed').notNull().default(0),
    minutesStudied: integer('minutes_studied').notNull().default(0),
  },
  (table) => [
    uniqueIndex('daily_activity_user_date_idx').on(table.userId, table.activityDate),
  ]
);

// 24. ai_sensei_usage (server-side daily quota tracking)
export const aiSenseiUsage = pgTable(
  'ai_sensei_usage',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => profiles.id, { onDelete: 'cascade' })
      .notNull(),
    usageDate: text('usage_date').notNull(), // YYYY-MM-DD
    requestCount: integer('request_count').notNull().default(0),
  },
  (table) => [
    uniqueIndex('ai_sensei_user_date_idx').on(table.userId, table.usageDate),
  ]
);

// Relations
export const profilesRelations = relations(profiles, ({ many }) => ({
  roles: many(userRoles),
  lessonProgress: many(userLessonProgress),
  vocabularyProgress: many(userVocabularyProgress),
  kanjiProgress: many(userKanjiProgress),
  quizAttempts: many(quizAttempts),
  favorites: many(userFavorites),
  achievements: many(userAchievements),
  dailyActivities: many(dailyActivity),
}));

export const learningLevelsRelations = relations(learningLevels, ({ many }) => ({
  lessons: many(lessons),
}));

export const lessonsRelations = relations(lessons, ({ one, many }) => ({
  level: one(learningLevels, {
    fields: [lessons.levelId],
    references: [learningLevels.id],
  }),
  sections: many(lessonSections),
  vocabularies: many(vocabularies),
  grammarPatterns: many(grammarPatterns),
  questions: many(questions),
}));

export const questionsRelations = relations(questions, ({ many }) => ({
  options: many(questionOptions),
}));

export const questionOptionsRelations = relations(questionOptions, ({ one }) => ({
  question: one(questions, {
    fields: [questionOptions.questionId],
    references: [questions.id],
  }),
}));

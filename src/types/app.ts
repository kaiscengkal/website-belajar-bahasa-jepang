export type LevelCode = 'L0' | 'N5' | 'N4' | 'N3' | 'N2' | 'N1';

export type WorkspaceTab =
  | 'dashboard'
  | 'curriculum'
  | 'kana'
  | 'vocabulary'
  | 'kanji'
  | 'grammar'
  | 'practice'
  | 'skills'
  | 'sensei'
  | 'admin';

export interface UserProfile {
  id: number;
  uid: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  currentLevelCode: LevelCode;
  dailyGoalMinutes: number;
  xp: number;
  userLevel: number;
  streakDays: number;
  lastActivityDate: string | null;
}

export interface PublicStats {
  levels: number;
  lessons: number;
  vocabularies: number;
  kanji: number;
  grammarPatterns: number;
  questions: number;
  aiSenseiConfigured: boolean;
}

export interface LessonSummary {
  id: number;
  levelId: number;
  slug: string;
  chapterNumber: number;
  title: string;
  japaneseTitle: string;
  summary: string;
  objectives: string[];
  notes: string;
  commonMistakes: string[];
  xpReward: number;
  orderIndex: number;
  status: 'not_started' | 'in_progress' | 'completed';
  quizScore: number | null;
  completedAt: string | null;
}

export interface CurriculumLevel {
  id: number;
  code: LevelCode;
  title: string;
  japaneseTitle: string;
  subtitle: string;
  description: string;
  status: 'available' | 'partial' | 'coming_soon';
  orderIndex: number;
  estimatedHours: number;
  lessonCount: number;
  completedCount: number;
  lessons: LessonSummary[];
}

export interface LessonSection {
  id: number;
  sectionType: string;
  title: string;
  content: string;
  formula: string | null;
  examples: Array<{
    jp: string;
    furigana?: string;
    romaji: string;
    id: string;
    speaker?: string;
  }>;
  orderIndex: number;
}

export interface VocabularyItem {
  id: number;
  levelCode: string;
  lessonId: number | null;
  japanese: string;
  kanji: string | null;
  hiragana: string;
  katakana: string | null;
  romaji: string;
  meaningId: string;
  category: string;
  partOfSpeech: string;
  exampleJp: string;
  exampleRomaji: string;
  exampleId: string;
  audioText: string;
  progress?: {
    status: string;
    easeFactor: number;
    intervalDays: number;
    repetitions: number;
    nextReviewAt: string | null;
    lastReviewedAt: string | null;
  };
  isFavorite?: boolean;
}

export interface KanjiItem {
  id: number;
  character: string;
  meaningId: string;
  onyomi: string;
  kunyomi: string;
  strokeCount: number;
  strokeOrderHint: string;
  radical: string;
  levelCode: string;
  exampleWords: Array<{
    word: string;
    reading: string;
    romaji: string;
    meaning: string;
  }>;
  exampleSentenceJp: string;
  exampleSentenceRomaji: string;
  exampleSentenceId: string;
  status?: string;
  practiceCount?: number;
  isFavorite?: boolean;
}

export interface GrammarItem {
  id: number;
  levelCode: string;
  lessonId: number | null;
  pattern: string;
  romaji: string;
  formula: string;
  functionDesc: string;
  explanationId: string;
  positiveExample: { jp: string; romaji: string; id: string };
  negativeExample: { jp: string; romaji: string; id: string } | null;
  pastExample: { jp: string; romaji: string; id: string } | null;
  usageNotes: string;
  comparisonNotes: string;
  isFavorite?: boolean;
}

export interface QuizOption {
  id: number;
  questionId: number;
  optionKey: string;
  label: string;
  orderIndex: number;
}

export interface QuizQuestion {
  id: number;
  levelCode: string;
  category: string;
  questionType: string;
  difficulty: string;
  prompt: string;
  japanesePrompt: string | null;
  audioText: string | null;
  points: number;
  options: QuizOption[];
  correctAnswer?: string;
  explanationId?: string;
}

export interface LessonDetail extends LessonSummary {
  level: CurriculumLevel;
  sections: LessonSection[];
  vocabularies: VocabularyItem[];
  grammarPatterns: GrammarItem[];
  questions: QuizQuestion[];
  progress: {
    status: string;
    quizScore: number | null;
    completedAt: string | null;
  } | null;
}

export interface ListeningItem {
  id: number;
  levelCode: string;
  category: string;
  title: string;
  speakerCount: number;
  transcriptJp: string;
  furiganaText: string;
  romajiText: string;
  translationId: string;
  questionsJson: Array<{
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }>;
}

export interface ReadingItem {
  id: number;
  levelCode: string;
  theme: string;
  title: string;
  japaneseTitle: string;
  contentJp: string;
  furiganaText: string;
  glossaryJson: Array<{ word: string; reading: string; meaning: string }>;
  translationId: string;
  questionsJson: Array<{
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }>;
}

export interface JlptExamItem {
  id: number;
  levelCode: string;
  title: string;
  description: string;
  timeLimitMinutes: number;
  passingPercent: number;
  sectionsJson: Array<{ key: string; title: string; weight: number }>;
}

export interface DashboardPayload {
  profile: UserProfile;
  summary: {
    overallPercent: number;
    completedLessonsCount: number;
    totalLessonsCount: number;
    masteredVocabCount: number;
    learningVocabCount: number;
    totalVocabCount: number;
    studiedKanjiCount: number;
    masteredKanjiCount: number;
    totalKanjiCount: number;
    quizCount: number;
    avgQuizScore: number;
  };
  todayActivity: {
    activityDate: string;
    xpEarned: number;
    lessonsCompleted: number;
    cardsReviewed: number;
    quizzesCompleted: number;
    minutesStudied: number;
  };
  lastLesson: (LessonSummary & { levelCode: string; levelTitle: string }) | null;
  nextRecommended: (LessonSummary & { levelCode: string; levelTitle: string }) | null;
  recentAttempts: Array<{
    id: number;
    levelCode: string;
    category: string;
    totalQuestions: number;
    correctCount: number;
    scorePercent: number;
    xpEarned: number;
    createdAt: string;
  }>;
  activityHistory: Array<{
    activityDate: string;
    xpEarned: number;
    lessonsCompleted: number;
    cardsReviewed: number;
    quizzesCompleted: number;
    minutesStudied: number;
  }>;
  achievements: Array<{
    id: number;
    code: string;
    title: string;
    description: string;
    xpBonus: number;
    unlocked: boolean;
    unlockedAt: string | null;
  }>;
}

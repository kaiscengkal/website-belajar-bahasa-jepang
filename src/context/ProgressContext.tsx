import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  AllLocalProgress,
  DEFAULT_STATS_META,
  idbCompleteLesson,
  idbRecordPracticeBonus,
  idbRestoreAllProgress,
  idbReviewVocabularySm2,
  idbSaveQuizAttempt,
  idbToggleFavorite,
  idbUpdateKanjiProgress,
  loadAllLocalProgress,
  LocalKanjiProgress,
  LocalQuizAttempt,
  LocalVocabProgress,
  ProgressBackupFile,
  validateBackupPayload,
} from '../lib/indexedDb';
import {
  DEFAULT_SETTINGS,
  loadLocalSettings,
  LocalUserSettings,
  saveLocalSettings,
} from '../lib/localSettings';

interface ProgressContextValue {
  ready: boolean;
  settings: LocalUserSettings;
  progress: AllLocalProgress;
  updateSettings: (patch: Partial<LocalUserSettings>) => void;
  completeLesson: (
    lessonId: number,
    slug: string,
    xpReward: number
  ) => Promise<{ alreadyCompleted: boolean; xpAwarded: number }>;
  reviewVocabulary: (vocabularyId: number, quality: number) => Promise<LocalVocabProgress>;
  updateKanji: (
    kanjiId: number,
    status: 'learning' | 'mastered'
  ) => Promise<LocalKanjiProgress>;
  toggleFavorite: (
    itemType: 'vocabulary' | 'kanji' | 'grammar' | 'lesson',
    itemId: number
  ) => Promise<boolean>;
  saveQuizAttempt: (
    attempt: Omit<LocalQuizAttempt, 'id' | 'createdAt'>
  ) => Promise<LocalQuizAttempt>;
  recordPracticeBonus: (minutes: number, xp: number) => Promise<void>;
  exportBackupJson: () => ProgressBackupFile;
  restoreBackupJson: (rawJson: string) => Promise<ProgressBackupFile>;
  refreshLocalProgress: () => Promise<void>;
}

const EMPTY_PROGRESS: AllLocalProgress = {
  stats: { ...DEFAULT_STATS_META },
  lessons: [],
  vocabularies: [],
  kanji: [],
  quizAttempts: [],
  favorites: [],
  dailyActivity: [],
  achievements: [],
};

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState<LocalUserSettings>(() => loadLocalSettings());
  const [progress, setProgress] = useState<AllLocalProgress>(EMPTY_PROGRESS);

  const refreshLocalProgress = useCallback(async () => {
    try {
      const data = await loadAllLocalProgress();
      setProgress(data);
    } catch (err) {
      console.error('Gagal membaca progres lokal IndexedDB:', err);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    setSettings(loadLocalSettings());
    refreshLocalProgress();
  }, [refreshLocalProgress]);

  const updateSettings = useCallback((patch: Partial<LocalUserSettings>) => {
    setSettings((prev) => saveLocalSettings({ ...prev, ...patch }));
  }, []);

  const completeLesson = useCallback(
    async (lessonId: number, slug: string, xpReward: number) => {
      const result = await idbCompleteLesson(lessonId, slug, xpReward);
      await refreshLocalProgress();
      return result;
    },
    [refreshLocalProgress]
  );

  const reviewVocabulary = useCallback(
    async (vocabularyId: number, quality: number) => {
      const result = await idbReviewVocabularySm2(vocabularyId, quality);
      await refreshLocalProgress();
      return result;
    },
    [refreshLocalProgress]
  );

  const updateKanji = useCallback(
    async (kanjiId: number, status: 'learning' | 'mastered') => {
      const result = await idbUpdateKanjiProgress(kanjiId, status);
      await refreshLocalProgress();
      return result;
    },
    [refreshLocalProgress]
  );

  const toggleFavorite = useCallback(
    async (itemType: 'vocabulary' | 'kanji' | 'grammar' | 'lesson', itemId: number) => {
      const result = await idbToggleFavorite(itemType, itemId);
      await refreshLocalProgress();
      return result;
    },
    [refreshLocalProgress]
  );

  const saveQuizAttempt = useCallback(
    async (attempt: Omit<LocalQuizAttempt, 'id' | 'createdAt'>) => {
      const result = await idbSaveQuizAttempt(attempt);
      await refreshLocalProgress();
      return result;
    },
    [refreshLocalProgress]
  );

  const recordPracticeBonus = useCallback(
    async (minutes: number, xp: number) => {
      await idbRecordPracticeBonus(minutes, xp);
      await refreshLocalProgress();
    },
    [refreshLocalProgress]
  );

  const exportBackupJson = useCallback((): ProgressBackupFile => {
    return {
      app: 'NIHONGO_MASTER',
      version: 1,
      exportedAt: new Date().toISOString(),
      settings,
      progress,
    };
  }, [settings, progress]);

  const restoreBackupJson = useCallback(
    async (rawJson: string): Promise<ProgressBackupFile> => {
      let parsed: unknown;
      try {
        parsed = JSON.parse(rawJson);
      } catch {
        throw new Error('File bukan format JSON yang valid.');
      }
      const validated = validateBackupPayload(parsed);
      await idbRestoreAllProgress(validated);
      const savedSettings = saveLocalSettings(validated.settings ?? DEFAULT_SETTINGS);
      setSettings(savedSettings);
      await refreshLocalProgress();
      return validated;
    },
    [refreshLocalProgress]
  );

  return (
    <ProgressContext.Provider
      value={{
        ready,
        settings,
        progress,
        updateSettings,
        completeLesson,
        reviewVocabulary,
        updateKanji,
        toggleFavorite,
        saveQuizAttempt,
        recordPracticeBonus,
        exportBackupJson,
        restoreBackupJson,
        refreshLocalProgress,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress harus digunakan di dalam ProgressProvider.');
  }
  return ctx;
}

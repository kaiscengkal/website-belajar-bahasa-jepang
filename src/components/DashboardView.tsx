import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Download,
  Flame,
  GraduationCap,
  HardDrive,
  Layers,
  Sparkles,
  Target,
  Upload,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { CurriculumLevel, LevelCode, PublicStats, WorkspaceTab } from '../types/app';
import { useProgress } from '../context/ProgressContext';
import {
  ACHIEVEMENT_CATALOG,
  getTodayDateStr,
  ProgressBackupFile,
  validateBackupPayload,
} from '../lib/indexedDb';

interface DashboardViewProps {
  onNavigate: (tab: WorkspaceTab, lessonSlug?: string) => void;
}

const LEVELS: LevelCode[] = ['L0', 'N5', 'N4', 'N3', 'N2', 'N1'];

function formatLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function DashboardView({ onNavigate }: DashboardViewProps) {
  const { ready, settings, progress, updateSettings, exportBackupJson, restoreBackupJson } =
    useProgress();

  const [levels, setLevels] = useState<CurriculumLevel[]>([]);
  const [publicStats, setPublicStats] = useState<PublicStats | null>(null);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  // Local profile name editor
  const [nameInput, setNameInput] = useState(settings.displayName);
  const [nameSavedNotice, setNameSavedNotice] = useState(false);

  // Backup & Restore state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [backupNotice, setBackupNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [pendingRestore, setPendingRestore] = useState<{
    rawText: string;
    preview: ProgressBackupFile;
    fileName: string;
  } | null>(null);
  const [restoring, setRestoring] = useState(false);

  useEffect(() => {
    setNameInput(settings.displayName);
  }, [settings.displayName]);

  const loadCatalog = useCallback(async () => {
    setLoadingCatalog(true);
    setCatalogError(null);
    try {
      const [currRes, statsRes] = await Promise.all([
        apiRequest<{ levels: CurriculumLevel[] }>('/api/curriculum'),
        apiRequest<PublicStats>('/api/public/stats'),
      ]);
      setLevels(currRes.levels);
      setPublicStats(statsRes);
    } catch (err) {
      setCatalogError(err instanceof Error ? err.message : 'Gagal memuat katalog kurikulum.');
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const computed = useMemo(() => {
    const completedLessonIds = new Set(
      progress.lessons.filter((l) => l.status === 'completed').map((l) => l.lessonId)
    );
    const allLessons = levels.flatMap((lvl) =>
      lvl.lessons.map((les) => ({
        ...les,
        levelCode: lvl.code,
      }))
    );

    const totalLessonsCount = allLessons.length || publicStats?.lessons || 0;
    const completedLessonsCount = completedLessonIds.size;
    const overallPercent =
      totalLessonsCount > 0
        ? Math.min(100, Math.round((completedLessonsCount / totalLessonsCount) * 100))
        : 0;

    // Prefer next uncompleted lesson in user's selected focus level, otherwise first uncompleted lesson overall
    const nextInFocus = allLessons.find(
      (les) => les.levelCode === settings.currentLevelCode && !completedLessonIds.has(les.id)
    );
    const nextAny = allLessons.find((les) => !completedLessonIds.has(les.id));
    const nextRecommended = nextInFocus ?? nextAny ?? allLessons[0] ?? null;

    const masteredVocabCount = progress.vocabularies.filter((v) => v.status === 'mastered').length;
    const studiedKanjiCount = progress.kanji.length;
    const quizCount = progress.quizAttempts.length;
    const avgQuizScore =
      quizCount > 0
        ? Math.round(
            progress.quizAttempts.reduce((sum, a) => sum + a.scorePercent, 0) / quizCount
          )
        : 0;

    const todayKey = getTodayDateStr();
    const todayActivity = progress.dailyActivity.find((d) => d.activityDate === todayKey) ?? {
      activityDate: todayKey,
      xpEarned: 0,
      lessonsCompleted: 0,
      cardsReviewed: 0,
      quizzesCompleted: 0,
      minutesStudied: 0,
    };

    const activityByDate = new Map(progress.dailyActivity.map((a) => [a.activityDate, a]));
    const last28Days = Array.from({ length: 28 }, (_, idx) => {
      const d = new Date();
      d.setDate(d.getDate() - (27 - idx));
      const key = formatLocalDateKey(d);
      return {
        date: key,
        xp: activityByDate.get(key)?.xpEarned ?? 0,
        minutes: activityByDate.get(key)?.minutesStudied ?? 0,
      };
    });

    const unlockedMap = new Map(progress.achievements.map((a) => [a.code, a.unlockedAt]));
    const achievements = ACHIEVEMENT_CATALOG.map((ach) => ({
      ...ach,
      unlocked: unlockedMap.has(ach.code),
      unlockedAt: unlockedMap.get(ach.code) ?? null,
    }));

    return {
      totalLessonsCount,
      completedLessonsCount,
      overallPercent,
      nextRecommended,
      masteredVocabCount,
      studiedKanjiCount,
      totalVocabCount: publicStats?.vocabularies ?? 0,
      totalKanjiCount: publicStats?.kanji ?? 0,
      quizCount,
      avgQuizScore,
      todayActivity,
      last28Days,
      achievements,
      favoritesCount: progress.favorites.length,
    };
  }, [levels, publicStats, progress, settings.currentLevelCode]);

  const handleSaveDisplayName = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = nameInput.trim();
    if (!clean) return;
    updateSettings({ displayName: clean });
    setNameSavedNotice(true);
    window.setTimeout(() => setNameSavedNotice(false), 2200);
  };

  const handleDownloadBackup = () => {
    setBackupNotice(null);
    try {
      const payload = exportBackupJson();
      const jsonString = JSON.stringify(payload, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `nihongo-master-backup-${getTodayDateStr()}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
      setBackupNotice({
        type: 'success',
        text: 'File backup JSON berhasil diunduh ke perangkat Anda.',
      });
    } catch (err) {
      setBackupNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal membuat file backup JSON.',
      });
    }
  };

  const handleSelectRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setBackupNotice(null);
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const rawText = await file.text();
      let parsed: unknown;
      try {
        parsed = JSON.parse(rawText);
      } catch {
        throw new Error('File yang dipilih bukan format JSON yang valid.');
      }
      const validated = validateBackupPayload(parsed);
      setPendingRestore({
        rawText,
        preview: validated,
        fileName: file.name,
      });
    } catch (err) {
      setPendingRestore(null);
      setBackupNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'File backup tidak dapat dibaca.',
      });
    }
  };

  const handleConfirmRestore = async () => {
    if (!pendingRestore) return;
    setRestoring(true);
    setBackupNotice(null);
    try {
      await restoreBackupJson(pendingRestore.rawText);
      setPendingRestore(null);
      setBackupNotice({
        type: 'success',
        text: 'Progres belajar dan pengaturan berhasil dipulihkan dari file backup JSON.',
      });
    } catch (err) {
      setBackupNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal memulihkan data backup.',
      });
    } finally {
      setRestoring(false);
    }
  };

  if (!ready || loadingCatalog) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-32 bg-white border border-[#E5E5E0] rounded-2xl" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 bg-white border border-[#E5E5E0] rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (catalogError) {
    return (
      <div className="p-6 bg-white border border-[#FECACA] rounded-2xl text-sm text-[#991B1B]">
        <p>{catalogError}</p>
        <button
          type="button"
          onClick={loadCatalog}
          className="mt-3 px-4 py-2 rounded-lg bg-[#171A21] text-white text-xs font-medium cursor-pointer"
        >
          Muat Ulang
        </button>
      </div>
    );
  }

  const xpIntoLevel = progress.stats.xp % 200;
  const xpProgressPercent = Math.min(100, Math.round((xpIntoLevel / 200) * 100));
  const dailyGoalPercent = Math.min(
    100,
    Math.round((computed.todayActivity.minutesStudied / Math.max(1, settings.dailyGoalMinutes)) * 100)
  );

  return (
    <div className="space-y-8">
      {/* Personal Header Banner */}
      <section className="bg-white border border-[#E5E5E0] rounded-2xl p-6 lg:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <p className="text-xs text-[#5A606D] mb-1">
            Level Pembelajar {progress.stats.userLevel} · Target Saat Ini:{' '}
            {settings.currentLevelCode} ·{' '}
            <span className="tabular-nums font-medium text-[#C82333]">
              {progress.stats.xp} XP
            </span>
          </p>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-[#171A21]">
            Selamat belajar, {settings.displayName}
          </h1>
          <div className="mt-3 max-w-md">
            <div className="flex justify-between text-xs text-[#5A606D] mb-1">
              <span>Progres ke Level {progress.stats.userLevel + 1}</span>
              <span className="tabular-nums">{xpIntoLevel} / 200 XP</span>
            </div>
            <div className="h-2 bg-[#EFEFE9] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#C82333] transition-all duration-300"
                style={{ width: `${xpProgressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          {computed.nextRecommended && (
            <button
              type="button"
              onClick={() => onNavigate('curriculum', computed.nextRecommended!.slug)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C82333] hover:bg-[#A91C2A] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Lanjutkan Belajar</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('vocabulary')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FAFAF8] hover:bg-[#F0F0EA] border border-[#DCDCD5] text-[#171A21] text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
          >
            <Layers className="w-4 h-4 text-[#1F2D45]" />
            <span>Mulai Flashcard</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('practice')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FAFAF8] hover:bg-[#F0F0EA] border border-[#DCDCD5] text-[#171A21] text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
          >
            <GraduationCap className="w-4 h-4 text-[#1F2D45]" />
            <span>Latihan &amp; JLPT</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('sensei')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1F2D45] hover:bg-[#172235] text-white text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>AI Sensei</span>
          </button>
        </div>
      </section>

      {/* Real Local IndexedDB Metrics Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E5E5E0] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#5A606D] mb-2">
            <span>Progres Kurikulum</span>
            <BookOpen className="w-4 h-4 text-[#C82333]" />
          </div>
          <p className="text-2xl font-bold text-[#171A21] tabular-nums">
            {computed.overallPercent}%
          </p>
          <p className="text-xs text-[#6B7280] mt-1 tabular-nums">
            {computed.completedLessonsCount} dari {computed.totalLessonsCount} bab selesai
          </p>
        </div>

        <div className="bg-white border border-[#E5E5E0] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#5A606D] mb-2">
            <span>Kosakata &amp; Kanji</span>
            <Layers className="w-4 h-4 text-[#1F2D45]" />
          </div>
          <p className="text-2xl font-bold text-[#171A21] tabular-nums">
            {computed.masteredVocabCount}{' '}
            <span className="text-sm font-normal text-[#6B7280]">kata</span> ·{' '}
            {computed.studiedKanjiCount}{' '}
            <span className="text-sm font-normal text-[#6B7280]">kanji</span>
          </p>
          <p className="text-xs text-[#6B7280] mt-1 tabular-nums">
            Dari {computed.totalVocabCount} kosakata &amp; {computed.totalKanjiCount} kanji ·{' '}
            {computed.favoritesCount} favorit
          </p>
        </div>

        <div className="bg-white border border-[#E5E5E0] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#5A606D] mb-2">
            <span>Latihan &amp; Nilai Rata-rata</span>
            <GraduationCap className="w-4 h-4 text-[#1F2D45]" />
          </div>
          <p className="text-2xl font-bold text-[#171A21] tabular-nums">
            {computed.quizCount > 0 ? `${computed.avgQuizScore}%` : '—'}
          </p>
          <p className="text-xs text-[#6B7280] mt-1 tabular-nums">
            {computed.quizCount} sesi latihan &amp; ujian tersimpan
          </p>
        </div>

        <div className="bg-white border border-[#E5E5E0] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#5A606D] mb-2">
            <span>Streak Harian</span>
            <Flame className="w-4 h-4 text-[#C82333]" />
          </div>
          <p className="text-2xl font-bold text-[#171A21] tabular-nums">
            {progress.stats.streakDays} Hari
          </p>
          <p className="text-xs text-[#6B7280] mt-1 tabular-nums">
            Hari ini: {computed.todayActivity.xpEarned} XP · {computed.todayActivity.cardsReviewed}{' '}
            kartu
          </p>
        </div>
      </section>

      {/* Main Two-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Recommended Lesson + Activity Calendar + Recent Quiz Attempts */}
        <div className="lg:col-span-7 space-y-6">
          {computed.nextRecommended && (
            <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6">
              <div className="flex items-center justify-between text-xs text-[#5A606D] mb-2">
                <span>Rekomendasi Pelajaran Selanjutnya</span>
                <span className="font-mono font-semibold text-[#C82333]">
                  {computed.nextRecommended.levelCode} · Bab{' '}
                  {computed.nextRecommended.chapterNumber}
                </span>
              </div>
              <h2 className="text-xl font-bold text-[#171A21]">
                {computed.nextRecommended.title}
              </h2>
              <p className="text-xs font-jp text-[#6B7280] mt-0.5">
                {computed.nextRecommended.japaneseTitle}
              </p>
              <p className="mt-3 text-sm text-[#5A606D] leading-relaxed">
                {computed.nextRecommended.summary}
              </p>
              <div className="mt-5 flex items-center justify-between">
                <span className="text-xs text-[#6B7280] tabular-nums">
                  Hadiah penyelesaian: +{computed.nextRecommended.xpReward} XP
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('curriculum', computed.nextRecommended!.slug)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#171A21] hover:bg-[#2A2F3A] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <span>Buka Bab Ini</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* 28-Day Activity Calendar */}
          <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-[#171A21]">Kalender Aktivitas 28 Hari</h2>
                <p className="text-xs text-[#6B7280]">
                  Intensitas warna mencerminkan perolehan XP harian Anda
                </p>
              </div>
              <span className="text-xs text-[#5A606D] tabular-nums">
                Hari ini: {computed.todayActivity.minutesStudied} / {settings.dailyGoalMinutes}{' '}
                menit
              </span>
            </div>

            <div className="grid grid-cols-7 gap-2">
              {computed.last28Days.map((day) => {
                const bg =
                  day.xp === 0
                    ? 'bg-[#F3F3EF] border-[#E5E5E0]'
                    : day.xp < 40
                    ? 'bg-[#FCA5A5]/40 border-[#FCA5A5]'
                    : day.xp < 100
                    ? 'bg-[#E11D48]/60 border-[#E11D48]/70'
                    : 'bg-[#C82333] border-[#A91C2A]';
                return (
                  <div
                    key={day.date}
                    title={`${day.date}: ${day.xp} XP (${day.minutes} menit)`}
                    className={`h-9 rounded-lg border flex items-center justify-center text-[11px] font-mono tabular-nums ${bg} ${
                      day.xp >= 40 ? 'text-white font-semibold' : 'text-[#6B7280]'
                    }`}
                  >
                    {day.date.slice(8)}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Quiz Attempts */}
          <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-[#171A21]">Riwayat Latihan &amp; Ujian</h2>
              <button
                type="button"
                onClick={() => onNavigate('practice')}
                className="text-xs font-semibold text-[#C82333] hover:underline cursor-pointer"
              >
                Kerjakan Soal Baru
              </button>
            </div>
            {progress.quizAttempts.length === 0 ? (
              <p className="text-sm text-[#6B7280]">
                Belum ada riwayat kuis. Mulailah dari bank soal atau simulasi JLPT untuk melihat
                perkembangan skor Anda.
              </p>
            ) : (
              <div className="divide-y divide-[#EFEFE9]">
                {progress.quizAttempts.slice(0, 5).map((att, idx) => (
                  <div
                    key={att.id ?? `${att.createdAt}-${idx}`}
                    className="py-3 flex items-center justify-between gap-4 text-sm"
                  >
                    <div>
                      <p className="font-medium text-[#171A21]">
                        {att.levelCode} · {att.category}
                      </p>
                      <p className="text-xs text-[#6B7280]">
                        {new Date(att.createdAt).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}{' '}
                        · {att.correctCount}/{att.totalQuestions} benar
                      </p>
                    </div>
                    <div className="text-right tabular-nums">
                      <p
                        className={`font-bold ${
                          att.scorePercent >= 70 ? 'text-[#059669]' : 'text-[#C82333]'
                        }`}
                      >
                        {att.scorePercent}%
                      </p>
                      <p className="text-xs text-[#6B7280]">+{att.xpEarned} XP</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Daily Goal Settings + Backup/Restore JSON + Achievements */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Target className="w-4 h-4 text-[#C82333]" />
              <h2 className="text-base font-bold text-[#171A21]">Target Belajar Personal</h2>
            </div>

            <div className="mb-5">
              <div className="flex justify-between text-xs text-[#5A606D] mb-1.5">
                <span>Pencapaian Harian</span>
                <span className="tabular-nums font-medium">{dailyGoalPercent}%</span>
              </div>
              <div className="h-2 bg-[#EFEFE9] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#1F2D45] transition-all"
                  style={{ width: `${dailyGoalPercent}%` }}
                />
              </div>
            </div>

            <div className="space-y-4">
              <form onSubmit={handleSaveDisplayName}>
                <label className="block text-xs font-medium text-[#5A606D] mb-1.5">
                  Nama Panggilan (Tersimpan di Browser)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={nameInput}
                    maxLength={60}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="Contoh: Rina"
                    className="flex-1 px-3 py-2 rounded-lg border border-[#E5E5E0] bg-[#FAFAF8] focus:bg-white focus:outline-none focus:border-[#1F2D45] text-xs font-medium text-[#171A21]"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-lg bg-[#171A21] hover:bg-[#2A2F3A] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Simpan
                  </button>
                </div>
                {nameSavedNotice && (
                  <p className="mt-1.5 text-[11px] text-[#059669] font-medium">
                    Nama panggilan diperbarui.
                  </p>
                )}
              </form>

              <div>
                <label className="block text-xs font-medium text-[#5A606D] mb-2">
                  Level Fokus Saat Ini
                </label>
                <div className="grid grid-cols-6 gap-1.5">
                  {LEVELS.map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => updateSettings({ currentLevelCode: code })}
                      className={`py-2 rounded-lg text-xs font-mono font-semibold border transition-colors cursor-pointer ${
                        settings.currentLevelCode === code
                          ? 'bg-[#171A21] text-white border-[#171A21]'
                          : 'bg-[#FAFAF8] text-[#5A606D] border-[#E5E5E0] hover:border-[#171A21]'
                      }`}
                    >
                      {code}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5A606D] mb-2">
                  Target Menit per Hari
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[15, 20, 30, 60].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => updateSettings({ dailyGoalMinutes: mins })}
                      className={`py-2 rounded-lg text-xs font-semibold border tabular-nums transition-colors cursor-pointer ${
                        settings.dailyGoalMinutes === mins
                          ? 'bg-[#C82333] text-white border-[#C82333]'
                          : 'bg-[#FAFAF8] text-[#5A606D] border-[#E5E5E0] hover:border-[#C82333]'
                      }`}
                    >
                      {mins} mnt
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Backup & Restore Progres JSON */}
          <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-[#1F2D45]" />
              <h2 className="text-base font-bold text-[#171A21]">
                Backup &amp; Restore Progres (JSON)
              </h2>
            </div>
            <p className="text-xs text-[#5A606D] leading-relaxed">
              Seluruh progres bab, flashcard SM-2, kanji, favorit, riwayat kuis, streak, dan
              pengaturan tersimpan otomatis di browser ini. Unduh cadangan JSON untuk menyimpan
              atau memindahkan progres ke perangkat lain.
            </p>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleDownloadBackup}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1F2D45] hover:bg-[#172235] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Unduh Backup JSON</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#FAFAF8] hover:bg-[#EFEFE9] border border-[#DCDCD5] text-[#171A21] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Pulihkan JSON</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleSelectRestoreFile}
                className="hidden"
              />
            </div>

            {pendingRestore && (
              <div className="p-4 rounded-xl bg-[#FAFAF8] border border-[#1F2D45]/30 space-y-3">
                <div>
                  <p className="text-xs font-bold text-[#171A21]">
                    Konfirmasi Pemulihan: {pendingRestore.fileName}
                  </p>
                  <p className="text-[11px] text-[#5A606D] mt-0.5 tabular-nums">
                    Diekspor:{' '}
                    {new Date(pendingRestore.preview.exportedAt).toLocaleString('id-ID')} ·{' '}
                    {pendingRestore.preview.progress.stats.xp} XP ·{' '}
                    {
                      pendingRestore.preview.progress.lessons.filter(
                        (l) => l.status === 'completed'
                      ).length
                    }{' '}
                    bab · {pendingRestore.preview.progress.vocabularies.length} kosakata ·{' '}
                    {pendingRestore.preview.progress.kanji.length} kanji ·{' '}
                    {pendingRestore.preview.progress.quizAttempts.length} kuis
                  </p>
                  <p className="text-[11px] text-[#92400E] mt-1">
                    Data progres saat ini di browser ini akan digantikan dengan isi file backup.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={restoring}
                    onClick={handleConfirmRestore}
                    className="px-3.5 py-2 rounded-lg bg-[#C82333] hover:bg-[#A91C2A] text-white text-xs font-semibold cursor-pointer"
                  >
                    {restoring ? 'Memulihkan...' : 'Terapkan Restore'}
                  </button>
                  <button
                    type="button"
                    disabled={restoring}
                    onClick={() => setPendingRestore(null)}
                    className="px-3.5 py-2 rounded-lg border border-[#DCDCD5] bg-white text-xs font-medium text-[#171A21] cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              </div>
            )}

            {backupNotice && (
              <div
                className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
                  backupNotice.type === 'success'
                    ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                    : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                }`}
              >
                {backupNotice.type === 'success' && (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>{backupNotice.text}</span>
              </div>
            )}
          </div>

          {/* Achievements */}
          <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Award className="w-4 h-4 text-[#C82333]" />
              <h2 className="text-base font-bold text-[#171A21]">Lencana Pencapaian</h2>
            </div>

            <div className="space-y-3">
              {computed.achievements.map((ach) => (
                <div
                  key={ach.id}
                  className={`p-3.5 rounded-xl border ${
                    ach.unlocked
                      ? 'bg-[#FAFAF8] border-[#1F2D45]/30'
                      : 'bg-white border-[#EFEFE9] opacity-65'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#171A21]">{ach.title}</p>
                    <span className="text-xs font-mono text-[#C82333] tabular-nums">
                      {ach.unlocked ? 'Tercapai' : `+${ach.xpBonus} XP`}
                    </span>
                  </div>
                  <p className="text-xs text-[#5A606D] mt-1">{ach.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

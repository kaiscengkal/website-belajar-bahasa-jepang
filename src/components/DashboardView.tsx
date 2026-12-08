import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Flame,
  GraduationCap,
  Layers,
  Sparkles,
  Target,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { DashboardPayload, LevelCode, WorkspaceTab } from '../types/app';
import { useAuth } from '../context/AuthContext';

interface DashboardViewProps {
  onNavigate: (tab: WorkspaceTab, lessonSlug?: string) => void;
  onRequireAuth: () => void;
}

const LEVELS: LevelCode[] = ['L0', 'N5', 'N4', 'N3', 'N2', 'N1'];

export function DashboardView({ onNavigate, onRequireAuth }: DashboardViewProps) {
  const { firebaseUser, refreshProfile } = useAuth();
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingGoal, setSavingGoal] = useState(false);

  const loadDashboard = useCallback(async () => {
    if (!firebaseUser) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const payload = await apiRequest<DashboardPayload>('/api/dashboard', {
        requireToken: true,
      });
      setData(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat dashboard.');
    } finally {
      setLoading(false);
    }
  }, [firebaseUser]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleUpdateSettings = async (patch: {
    currentLevelCode?: LevelCode;
    dailyGoalMinutes?: number;
  }) => {
    setSavingGoal(true);
    try {
      await apiRequest('/api/me', {
        method: 'PATCH',
        body: patch,
        requireToken: true,
      });
      await Promise.all([loadDashboard(), refreshProfile()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan pengaturan.');
    } finally {
      setSavingGoal(false);
    }
  };

  if (!firebaseUser) {
    return (
      <div className="bg-white border border-[#E5E5E0] rounded-2xl p-8 max-w-2xl">
        <p className="text-xs font-medium text-[#C82333] mb-2">Dashboard Personal</p>
        <h2 className="text-2xl font-bold text-[#171A21]">
          Masuk untuk melacak progres belajar Anda
        </h2>
        <p className="mt-2 text-sm text-[#5A606D] leading-relaxed">
          Anda tetap dapat menjelajahi kurikulum, tabel Hiragana &amp; Katakana, kamus kosakata,
          dan materi bacaan sebagai tamu. Masuk dengan Google untuk menyimpan penyelesaian bab,
          jadwal SM-2 flashcard, streak harian, XP, dan riwayat simulasi JLPT.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onRequireAuth}
            className="px-5 py-2.5 rounded-xl bg-[#C82333] hover:bg-[#A91C2A] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Masuk dengan Google
          </button>
          <button
            type="button"
            onClick={() => onNavigate('curriculum')}
            className="px-5 py-2.5 rounded-xl border border-[#DCDCD5] hover:bg-[#F3F3EF] text-[#171A21] text-sm font-semibold transition-colors cursor-pointer"
          >
            Jelajahi Kurikulum
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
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

  if (error || !data) {
    return (
      <div className="p-6 bg-white border border-[#FECACA] rounded-2xl text-sm text-[#991B1B]">
        <p>{error || 'Data dashboard tidak tersedia.'}</p>
        <button
          type="button"
          onClick={loadDashboard}
          className="mt-3 px-4 py-2 rounded-lg bg-[#171A21] text-white text-xs font-medium cursor-pointer"
        >
          Muat Ulang
        </button>
      </div>
    );
  }

  const { profile, summary, todayActivity, nextRecommended, recentAttempts, activityHistory, achievements } =
    data;

  const xpIntoLevel = profile.xp % 200;
  const xpProgressPercent = Math.min(100, Math.round((xpIntoLevel / 200) * 100));

  // Build 28-day activity calendar
  const activityByDate = new Map(activityHistory.map((a) => [a.activityDate, a]));
  const last28Days = Array.from({ length: 28 }, (_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() - (27 - idx));
    const key = d.toISOString().slice(0, 10);
    return {
      date: key,
      xp: activityByDate.get(key)?.xpEarned ?? 0,
      minutes: activityByDate.get(key)?.minutesStudied ?? 0,
    };
  });

  const dailyGoalPercent = Math.min(
    100,
    Math.round((todayActivity.minutesStudied / Math.max(1, profile.dailyGoalMinutes)) * 100)
  );

  return (
    <div className="space-y-8">
      {/* Personal Header Banner */}
      <section className="bg-white border border-[#E5E5E0] rounded-2xl p-6 lg:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <p className="text-xs text-[#5A606D] mb-1">
            Level Pembelajar {profile.userLevel} · Target Saat Ini: {profile.currentLevelCode} ·{' '}
            <span className="tabular-nums font-medium text-[#C82333]">{profile.xp} XP</span>
          </p>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-[#171A21]">
            Selamat belajar kembali, {profile.fullName}
          </h1>
          <div className="mt-3 max-w-md">
            <div className="flex justify-between text-xs text-[#5A606D] mb-1">
              <span>Progres ke Level {profile.userLevel + 1}</span>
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
          {nextRecommended && (
            <button
              type="button"
              onClick={() => onNavigate('curriculum', nextRecommended.slug)}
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

      {/* Real Database Metrics Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E5E5E0] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#5A606D] mb-2">
            <span>Progres Kurikulum</span>
            <BookOpen className="w-4 h-4 text-[#C82333]" />
          </div>
          <p className="text-2xl font-bold text-[#171A21] tabular-nums">
            {summary.overallPercent}%
          </p>
          <p className="text-xs text-[#6B7280] mt-1 tabular-nums">
            {summary.completedLessonsCount} dari {summary.totalLessonsCount} bab selesai
          </p>
        </div>

        <div className="bg-white border border-[#E5E5E0] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#5A606D] mb-2">
            <span>Kosakata &amp; Kanji</span>
            <Layers className="w-4 h-4 text-[#1F2D45]" />
          </div>
          <p className="text-2xl font-bold text-[#171A21] tabular-nums">
            {summary.masteredVocabCount} <span className="text-sm font-normal text-[#6B7280]">kata</span> ·{' '}
            {summary.studiedKanjiCount} <span className="text-sm font-normal text-[#6B7280]">kanji</span>
          </p>
          <p className="text-xs text-[#6B7280] mt-1 tabular-nums">
            Dari {summary.totalVocabCount} kosakata &amp; {summary.totalKanjiCount} kanji aktif
          </p>
        </div>

        <div className="bg-white border border-[#E5E5E0] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#5A606D] mb-2">
            <span>Latihan &amp; Nilai Rata-rata</span>
            <GraduationCap className="w-4 h-4 text-[#1F2D45]" />
          </div>
          <p className="text-2xl font-bold text-[#171A21] tabular-nums">
            {summary.quizCount > 0 ? `${summary.avgQuizScore}%` : '—'}
          </p>
          <p className="text-xs text-[#6B7280] mt-1 tabular-nums">
            {summary.quizCount} sesi latihan &amp; ujian tersimpan
          </p>
        </div>

        <div className="bg-white border border-[#E5E5E0] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#5A606D] mb-2">
            <span>Streak Harian</span>
            <Flame className="w-4 h-4 text-[#C82333]" />
          </div>
          <p className="text-2xl font-bold text-[#171A21] tabular-nums">
            {profile.streakDays} Hari
          </p>
          <p className="text-xs text-[#6B7280] mt-1 tabular-nums">
            Hari ini: {todayActivity.xpEarned} XP · {todayActivity.cardsReviewed} kartu
          </p>
        </div>
      </section>

      {/* Main Two-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Recommended Lesson + Activity Calendar */}
        <div className="lg:col-span-7 space-y-6">
          {nextRecommended && (
            <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6">
              <div className="flex items-center justify-between text-xs text-[#5A606D] mb-2">
                <span>Rekomendasi Pelajaran Selanjutnya</span>
                <span className="font-mono font-semibold text-[#C82333]">
                  {nextRecommended.levelCode} · Bab {nextRecommended.chapterNumber}
                </span>
              </div>
              <h2 className="text-xl font-bold text-[#171A21]">{nextRecommended.title}</h2>
              <p className="text-xs font-jp text-[#6B7280] mt-0.5">
                {nextRecommended.japaneseTitle}
              </p>
              <p className="mt-3 text-sm text-[#5A606D] leading-relaxed">
                {nextRecommended.summary}
              </p>
              <div className="mt-5 flex items-center justify-between">
                <span className="text-xs text-[#6B7280] tabular-nums">
                  Hadiah penyelesaian: +{nextRecommended.xpReward} XP
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('curriculum', nextRecommended.slug)}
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
                Hari ini: {todayActivity.minutesStudied} / {profile.dailyGoalMinutes} menit
              </span>
            </div>

            <div className="grid grid-cols-7 gap-2">
              {last28Days.map((day) => {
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
            {recentAttempts.length === 0 ? (
              <p className="text-sm text-[#6B7280]">
                Belum ada riwayat kuis. Mulailah dari bank soal atau simulasi JLPT untuk melihat
                perkembangan skor Anda.
              </p>
            ) : (
              <div className="divide-y divide-[#EFEFE9]">
                {recentAttempts.slice(0, 5).map((att) => (
                  <div
                    key={att.id}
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

        {/* Right: Daily Goal Settings + Achievements */}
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
              <div>
                <label className="block text-xs font-medium text-[#5A606D] mb-2">
                  Level Fokus Saat Ini
                </label>
                <div className="grid grid-cols-6 gap-1.5">
                  {LEVELS.map((code) => (
                    <button
                      key={code}
                      type="button"
                      disabled={savingGoal}
                      onClick={() => handleUpdateSettings({ currentLevelCode: code })}
                      className={`py-2 rounded-lg text-xs font-mono font-semibold border transition-colors cursor-pointer ${
                        profile.currentLevelCode === code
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
                      disabled={savingGoal}
                      onClick={() => handleUpdateSettings({ dailyGoalMinutes: mins })}
                      className={`py-2 rounded-lg text-xs font-semibold border tabular-nums transition-colors cursor-pointer ${
                        profile.dailyGoalMinutes === mins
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

          {/* Achievements */}
          <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Award className="w-4 h-4 text-[#C82333]" />
              <h2 className="text-base font-bold text-[#171A21]">Lencana Pencapaian</h2>
            </div>

            <div className="space-y-3">
              {achievements.map((ach) => (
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

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Circle,
  Volume2,
  XCircle,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { speakJapanese } from '../lib/speech';
import { CurriculumLevel, LessonDetail, LevelCode } from '../types/app';
import { useProgress } from '../context/ProgressContext';

interface CurriculumViewProps {
  initialLessonSlug?: string | null;
  onClearInitialSlug?: () => void;
}

export function CurriculumView({
  initialLessonSlug,
  onClearInitialSlug,
}: CurriculumViewProps) {
  const { progress, completeLesson } = useProgress();
  const [levels, setLevels] = useState<CurriculumLevel[]>([]);
  const [selectedLevel, setSelectedLevel] = useState<LevelCode | 'ALL'>('ALL');
  const [activeLesson, setActiveLesson] = useState<LessonDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [lessonLoading, setLessonLoading] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, string>>({});
  const [quizChecked, setQuizChecked] = useState(false);

  const loadCurriculum = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ levels: CurriculumLevel[] }>('/api/curriculum');
      setLevels(res.levels);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const openLesson = useCallback(async (slug: string) => {
    setLessonLoading(true);
    setStatusMessage(null);
    setQuizAnswers({});
    setQuizChecked(false);
    try {
      const res = await apiRequest<{ lesson: LessonDetail }>(`/api/lessons/${slug}`);
      setActiveLesson(res.lesson);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Gagal membuka bab.');
    } finally {
      setLessonLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCurriculum();
  }, [loadCurriculum]);

  useEffect(() => {
    if (initialLessonSlug) {
      openLesson(initialLessonSlug);
      onClearInitialSlug?.();
    }
  }, [initialLessonSlug, openLesson, onClearInitialSlug]);

  const completedLessonIds = useMemo(
    () =>
      new Set(
        progress.lessons.filter((l) => l.status === 'completed').map((l) => l.lessonId)
      ),
    [progress.lessons]
  );

  const mergedLevels = useMemo(
    () =>
      levels.map((lvl) => {
        const mergedLessons = lvl.lessons.map((les) => ({
          ...les,
          status: completedLessonIds.has(les.id) ? ('completed' as const) : ('not_started' as const),
        }));
        const completedCount = mergedLessons.filter((l) => l.status === 'completed').length;
        return {
          ...lvl,
          lessons: mergedLessons,
          completedCount,
        };
      }),
    [levels, completedLessonIds]
  );

  const handleMarkCompleted = async () => {
    if (!activeLesson) return;
    setCompleting(true);
    setStatusMessage(null);
    try {
      const res = await completeLesson(
        activeLesson.id,
        activeLesson.slug,
        activeLesson.xpReward
      );
      setStatusMessage(
        res.alreadyCompleted
          ? 'Bab ini sudah tercatat selesai di progres lokal Anda.'
          : `Bab selesai ditandai! Anda memperoleh +${res.xpAwarded} XP.`
      );
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Gagal menyimpan progres bab.');
    } finally {
      setCompleting(false);
    }
  };

  if (lessonLoading) {
    return (
      <div className="bg-white border border-[#E5E5E0] rounded-2xl p-8 animate-pulse space-y-4">
        <div className="h-6 w-48 bg-[#EFEFE9] rounded" />
        <div className="h-10 w-2/3 bg-[#EFEFE9] rounded" />
        <div className="h-40 bg-[#FAFAF8] rounded-xl" />
      </div>
    );
  }

  // Full 17-Part Lesson Reader View
  if (activeLesson) {
    const isCompleted = completedLessonIds.has(activeLesson.id);

    return (
      <div className="space-y-8 max-w-4xl">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setActiveLesson(null)}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#5A606D] hover:text-[#171A21] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Daftar Kurikulum</span>
          </button>
          <span className="text-xs font-mono text-[#5A606D]">
            {activeLesson.level?.code} · Bab {activeLesson.chapterNumber} · +{activeLesson.xpReward} XP
          </span>
        </div>

        {/* 1. Lesson Header & 2. Objectives */}
        <section className="bg-white border border-[#E5E5E0] rounded-2xl p-6 lg:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5A606D] mb-2">
            <span>{activeLesson.level?.title}</span>
            <span className={isCompleted ? 'text-[#059669] font-semibold' : 'text-[#6B7280]'}>
              {isCompleted ? 'Status: Selesai Dipelajari' : 'Status: Belum Selesai'}
            </span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-[#171A21]">
            {activeLesson.title}
          </h1>
          <p className="mt-1 font-jp text-base text-[#C82333] font-medium">
            {activeLesson.japaneseTitle}
          </p>
          <p className="mt-3 text-sm text-[#5A606D] leading-relaxed">{activeLesson.summary}</p>

          {activeLesson.objectives.length > 0 && (
            <div className="mt-6 pt-6 border-t border-[#EFEFE9]">
              <h2 className="text-sm font-bold text-[#171A21] mb-3">Tujuan Pembelajaran</h2>
              <ul className="space-y-2 text-sm text-[#39404D]">
                {activeLesson.objectives.map((obj, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="font-mono text-xs text-[#C82333] mt-0.5">
                      0{idx + 1}.
                    </span>
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* 3, 6, 7, 8, 9, 10, 11. Theory, Grammar, Formulas & Examples with Audio */}
        {activeLesson.sections.map((sec) => (
          <section
            key={sec.id}
            className="bg-white border border-[#E5E5E0] rounded-2xl p-6 lg:p-8 space-y-5"
          >
            <div>
              <p className="text-xs font-medium text-[#5A606D] mb-1">
                {sec.sectionType === 'dialogue'
                  ? 'Percakapan Kontekstual'
                  : sec.sectionType === 'grammar'
                  ? 'Penjelasan Tata Bahasa & Rumus'
                  : 'Materi Teori'}
              </p>
              <h2 className="text-xl font-bold text-[#171A21]">{sec.title}</h2>
            </div>

            <p className="text-sm lg:text-base text-[#39404D] leading-relaxed whitespace-pre-line">
              {sec.content}
            </p>

            {sec.formula && (
              <div className="p-4 rounded-xl bg-[#FAFAF8] border border-[#E5E5E0]">
                <p className="text-xs font-semibold text-[#1F2D45] mb-1.5">
                  Rumus Pembentukan Kalimat
                </p>
                <p className="font-jp text-sm lg:text-base font-medium text-[#171A21] whitespace-pre-line">
                  {sec.formula}
                </p>
              </div>
            )}

            {sec.examples && sec.examples.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-[#171A21]">
                  Contoh Kalimat &amp; Audio Pengucapan
                </h3>
                <div className="divide-y divide-[#EFEFE9] border border-[#EFEFE9] rounded-xl overflow-hidden">
                  {sec.examples.map((ex, idx) => (
                    <div
                      key={idx}
                      className="p-4 bg-[#FAFAF8]/60 flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1">
                        {ex.speaker && (
                          <p className="text-xs font-semibold text-[#C82333]">{ex.speaker}</p>
                        )}
                        <p className="font-jp text-base font-semibold text-[#171A21]">
                          {ex.furigana || ex.jp}
                        </p>
                        <p className="text-xs font-mono text-[#5A606D]">{ex.romaji}</p>
                        <p className="text-sm text-[#39404D]">{ex.id}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakJapanese(ex.jp)}
                        className="p-2.5 rounded-lg bg-white border border-[#E5E5E0] hover:border-[#C82333] text-[#171A21] shrink-0 transition-colors cursor-pointer"
                        title="Putar audio pengucapan Jepang"
                        aria-label={`Putar audio ${ex.jp}`}
                      >
                        <Volume2 className="w-4 h-4 text-[#C82333]" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        ))}

        {/* 4. New Vocabularies */}
        {activeLesson.vocabularies.length > 0 && (
          <section className="bg-white border border-[#E5E5E0] rounded-2xl p-6 lg:p-8">
            <h2 className="text-lg font-bold text-[#171A21] mb-4">Kosakata Baru pada Bab Ini</h2>
            <div className="divide-y divide-[#EFEFE9]">
              {activeLesson.vocabularies.map((v) => (
                <div
                  key={v.id}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="font-jp text-lg font-bold text-[#171A21]">
                        {v.japanese}
                      </span>
                      <span className="font-jp text-xs text-[#5A606D]">{v.hiragana}</span>
                      <span className="text-xs font-mono text-[#6B7280]">({v.romaji})</span>
                    </div>
                    <p className="text-sm text-[#39404D] mt-0.5">{v.meaningId}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakJapanese(v.audioText || v.hiragana)}
                    className="p-2 rounded-lg border border-[#E5E5E0] hover:bg-[#F3F3EF] transition-colors cursor-pointer"
                    aria-label={`Dengar ${v.japanese}`}
                  >
                    <Volume2 className="w-4 h-4 text-[#C82333]" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 12 & 13. Important Notes & Common Mistakes */}
        {(activeLesson.notes || activeLesson.commonMistakes.length > 0) && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {activeLesson.notes && (
              <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6">
                <h2 className="text-base font-bold text-[#171A21] mb-2">Catatan Penting</h2>
                <p className="text-sm text-[#39404D] leading-relaxed">{activeLesson.notes}</p>
              </div>
            )}
            {activeLesson.commonMistakes.length > 0 && (
              <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-4 h-4 text-[#C82333]" />
                  <h2 className="text-base font-bold text-[#171A21]">
                    Kesalahan yang Sering Dilakukan Pemula
                  </h2>
                </div>
                <ul className="space-y-2 text-sm text-[#39404D]">
                  {activeLesson.commonMistakes.map((m, idx) => (
                    <li key={idx} className="leading-relaxed">
                      • {m}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        {/* 14, 15, 16. Chapter End Quiz & Explanations */}
        {activeLesson.questions.length > 0 && (
          <section className="bg-white border border-[#E5E5E0] rounded-2xl p-6 lg:p-8 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-[#171A21]">Kuis Akhir Bab</h2>
              <p className="text-xs text-[#6B7280] mt-0.5">
                Uji pemahaman Anda sebelum menandai bab ini selesai.
              </p>
            </div>

            <div className="space-y-6">
              {activeLesson.questions.map((q, qIdx) => {
                const chosen = quizAnswers[q.id];
                const isRight = quizChecked && chosen === q.correctAnswer;
                return (
                  <div key={q.id} className="p-5 rounded-xl bg-[#FAFAF8] border border-[#E5E5E0] space-y-3">
                    <p className="text-sm font-semibold text-[#171A21]">
                      {qIdx + 1}. {q.prompt}
                    </p>
                    {q.japanesePrompt && (
                      <p className="font-jp text-lg font-bold text-[#171A21]">
                        {q.japanesePrompt}
                      </p>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt) => {
                        const isSelected = chosen === opt.label;
                        const isCorrectOpt = opt.label === q.correctAnswer;
                        let style = 'bg-white border-[#E5E5E0] text-[#171A21] hover:border-[#1F2D45]';
                        if (quizChecked) {
                          if (isCorrectOpt) {
                            style = 'bg-[#ECFDF5] border-[#059669] text-[#065F46]';
                          } else if (isSelected && !isCorrectOpt) {
                            style = 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]';
                          }
                        } else if (isSelected) {
                          style = 'bg-[#1F2D45] border-[#1F2D45] text-white';
                        }
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              if (!quizChecked) {
                                setQuizAnswers((prev) => ({ ...prev, [q.id]: opt.label }));
                              }
                            }}
                            className={`px-3.5 py-2.5 rounded-lg border text-left text-sm font-medium transition-colors cursor-pointer ${style}`}
                          >
                            <span className="font-mono text-xs mr-2 opacity-70">
                              {opt.optionKey}.
                            </span>
                            <span className="font-jp">{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {quizChecked && (
                      <div className="pt-2 text-xs leading-relaxed">
                        <div className="flex items-center gap-1.5 font-semibold mb-1">
                          {isRight ? (
                            <>
                              <CheckCircle2 className="w-4 h-4 text-[#059669]" />
                              <span className="text-[#065F46]">Jawaban Benar</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-4 h-4 text-[#DC2626]" />
                              <span className="text-[#991B1B]">
                                Jawaban Benar: {q.correctAnswer}
                              </span>
                            </>
                          )}
                        </div>
                        <p className="text-[#5A606D]">{q.explanationId}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setQuizChecked(true)}
                className="px-5 py-2.5 rounded-xl bg-[#1F2D45] hover:bg-[#172235] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Periksa Jawaban &amp; Lihat Pembahasan
              </button>
              {quizChecked && (
                <button
                  type="button"
                  onClick={() => {
                    setQuizAnswers({});
                    setQuizChecked(false);
                  }}
                  className="px-4 py-2.5 rounded-xl border border-[#DCDCD5] text-xs font-medium text-[#171A21] hover:bg-[#F3F3EF] cursor-pointer"
                >
                  Ulangi Kuis
                </button>
              )}
            </div>
          </section>
        )}

        {/* 17. Mark Completed CTA */}
        <section className="bg-white border border-[#E5E5E0] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-[#171A21]">
              {isCompleted ? 'Bab Ini Telah Diselesaikan' : 'Selesai Mempelajari Bab Ini?'}
            </h3>
            <p className="text-xs text-[#5A606D] mt-0.5">
              {statusMessage ||
                'Tandai selesai untuk menyimpan progres bab secara otomatis di browser dan mengklaim XP.'}
            </p>
          </div>
          <button
            type="button"
            disabled={completing}
            onClick={handleMarkCompleted}
            className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              isCompleted
                ? 'bg-[#059669] hover:bg-[#047857] text-white'
                : 'bg-[#C82333] hover:bg-[#A91C2A] text-white'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {completing
                ? 'Menyimpan...'
                : isCompleted
                ? 'Tercatat Selesai'
                : `Tandai Selesai (+${activeLesson.xpReward} XP)`}
            </span>
          </button>
        </section>
      </div>
    );
  }

  // Curriculum Directory View
  const filteredLevels =
    selectedLevel === 'ALL'
      ? mergedLevels
      : mergedLevels.filter((lvl) => lvl.code === selectedLevel);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#C82333] mb-1">
            Kurikulum Terstruktur · L0 hingga JLPT N1
          </p>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-[#171A21]">
            Silabus &amp; Materi Pembelajaran
          </h1>
        </div>

        {/* Interactive Filter Bar */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EFEFE9] rounded-xl">
          {(['ALL', 'L0', 'N5', 'N4', 'N3', 'N2', 'N1'] as const).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setSelectedLevel(code)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                selectedLevel === code
                  ? 'bg-white text-[#171A21] shadow-sm'
                  : 'text-[#5A606D] hover:text-[#171A21]'
              }`}
            >
              {code === 'ALL' ? 'Semua Level' : code}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-44 bg-white border border-[#E5E5E0] rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {filteredLevels.map((lvl) => {
            const pct =
              lvl.lessonCount > 0
                ? Math.round((lvl.completedCount / lvl.lessonCount) * 100)
                : 0;
            return (
              <section
                key={lvl.code}
                className="bg-white border border-[#E5E5E0] rounded-2xl p-6 lg:p-7"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#EFEFE9]">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A606D] mb-1">
                      <span className="font-mono font-bold text-[#C82333]">{lvl.code}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-jp">{lvl.japaneseTitle}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {lvl.status === 'available'
                          ? 'Materi Utama Lengkap'
                          : 'Materi Inti Tersedia (Dalam Pengembangan Berkelanjutan)'}
                      </span>
                    </div>
                    <h2 className="text-xl font-bold text-[#171A21]">{lvl.title}</h2>
                    <p className="mt-1 text-sm text-[#5A606D] max-w-3xl">{lvl.description}</p>
                  </div>
                  <div className="text-left lg:text-right shrink-0">
                    <p className="text-sm font-bold text-[#171A21] tabular-nums">
                      {lvl.completedCount} / {lvl.lessonCount} Bab Selesai ({pct}%)
                    </p>
                    <p className="text-xs text-[#6B7280] tabular-nums">
                      Estimasi ~{lvl.estimatedHours} jam
                    </p>
                  </div>
                </div>

                <div className="mt-4 divide-y divide-[#EFEFE9]">
                  {lvl.lessons.map((les) => (
                    <div
                      key={les.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="mt-0.5 shrink-0">
                          {les.status === 'completed' ? (
                            <CheckCircle2 className="w-5 h-5 text-[#059669]" />
                          ) : (
                            <Circle className="w-5 h-5 text-[#CBD5E1]" />
                          )}
                        </div>
                        <div>
                          <div className="flex flex-wrap items-baseline gap-2">
                            <span className="text-xs font-mono text-[#C82333] font-semibold">
                              Bab {les.chapterNumber}
                            </span>
                            <h3 className="text-base font-semibold text-[#171A21]">
                              {les.title}
                            </h3>
                          </div>
                          <p className="text-xs font-jp text-[#6B7280] mt-0.5">
                            {les.japaneseTitle}
                          </p>
                          <p className="text-xs text-[#5A606D] mt-1 max-w-2xl">
                            {les.summary}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => openLesson(les.slug)}
                        className="px-4 py-2 rounded-lg bg-[#FAFAF8] hover:bg-[#171A21] hover:text-white border border-[#DCDCD5] text-xs font-semibold text-[#171A21] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {les.status === 'completed' ? 'Ulas Kembali' : 'Pelajari Bab'}
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

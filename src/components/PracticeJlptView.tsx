import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Flag,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { JlptExamItem, QuizQuestion } from '../types/app';
import { useAuth } from '../context/AuthContext';

interface PracticeJlptViewProps {
  onRequireAuth: () => void;
}

interface GradedResult {
  scorePercent: number;
  correctCount: number;
  wrongCount: number;
  xpEarned: number;
  weakCategories: string[];
  review: Array<{
    questionId: number;
    prompt: string;
    japanesePrompt: string | null;
    selectedAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    explanationId: string;
    category: string;
  }>;
}

export function PracticeJlptView({ onRequireAuth }: PracticeJlptViewProps) {
  const { firebaseUser, refreshProfile } = useAuth();
  const [tab, setTab] = useState<'practice' | 'jlpt'>('practice');
  const [levelFilter, setLevelFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [exams, setExams] = useState<JlptExamItem[]>([]);
  const [examHistory, setExamHistory] = useState<
    Array<{
      id: number;
      levelCode: string;
      scorePercent: number;
      correctCount: number;
      totalQuestions: number;
      createdAt: string;
    }>
  >([]);

  // Active session state
  const [sessionActive, setSessionActive] = useState(false);
  const [activeExam, setActiveExam] = useState<JlptExamItem | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [flagged, setFlagged] = useState<Record<number, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<GradedResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadExams = useCallback(async () => {
    try {
      const res = await apiRequest<{
        exams: JlptExamItem[];
        history: Array<{
          id: number;
          levelCode: string;
          scorePercent: number;
          correctCount: number;
          totalQuestions: number;
          createdAt: string;
        }>;
      }>('/api/jlpt/exams');
      setExams(res.exams);
      setExamHistory(res.history);
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    loadExams();
  }, [loadExams, firebaseUser]);

  // Countdown timer for JLPT simulation
  useEffect(() => {
    if (!sessionActive || result) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((e) => e + 1);
      if (activeExam) {
        setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [sessionActive, activeExam, result]);

  const startPracticeSession = async (exam?: JlptExamItem) => {
    setError(null);
    setResult(null);
    setConfirmOpen(false);
    const targetLevel = exam ? exam.levelCode : levelFilter;
    const targetCat = exam ? 'ALL' : categoryFilter;
    try {
      const res = await apiRequest<{ questions: QuizQuestion[] }>(
        `/api/questions?level=${encodeURIComponent(targetLevel)}&category=${encodeURIComponent(
          targetCat
        )}&limit=10`
      );
      if (res.questions.length === 0) {
        setError(
          'Belum ada soal untuk kombinasi filter tersebut. Coba pilih "Semua Level" atau kategori lain.'
        );
        return;
      }
      setQuestions(res.questions);
      setActiveExam(exam ?? null);
      setCurrentIdx(0);
      setAnswers({});
      setFlagged({});
      setElapsedSeconds(0);
      setSecondsLeft(exam ? exam.timeLimitMinutes * 60 : 0);
      setSessionActive(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat soal.');
    }
  };

  const handleSubmitSession = async () => {
    if (!firebaseUser) {
      setConfirmOpen(false);
      onRequireAuth();
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const payload = {
        levelCode: activeExam ? activeExam.levelCode : levelFilter,
        category: activeExam ? 'JLPT Simulasi' : categoryFilter,
        examId: activeExam?.id ?? null,
        durationSeconds: elapsedSeconds,
        answers: questions.map((q) => ({
          questionId: q.id,
          selectedAnswer: answers[q.id] ?? '',
        })),
      };
      const graded = await apiRequest<GradedResult>('/api/quiz/submit', {
        method: 'POST',
        body: payload,
        requireToken: true,
      });
      setResult(graded);
      setConfirmOpen(false);
      await Promise.all([loadExams(), refreshProfile()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menilai hasil latihan.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatClock = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Result Review Screen
  if (sessionActive && result) {
    return (
      <div className="space-y-6 max-w-4xl">
        <section className="bg-white border border-[#E5E5E0] rounded-2xl p-7">
          <p className="text-xs font-medium text-[#C82333] mb-1">
            {activeExam ? `Hasil ${activeExam.title}` : 'Hasil Evaluasi Latihan'}
          </p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-extrabold text-[#171A21] tabular-nums">
                Nilai Anda: {result.scorePercent}%
              </h1>
              <p className="text-sm text-[#5A606D] mt-1 tabular-nums">
                Benar {result.correctCount} · Salah {result.wrongCount} · Perolehan +{result.xpEarned} XP
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSessionActive(false);
                setResult(null);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#171A21] text-white text-xs font-semibold cursor-pointer self-start"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Kembali ke Daftar Latihan</span>
            </button>
          </div>

          {activeExam && (
            <p className="mt-4 text-xs text-[#6B7280] bg-[#FAFAF8] border border-[#E5E5E0] rounded-xl p-3">
              Transparansi Penilaian: Skor ini merupakan evaluasi latihan internal NIHONGO MASTER
              (batas lulus latihan {activeExam.passingPercent}%), bukan skor resmi sertifikat JLPT.
            </p>
          )}

          {result.weakCategories.length > 0 && (
            <div className="mt-4 p-4 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E]">
              <span className="font-bold">Rekomendasi Materi untuk Diulang: </span>
              Fokus perkuat kembali topik{' '}
              <span className="font-semibold">{result.weakCategories.join(', ')}</span> pada
              modul Kurikulum dan Tata Bahasa.
            </div>
          )}
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-bold text-[#171A21]">Pembahasan Lengkap per Soal</h2>
          {result.review.map((item, idx) => (
            <div
              key={item.questionId}
              className="bg-white border border-[#E5E5E0] rounded-2xl p-5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono text-[#6B7280]">
                  Soal {idx + 1} · {item.category}
                </span>
                <span
                  className={`inline-flex items-center gap-1 font-semibold ${
                    item.isCorrect ? 'text-[#059669]' : 'text-[#DC2626]'
                  }`}
                >
                  {item.isCorrect ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" /> Benar
                    </>
                  ) : (
                    <>
                      <XCircle className="w-3.5 h-3.5" /> Salah
                    </>
                  )}
                </span>
              </div>
              <p className="text-sm font-semibold text-[#171A21]">{item.prompt}</p>
              {item.japanesePrompt && (
                <p className="font-jp text-base font-bold text-[#1F2D45]">{item.japanesePrompt}</p>
              )}
              <div className="text-xs space-y-1 pt-1">
                <p>
                  <span className="text-[#6B7280]">Jawaban Anda:</span>{' '}
                  <span className="font-jp font-semibold text-[#171A21]">
                    {item.selectedAnswer || '(Tidak dijawab)'}
                  </span>
                </p>
                {!item.isCorrect && (
                  <p>
                    <span className="text-[#6B7280]">Kunci Jawaban:</span>{' '}
                    <span className="font-jp font-semibold text-[#059669]">
                      {item.correctAnswer}
                    </span>
                  </p>
                )}
                <p className="text-[#5A606D] pt-1 leading-relaxed">{item.explanationId}</p>
              </div>
            </div>
          ))}
        </section>
      </div>
    );
  }

  // Active Quiz / Exam Runner
  if (sessionActive && questions.length > 0) {
    const q = questions[currentIdx];
    const answeredCount = Object.keys(answers).length;

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white border border-[#E5E5E0] rounded-2xl p-6 lg:p-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EFEFE9]">
            <div>
              <p className="text-xs font-mono text-[#C82333]">
                {activeExam ? activeExam.title : `Latihan ${q.levelCode} · ${q.category}`}
              </p>
              <p className="text-sm font-bold text-[#171A21] tabular-nums">
                Soal {currentIdx + 1} dari {questions.length}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {activeExam && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FAFAF8] border border-[#E5E5E0] font-mono text-xs font-semibold text-[#171A21] tabular-nums">
                  <Clock className="w-3.5 h-3.5 text-[#C82333]" />
                  <span>{formatClock(secondsLeft)}</span>
                </div>
              )}
              <button
                type="button"
                onClick={() =>
                  setFlagged((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                  flagged[q.id]
                    ? 'bg-[#FFFBEB] border-[#F59E0B] text-[#92400E]'
                    : 'bg-white border-[#E5E5E0] text-[#5A606D]'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                <span>{flagged[q.id] ? 'Ditandai' : 'Tandai Ragu'}</span>
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <p className="text-base font-semibold text-[#171A21] leading-relaxed">{q.prompt}</p>
            {q.japanesePrompt && (
              <div className="p-5 rounded-xl bg-[#FAFAF8] border border-[#E5E5E0]">
                <p className="font-jp text-2xl font-bold text-[#171A21]">{q.japanesePrompt}</p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {q.options.map((opt) => {
                const selected = answers[q.id] === opt.label;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setAnswers((prev) => ({ ...prev, [q.id]: opt.label }))
                    }
                    className={`p-4 rounded-xl border text-left text-sm font-medium transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#1F2D45] border-[#1F2D45] text-white'
                        : 'bg-white border-[#E5E5E0] text-[#171A21] hover:border-[#1F2D45]'
                    }`}
                  >
                    <span className="font-mono text-xs mr-2 opacity-75">{opt.optionKey}.</span>
                    <span className="font-jp">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-[#EFEFE9] flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="px-4 py-2 rounded-lg border border-[#DCDCD5] disabled:opacity-40 text-xs font-semibold text-[#171A21] cursor-pointer"
            >
              Sebelumnya
            </button>

            <div className="flex items-center gap-2">
              {currentIdx + 1 < questions.length ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => i + 1)}
                  className="px-5 py-2 rounded-lg bg-[#171A21] text-white text-xs font-semibold cursor-pointer"
                >
                  Soal Berikutnya
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmOpen(true)}
                  className="px-5 py-2 rounded-lg bg-[#C82333] hover:bg-[#A91C2A] text-white text-xs font-semibold cursor-pointer"
                >
                  Selesaikan &amp; Nilai
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Question Navigator Sidebar */}
        <aside className="lg:col-span-4 bg-white border border-[#E5E5E0] rounded-2xl p-6 space-y-5">
          <div>
            <h2 className="text-sm font-bold text-[#171A21]">Navigasi Soal</h2>
            <p className="text-xs text-[#6B7280] mt-0.5 tabular-nums">
              Terjawab {answeredCount} dari {questions.length} soal
            </p>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {questions.map((item, idx) => {
              const isCurrent = idx === currentIdx;
              const isAnswered = Boolean(answers[item.id]);
              const isFlag = Boolean(flagged[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-10 rounded-lg border text-xs font-mono font-bold transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-[#171A21] border-[#171A21] text-white'
                      : isFlag
                      ? 'bg-[#FFFBEB] border-[#F59E0B] text-[#92400E]'
                      : isAnswered
                      ? 'bg-[#ECFDF5] border-[#059669] text-[#065F46]'
                      : 'bg-[#FAFAF8] border-[#E5E5E0] text-[#5A606D]'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="w-full py-2.5 rounded-xl bg-[#C82333] hover:bg-[#A91C2A] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Selesaikan Ujian Sekarang
          </button>

          <button
            type="button"
            onClick={() => setSessionActive(false)}
            className="w-full py-2 rounded-xl border border-[#E5E5E0] text-xs font-medium text-[#5A606D] hover:text-[#171A21] cursor-pointer"
          >
            Batalkan Sesi
          </button>

          {error && <p className="text-xs text-[#DC2626]">{error}</p>}
        </aside>

        {/* Confirmation Dialog before Finish */}
        {confirmOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#171A21]/50 p-4">
            <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6 max-w-md w-full space-y-4 shadow-xl">
              <h3 className="text-lg font-bold text-[#171A21]">Konfirmasi Penyelesaian</h3>
              <p className="text-sm text-[#5A606D] leading-relaxed">
                Anda telah menjawab <strong className="text-[#171A21]">{answeredCount}</strong>{' '}
                dari <strong className="text-[#171A21]">{questions.length}</strong> soal. Setelah
                dikirim, jawaban akan dinilai otomatis oleh server dan riwayatnya disimpan ke akun
                Anda.
              </p>
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#DCDCD5] text-xs font-semibold text-[#171A21] cursor-pointer"
                >
                  Tinjau Lagi
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSubmitSession}
                  className="px-4 py-2 rounded-lg bg-[#C82333] hover:bg-[#A91C2A] text-white text-xs font-semibold cursor-pointer"
                >
                  {submitting ? 'Menilai...' : 'Ya, Kirim & Lihat Hasil'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Launcher View (Bank Soal vs Simulasi JLPT)
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#C82333] mb-1">
            Evaluasi Otomatis &amp; Persiapan Ujian
          </p>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-[#171A21]">
            Bank Soal Latihan &amp; Simulasi JLPT
          </h1>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#EFEFE9] rounded-xl self-start">
          <button
            type="button"
            onClick={() => setTab('practice')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              tab === 'practice' ? 'bg-white text-[#171A21] shadow-sm' : 'text-[#5A606D]'
            }`}
          >
            Bank Soal Acak
          </button>
          <button
            type="button"
            onClick={() => setTab('jlpt')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              tab === 'jlpt' ? 'bg-white text-[#171A21] shadow-sm' : 'text-[#5A606D]'
            }`}
          >
            Simulasi JLPT N5–N1
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
          {error}
        </div>
      )}

      {tab === 'practice' ? (
        <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6 lg:p-8 max-w-2xl space-y-6">
          <div>
            <h2 className="text-xl font-bold text-[#171A21]">Atur Sesi Latihan Soal</h2>
            <p className="text-sm text-[#5A606D] mt-1">
              Soal dipilih secara acak tanpa pengulangan dari database, dinilai langsung di server,
              dan dilengkapi pembahasan bahasa Indonesia.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#171A21] mb-2">
                Pilih Level JLPT
              </label>
              <select
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCDCD5] bg-[#FAFAF8] text-sm"
              >
                <option value="ALL">Semua Level (L0 – N1)</option>
                <option value="L0">Level 0 (Dasar &amp; Kana)</option>
                <option value="N5">JLPT N5</option>
                <option value="N4">JLPT N4</option>
                <option value="N3">JLPT N3</option>
                <option value="N2">JLPT N2</option>
                <option value="N1">JLPT N1</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#171A21] mb-2">
                Pilih Kategori Soal
              </label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCDCD5] bg-[#FAFAF8] text-sm"
              >
                <option value="ALL">Campuran Semua Kategori</option>
                <option value="kana">Huruf Kana</option>
                <option value="vocabulary">Kosakata</option>
                <option value="kanji">Kanji</option>
                <option value="particle">Partikel</option>
                <option value="grammar">Tata Bahasa</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={() => startPracticeSession()}
            className="px-6 py-3 rounded-xl bg-[#C82333] hover:bg-[#A91C2A] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Mulai Latihan Sekarang
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="p-4 rounded-xl bg-white border border-[#E5E5E0] text-xs text-[#5A606D]">
            <strong className="text-[#171A21]">Catatan Transparansi JLPT:</strong> Simulasi ini
            menggunakan mode ujian berwaktu dan sistem penilaian persentase latihan NIHONGO MASTER.
            Skor yang ditampilkan bukan skor resmi ujian JLPT.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {exams.map((exam) => (
              <div
                key={exam.id}
                className="bg-white border border-[#E5E5E0] rounded-2xl p-6 flex flex-col justify-between gap-5"
              >
                <div>
                  <p className="text-xs font-mono font-bold text-[#C82333] mb-1">
                    {exam.levelCode} · {exam.timeLimitMinutes} Menit · Target {exam.passingPercent}%
                  </p>
                  <h2 className="text-lg font-bold text-[#171A21]">{exam.title}</h2>
                  <p className="mt-2 text-xs text-[#5A606D] leading-relaxed">
                    {exam.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => startPracticeSession(exam)}
                  className="w-full py-2.5 rounded-xl bg-[#1F2D45] hover:bg-[#172235] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Mulai Simulasi {exam.levelCode}
                </button>
              </div>
            ))}
          </div>

          {examHistory.length > 0 && (
            <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6">
              <h3 className="text-base font-bold text-[#171A21] mb-3">
                Riwayat Simulasi JLPT Anda
              </h3>
              <div className="divide-y divide-[#EFEFE9]">
                {examHistory.map((h) => (
                  <div
                    key={h.id}
                    className="py-3 flex items-center justify-between text-sm tabular-nums"
                  >
                    <div>
                      <p className="font-semibold text-[#171A21]">Simulasi {h.levelCode}</p>
                      <p className="text-xs text-[#6B7280]">
                        {new Date(h.createdAt).toLocaleDateString('id-ID')} · {h.correctCount}/
                        {h.totalQuestions} benar
                      </p>
                    </div>
                    <span className="font-bold text-[#C82333]">{h.scorePercent}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

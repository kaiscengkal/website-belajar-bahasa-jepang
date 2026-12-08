import React, { useCallback, useEffect, useState } from 'react';
import { PlusCircle, ShieldAlert, Trash2 } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { CurriculumLevel, LevelCode } from '../types/app';

interface AdminOverview {
  counts: {
    users: number;
    levels: number;
    lessons: number;
    vocabularies: number;
    kanji: number;
    grammar: number;
    questions: number;
    attempts: number;
  };
  users: Array<{
    id: number;
    email: string;
    fullName: string;
    currentLevelCode: string;
    xp: number;
    roles: string[];
    createdAt: string;
  }>;
  recentAttempts: Array<{
    id: number;
    levelCode: string;
    category: string;
    scorePercent: number;
    correctCount: number;
    totalQuestions: number;
    userName: string;
    userEmail: string;
    createdAt: string;
  }>;
}

export function AdminDashboardView() {
  const { isAdmin } = useAuth();
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [curriculum, setCurriculum] = useState<CurriculumLevel[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'lesson' | 'vocab' | 'question'>(
    'overview'
  );
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Lesson Form
  const [lessonForm, setLessonForm] = useState({
    levelCode: 'N5' as LevelCode,
    chapterNumber: 5,
    title: '',
    japaneseTitle: '',
    summary: '',
    objectivesText: '',
    sectionTitle: '',
    sectionContent: '',
    formula: '',
    notes: '',
    xpReward: 65,
  });

  // Vocab Form
  const [vocabForm, setVocabForm] = useState({
    levelCode: 'N5' as LevelCode,
    japanese: '',
    kanji: '',
    hiragana: '',
    romaji: '',
    meaningId: '',
    category: 'Aktivitas Sehari-hari',
    exampleJp: '',
    exampleRomaji: '',
    exampleId: '',
  });

  // Question Form
  const [qForm, setQForm] = useState({
    levelCode: 'N5' as LevelCode,
    category: 'grammar',
    prompt: '',
    japanesePrompt: '',
    opt0: '',
    opt1: '',
    opt2: '',
    opt3: '',
    correctIndex: 0,
    explanationId: '',
  });

  const loadAdmin = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const [ov, cur] = await Promise.all([
        apiRequest<AdminOverview>('/api/admin/overview', { requireToken: true }),
        apiRequest<{ levels: CurriculumLevel[] }>('/api/curriculum'),
      ]);
      setOverview(ov);
      setCurriculum(cur.levels);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data admin.');
    }
  }, [isAdmin]);

  useEffect(() => {
    loadAdmin();
  }, [loadAdmin]);

  if (!isAdmin) {
    return (
      <div className="bg-white border border-[#FECACA] rounded-2xl p-8 max-w-xl space-y-2">
        <div className="flex items-center gap-2 text-[#991B1B] font-bold">
          <ShieldAlert className="w-5 h-5" />
          <span>Akses Terbatas (Khusus Admin)</span>
        </div>
        <p className="text-sm text-[#5A606D]">
          Akun Anda terdaftar dengan peran pelajar (student). Hanya akun dengan hak akses Admin
          yang dapat mengelola materi, bank soal, dan data pengguna.
        </p>
      </div>
    );
  }

  const handleCreateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    const objectives = lessonForm.objectivesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (objectives.length === 0) {
      setError('Masukkan minimal 1 tujuan pembelajaran sebelum memublikasikan bab.');
      return;
    }
    try {
      await apiRequest('/api/admin/lessons', {
        method: 'POST',
        requireToken: true,
        body: {
          levelCode: lessonForm.levelCode,
          chapterNumber: Number(lessonForm.chapterNumber),
          title: lessonForm.title,
          japaneseTitle: lessonForm.japaneseTitle,
          summary: lessonForm.summary,
          objectives,
          sectionTitle: lessonForm.sectionTitle,
          sectionContent: lessonForm.sectionContent,
          formula: lessonForm.formula,
          notes: lessonForm.notes,
          xpReward: Number(lessonForm.xpReward),
        },
      });
      setMessage('Bab baru berhasil disimpan dan dipublikasikan ke kurikulum.');
      setLessonForm({
        ...lessonForm,
        title: '',
        japaneseTitle: '',
        summary: '',
        objectivesText: '',
        sectionTitle: '',
        sectionContent: '',
        formula: '',
        notes: '',
      });
      loadAdmin();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat bab.');
    }
  };

  const handleDeleteLesson = async (id: number) => {
    setMessage(null);
    setError(null);
    try {
      await apiRequest(`/api/admin/lessons/${id}`, {
        method: 'DELETE',
        requireToken: true,
      });
      setMessage('Bab berhasil dihapus dari database.');
      loadAdmin();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus bab.');
    }
  };

  const handleCreateVocab = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    try {
      await apiRequest('/api/admin/vocabularies', {
        method: 'POST',
        requireToken: true,
        body: {
          ...vocabForm,
          kanji: vocabForm.kanji || null,
        },
      });
      setMessage('Kosakata baru dan kartu flashcard berhasil ditambahkan.');
      setVocabForm({
        ...vocabForm,
        japanese: '',
        kanji: '',
        hiragana: '',
        romaji: '',
        meaningId: '',
        exampleJp: '',
        exampleRomaji: '',
        exampleId: '',
      });
      loadAdmin();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menambahkan kosakata.');
    }
  };

  const handleCreateQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    try {
      await apiRequest('/api/admin/questions', {
        method: 'POST',
        requireToken: true,
        body: {
          levelCode: qForm.levelCode,
          category: qForm.category,
          prompt: qForm.prompt,
          japanesePrompt: qForm.japanesePrompt || undefined,
          options: [qForm.opt0, qForm.opt1, qForm.opt2, qForm.opt3],
          correctIndex: Number(qForm.correctIndex),
          explanationId: qForm.explanationId,
        },
      });
      setMessage('Soal baru berhasil ditambahkan ke Bank Soal.');
      setQForm({
        ...qForm,
        prompt: '',
        japanesePrompt: '',
        opt0: '',
        opt1: '',
        opt2: '',
        opt3: '',
        explanationId: '',
      });
      loadAdmin();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat soal.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#C82333] mb-1">
            Panel Manajemen Konten &amp; Pengguna (RBAC Admin)
          </p>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-[#171A21]">
            Admin Dashboard NIHONGO MASTER
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EFEFE9] rounded-xl self-start">
          {(
            [
              { id: 'overview', label: 'Ringkasan & Pengguna' },
              { id: 'lesson', label: 'Kelola Bab' },
              { id: 'vocab', label: 'Tambah Kosakata' },
              { id: 'question', label: 'Buat Soal' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setActiveTab(t.id);
                setMessage(null);
                setError(null);
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                activeTab === t.id ? 'bg-white text-[#171A21] shadow-sm' : 'text-[#5A606D]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {message && (
        <div className="p-3.5 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-medium text-[#065F46]">
          {message}
        </div>
      )}
      {error && (
        <div className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#991B1B]">
          {error}
        </div>
      )}

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && overview && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Pengguna Terdaftar', val: overview.counts.users },
              { label: 'Bab Materi', val: overview.counts.lessons },
              { label: 'Entri Kosakata', val: overview.counts.vocabularies },
              { label: 'Bank Soal', val: overview.counts.questions },
              { label: 'Karakter Kanji', val: overview.counts.kanji },
              { label: 'Pola Tata Bahasa', val: overview.counts.grammar },
              { label: 'Level Kurikulum', val: overview.counts.levels },
              { label: 'Total Sesi Kuis', val: overview.counts.attempts },
            ].map((s) => (
              <div key={s.label} className="bg-white border border-[#E5E5E0] rounded-2xl p-4">
                <p className="text-xs text-[#5A606D]">{s.label}</p>
                <p className="text-2xl font-bold text-[#171A21] mt-1 tabular-nums">{s.val}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6">
              <h2 className="text-base font-bold text-[#171A21] mb-4">Daftar Akun Pengguna</h2>
              <div className="divide-y divide-[#EFEFE9] text-sm">
                {overview.users.map((u) => (
                  <div key={u.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[#171A21]">{u.fullName}</p>
                      <p className="text-xs text-[#6B7280]">
                        {u.email} · {u.roles.join(', ')}
                      </p>
                    </div>
                    <div className="text-right text-xs tabular-nums">
                      <p className="font-mono font-semibold text-[#C82333]">{u.currentLevelCode}</p>
                      <p className="text-[#6B7280]">{u.xp} XP</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6">
              <h2 className="text-base font-bold text-[#171A21] mb-4">Hasil Latihan Terbaru</h2>
              {overview.recentAttempts.length === 0 ? (
                <p className="text-xs text-[#6B7280]">Belum ada sesi kuis dari pengguna.</p>
              ) : (
                <div className="divide-y divide-[#EFEFE9] text-sm">
                  {overview.recentAttempts.map((a) => (
                    <div key={a.id} className="py-3 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-[#171A21]">{a.userName}</p>
                        <p className="text-xs text-[#6B7280]">
                          {a.levelCode} · {a.category} · {a.correctCount}/{a.totalQuestions}
                        </p>
                      </div>
                      <span className="font-bold text-[#1F2D45] tabular-nums">
                        {a.scorePercent}%
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MANAGE LESSONS TAB */}
      {activeTab === 'lesson' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleCreateLesson}
            className="lg:col-span-7 bg-white border border-[#E5E5E0] rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-center gap-2">
              <PlusCircle className="w-4 h-4 text-[#C82333]" />
              <h2 className="text-base font-bold text-[#171A21]">Editor Bab Kurikulum Baru</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Level</label>
                <select
                  value={lessonForm.levelCode}
                  onChange={(e) =>
                    setLessonForm({ ...lessonForm, levelCode: e.target.value as LevelCode })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#DCDCD5] text-sm"
                >
                  {(['L0', 'N5', 'N4', 'N3', 'N2', 'N1'] as const).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Nomor Bab</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={lessonForm.chapterNumber}
                  onChange={(e) =>
                    setLessonForm({ ...lessonForm, chapterNumber: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#DCDCD5] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Hadiah XP</label>
                <input
                  type="number"
                  min={10}
                  max={300}
                  required
                  value={lessonForm.xpReward}
                  onChange={(e) =>
                    setLessonForm({ ...lessonForm, xpReward: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#DCDCD5] text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Judul Bab (Indonesia)</label>
                <input
                  type="text"
                  required
                  minLength={4}
                  value={lessonForm.title}
                  onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                  placeholder="Contoh: Kata Sifat Golongan い dan な"
                  className="w-full px-3 py-2 rounded-lg border border-[#DCDCD5] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Judul Jepang</label>
                <input
                  type="text"
                  required
                  value={lessonForm.japaneseTitle}
                  onChange={(e) => setLessonForm({ ...lessonForm, japaneseTitle: e.target.value })}
                  placeholder="Contoh: い形容詞と な形容詞"
                  className="w-full px-3 py-2 rounded-lg border border-[#DCDCD5] text-sm font-jp"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Ringkasan Bab</label>
              <textarea
                rows={2}
                required
                minLength={10}
                value={lessonForm.summary}
                onChange={(e) => setLessonForm({ ...lessonForm, summary: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#DCDCD5] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Tujuan Pembelajaran (1 baris = 1 poin)
              </label>
              <textarea
                rows={2}
                required
                value={lessonForm.objectivesText}
                onChange={(e) =>
                  setLessonForm({ ...lessonForm, objectivesText: e.target.value })
                }
                placeholder="Membedakan kata sifat い dan な&#10;Membentuk kalimat negatif kata sifat"
                className="w-full px-3 py-2 rounded-lg border border-[#DCDCD5] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Judul Bagian Materi Utama</label>
              <input
                type="text"
                required
                minLength={3}
                value={lessonForm.sectionTitle}
                onChange={(e) => setLessonForm({ ...lessonForm, sectionTitle: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#DCDCD5] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Penjelasan Materi</label>
              <textarea
                rows={4}
                required
                minLength={15}
                value={lessonForm.sectionContent}
                onChange={(e) => setLessonForm({ ...lessonForm, sectionContent: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#DCDCD5] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Rumus Kalimat (Opsional)</label>
              <input
                type="text"
                value={lessonForm.formula}
                onChange={(e) => setLessonForm({ ...lessonForm, formula: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#DCDCD5] text-sm font-jp"
              />
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#C82333] hover:bg-[#A91C2A] text-white text-xs font-semibold cursor-pointer"
            >
              Validasi &amp; Publikasikan Bab
            </button>
          </form>

          <div className="lg:col-span-5 bg-white border border-[#E5E5E0] rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-[#171A21]">Daftar Bab Terpublikasi</h2>
            <div className="divide-y divide-[#EFEFE9] max-h-[540px] overflow-y-auto">
              {curriculum.flatMap((lvl) =>
                lvl.lessons.map((les) => (
                  <div
                    key={les.id}
                    className="py-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="font-mono text-[#C82333] font-semibold">
                        {lvl.code} · Bab {les.chapterNumber}
                      </p>
                      <p className="font-semibold text-[#171A21]">{les.title}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteLesson(les.id)}
                      className="p-1.5 rounded-md text-[#6B7280] hover:text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
                      title="Hapus bab"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ADD VOCABULARY TAB */}
      {activeTab === 'vocab' && (
        <form
          onSubmit={handleCreateVocab}
          className="bg-white border border-[#E5E5E0] rounded-2xl p-6 max-w-2xl space-y-4"
        >
          <h2 className="text-base font-bold text-[#171A21]">Tambah Kosakata &amp; Flashcard Baru</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Level</label>
              <select
                value={vocabForm.levelCode}
                onChange={(e) =>
                  setVocabForm({ ...vocabForm, levelCode: e.target.value as LevelCode })
                }
                className="w-full px-3 py-2 rounded-lg border border-[#DCDCD5] text-sm"
              >
                {(['L0', 'N5', 'N4', 'N3', 'N2', 'N1'] as const).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Kategori</label>
              <input
                type="text"
                required
                value={vocabForm.category}
                onChange={(e) => setVocabForm({ ...vocabForm, category: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#DCDCD5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Kata Jepang</label>
              <input
                type="text"
                required
                value={vocabForm.japanese}
                onChange={(e) => setVocabForm({ ...vocabForm, japanese: e.target.value })}
                placeholder="Contoh: 図書館"
                className="w-full px-3 py-2 rounded-lg border border-[#DCDCD5] text-sm font-jp"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Hiragana</label>
              <input
                type="text"
                required
                value={vocabForm.hiragana}
                onChange={(e) => setVocabForm({ ...vocabForm, hiragana: e.target.value })}
                placeholder="Contoh: としょかん"
                className="w-full px-3 py-2 rounded-lg border border-[#DCDCD5] text-sm font-jp"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Romaji</label>
              <input
                type="text"
                required
                value={vocabForm.romaji}
                onChange={(e) => setVocabForm({ ...vocabForm, romaji: e.target.value })}
                placeholder="toshokan"
                className="w-full px-3 py-2 rounded-lg border border-[#DCDCD5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Arti Bahasa Indonesia</label>
              <input
                type="text"
                required
                value={vocabForm.meaningId}
                onChange={(e) => setVocabForm({ ...vocabForm, meaningId: e.target.value })}
                placeholder="Perpustakaan"
                className="w-full px-3 py-2 rounded-lg border border-[#DCDCD5] text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Contoh Kalimat Jepang</label>
            <input
              type="text"
              required
              value={vocabForm.exampleJp}
              onChange={(e) => setVocabForm({ ...vocabForm, exampleJp: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#DCDCD5] text-sm font-jp"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Romaji Contoh</label>
              <input
                type="text"
                required
                value={vocabForm.exampleRomaji}
                onChange={(e) => setVocabForm({ ...vocabForm, exampleRomaji: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#DCDCD5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Terjemahan Contoh</label>
              <input
                type="text"
                required
                value={vocabForm.exampleId}
                onChange={(e) => setVocabForm({ ...vocabForm, exampleId: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#DCDCD5] text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#C82333] hover:bg-[#A91C2A] text-white text-xs font-semibold cursor-pointer"
          >
            Simpan Kosakata ke Database
          </button>
        </form>
      )}

      {/* CREATE QUESTION TAB */}
      {activeTab === 'question' && (
        <form
          onSubmit={handleCreateQuestion}
          className="bg-white border border-[#E5E5E0] rounded-2xl p-6 max-w-2xl space-y-4"
        >
          <h2 className="text-base font-bold text-[#171A21]">Buat Soal Baru ke Bank Soal</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Level</label>
              <select
                value={qForm.levelCode}
                onChange={(e) =>
                  setQForm({ ...qForm, levelCode: e.target.value as LevelCode })
                }
                className="w-full px-3 py-2 rounded-lg border border-[#DCDCD5] text-sm"
              >
                {(['L0', 'N5', 'N4', 'N3', 'N2', 'N1'] as const).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Kategori</label>
              <select
                value={qForm.category}
                onChange={(e) => setQForm({ ...qForm, category: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#DCDCD5] text-sm"
              >
                <option value="grammar">Tata Bahasa</option>
                <option value="vocabulary">Kosakata</option>
                <option value="kanji">Kanji</option>
                <option value="particle">Partikel</option>
                <option value="kana">Kana</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Pertanyaan (Indonesia)</label>
            <input
              type="text"
              required
              minLength={5}
              value={qForm.prompt}
              onChange={(e) => setQForm({ ...qForm, prompt: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#DCDCD5] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Teks Jepang (Opsional)</label>
            <input
              type="text"
              value={qForm.japanesePrompt}
              onChange={(e) => setQForm({ ...qForm, japanesePrompt: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#DCDCD5] text-sm font-jp"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(['opt0', 'opt1', 'opt2', 'opt3'] as const).map((key, idx) => (
              <div key={key}>
                <label className="block text-xs font-semibold mb-1">
                  Pilihan {['A', 'B', 'C', 'D'][idx]}
                </label>
                <input
                  type="text"
                  required
                  value={qForm[key]}
                  onChange={(e) => setQForm({ ...qForm, [key]: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#DCDCD5] text-sm font-jp"
                />
              </div>
            ))}
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Kunci Jawaban Benar</label>
            <select
              value={qForm.correctIndex}
              onChange={(e) => setQForm({ ...qForm, correctIndex: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-lg border border-[#DCDCD5] text-sm"
            >
              <option value={0}>Pilihan A</option>
              <option value={1}>Pilihan B</option>
              <option value={2}>Pilihan C</option>
              <option value={3}>Pilihan D</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Pembahasan Jawaban</label>
            <textarea
              rows={2}
              required
              minLength={5}
              value={qForm.explanationId}
              onChange={(e) => setQForm({ ...qForm, explanationId: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#DCDCD5] text-sm"
            />
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#C82333] hover:bg-[#A91C2A] text-white text-xs font-semibold cursor-pointer"
          >
            Simpan Soal ke Bank Soal
          </button>
        </form>
      )}
    </div>
  );
}

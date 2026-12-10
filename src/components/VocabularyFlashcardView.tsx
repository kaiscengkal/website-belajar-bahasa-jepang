import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  RotateCw,
  Search,
  Shuffle,
  Star,
  Volume2,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { speakJapanese } from '../lib/speech';
import { VocabularyItem } from '../types/app';
import { useProgress } from '../context/ProgressContext';

export function VocabularyFlashcardView() {
  const { progress, reviewVocabulary, toggleFavorite } = useProgress();
  const [items, setItems] = useState<VocabularyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<'flashcard' | 'dictionary'>('flashcard');
  const [levelFilter, setLevelFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [search, setSearch] = useState('');
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadVocab = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ vocabularies: VocabularyItem[] }>('/api/vocabularies');
      setItems(res.vocabularies);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVocab();
  }, [loadVocab]);

  const enrichedItems = useMemo(() => {
    const progressById = new Map(progress.vocabularies.map((v) => [v.vocabularyId, v]));
    const favIds = new Set(
      progress.favorites
        .filter((f) => f.itemType === 'vocabulary')
        .map((f) => f.itemId)
    );
    return items.map((v) => {
      const local = progressById.get(v.id);
      return {
        ...v,
        isFavorite: favIds.has(v.id),
        progress: local
          ? {
              status: local.status,
              easeFactor: local.easeFactor,
              intervalDays: local.intervalDays,
              repetitions: local.repetitions,
              nextReviewAt: local.nextReviewAt,
            }
          : null,
      };
    });
  }, [items, progress.vocabularies, progress.favorites]);

  const categories = useMemo(() => {
    const set = new Set(enrichedItems.map((i) => i.category));
    return ['ALL', ...Array.from(set).sort()];
  }, [enrichedItems]);

  const filtered = useMemo(() => {
    return enrichedItems.filter((v) => {
      if (levelFilter !== 'ALL' && v.levelCode !== levelFilter) return false;
      if (categoryFilter !== 'ALL' && v.category !== categoryFilter) return false;
      if (onlyFavorites && !v.isFavorite) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          v.japanese.toLowerCase().includes(q) ||
          v.hiragana.toLowerCase().includes(q) ||
          v.romaji.toLowerCase().includes(q) ||
          v.meaningId.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [enrichedItems, levelFilter, categoryFilter, onlyFavorites, search]);

  useEffect(() => {
    setCardIndex(0);
    setFlipped(false);
  }, [levelFilter, categoryFilter, onlyFavorites, search]);

  const activeCard = filtered[cardIndex] ?? null;

  const handleShuffle = () => {
    setItems((prev) => {
      const copy = [...prev];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    });
    setCardIndex(0);
    setFlipped(false);
  };

  const handleReviewSm2 = async (quality: number, label: string) => {
    if (!activeCard) return;
    setSubmittingReview(true);
    setFeedback(null);
    try {
      const saved = await reviewVocabulary(activeCard.id, quality);
      setFeedback(
        `Dinilai "${label}" · Jadwal ulas berikutnya dalam ${saved.intervalDays} hari (EF ${saved.easeFactor}).`
      );
      setFlipped(false);
      setCardIndex((idx) => (filtered.length > 0 ? (idx + 1) % filtered.length : 0));
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Gagal menyimpan review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleToggleFavorite = async (vocabId: number) => {
    try {
      await toggleFavorite('vocabulary', vocabId);
    } catch (err) {
      console.error(err);
    }
  };

  const masteredCount = enrichedItems.filter((i) => i.progress?.status === 'mastered').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#C82333] mb-1">
            Spaced Repetition System (Algoritma SM-2) · {masteredCount}/{items.length} Dikuasai
          </p>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-[#171A21]">
            Kosakata &amp; Flashcard Pintar
          </h1>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#EFEFE9] rounded-xl self-start">
          <button
            type="button"
            onClick={() => setMode('flashcard')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              mode === 'flashcard' ? 'bg-white text-[#171A21] shadow-sm' : 'text-[#5A606D]'
            }`}
          >
            Mode Flashcard SM-2
          </button>
          <button
            type="button"
            onClick={() => setMode('dictionary')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              mode === 'dictionary' ? 'bg-white text-[#171A21] shadow-sm' : 'text-[#5A606D]'
            }`}
          >
            Kamus Jepang–Indonesia
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#E5E5E0] rounded-2xl p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kosakata Jepang, romaji, atau arti Indonesia..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#E5E5E0] bg-[#FAFAF8] focus:bg-white focus:outline-none focus:border-[#1F2D45]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            aria-label="Filter Level"
            className="px-3 py-2 rounded-lg border border-[#E5E5E0] bg-[#FAFAF8] text-xs font-medium text-[#171A21]"
          >
            <option value="ALL">Semua Level</option>
            {['L0', 'N5', 'N4', 'N3', 'N2', 'N1'].map((l) => (
              <option key={l} value={l}>
                Level {l}
              </option>
            ))}
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter Kategori"
            className="px-3 py-2 rounded-lg border border-[#E5E5E0] bg-[#FAFAF8] text-xs font-medium text-[#171A21]"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'ALL' ? 'Semua Kategori' : cat}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setOnlyFavorites((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
              onlyFavorites
                ? 'bg-[#C82333] border-[#C82333] text-white'
                : 'bg-white border-[#E5E5E0] text-[#171A21] hover:bg-[#F3F3EF]'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-white' : ''}`} />
            <span>Favorit</span>
          </button>

          <button
            type="button"
            onClick={handleShuffle}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E5E5E0] bg-white hover:bg-[#F3F3EF] text-xs font-semibold text-[#171A21] cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Acak</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="h-72 bg-white border border-[#E5E5E0] rounded-2xl animate-pulse" />
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-[#E5E5E0] rounded-2xl p-8 text-center text-sm text-[#5A606D]">
          Tidak ada kosakata yang cocok dengan filter saat ini.
        </div>
      ) : mode === 'flashcard' && activeCard ? (
        <div className="max-w-2xl mx-auto space-y-5">
          <div className="bg-white border border-[#E5E5E0] rounded-2xl p-7">
            <div className="flex items-center justify-between text-xs text-[#5A606D] mb-4">
              <span>
                {activeCard.levelCode} · {activeCard.category} ·{' '}
                {activeCard.progress?.status === 'mastered'
                  ? 'Sudah Dikuasai'
                  : activeCard.progress?.status === 'learning'
                  ? 'Sedang Dihafal'
                  : 'Kartu Baru'}
              </span>
              <div className="flex items-center gap-3">
                <span className="tabular-nums font-mono">
                  {cardIndex + 1} / {filtered.length}
                </span>
                <button
                  type="button"
                  onClick={() => handleToggleFavorite(activeCard.id)}
                  className="p-1 text-[#6B7280] hover:text-[#C82333] cursor-pointer"
                  aria-label="Tandai favorit"
                >
                  <Star
                    className={`w-4 h-4 ${
                      activeCard.isFavorite ? 'fill-[#C82333] text-[#C82333]' : ''
                    }`}
                  />
                </button>
              </div>
            </div>

            <div
              onClick={() => setFlipped((f) => !f)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setFlipped((f) => !f);
                }
              }}
              className="min-h-[250px] rounded-xl bg-[#FAFAF8] border border-[#E5E5E0] p-7 flex flex-col items-center justify-center text-center cursor-pointer hover:border-[#1F2D45]/40 transition-colors"
            >
              {!flipped ? (
                <>
                  <p className="font-jp text-5xl font-bold text-[#171A21]">
                    {activeCard.japanese}
                  </p>
                  <p className="mt-3 font-jp text-base text-[#5A606D]">{activeCard.hiragana}</p>
                  <p className="text-xs font-mono text-[#6B7280] mt-1">{activeCard.romaji}</p>
                  <p className="mt-6 text-xs text-[#6B7280]">
                    Klik kartu untuk membuka arti &amp; contoh kalimat
                  </p>
                </>
              ) : (
                <>
                  <p className="text-xs text-[#6B7280] mb-1">{activeCard.partOfSpeech}</p>
                  <p className="text-3xl font-bold text-[#C82333]">{activeCard.meaningId}</p>
                  <div className="mt-5 pt-4 border-t border-[#E5E5E0] w-full max-w-md space-y-1">
                    <p className="font-jp text-base font-medium text-[#171A21]">
                      {activeCard.exampleJp}
                    </p>
                    <p className="text-xs font-mono text-[#6B7280]">
                      {activeCard.exampleRomaji}
                    </p>
                    <p className="text-sm text-[#39404D]">{activeCard.exampleId}</p>
                  </div>
                </>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => speakJapanese(activeCard.audioText || activeCard.hiragana)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5E5E0] hover:bg-[#F3F3EF] text-xs font-semibold text-[#171A21] cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 text-[#C82333]" />
                  <span>Audio Kata</span>
                </button>
                <button
                  type="button"
                  onClick={() => speakJapanese(activeCard.exampleJp)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5E5E0] hover:bg-[#F3F3EF] text-xs font-medium text-[#5A606D] cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Audio Kalimat</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1F2D45] text-white text-xs font-semibold cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>{flipped ? 'Lihat Depan' : 'Balik Kartu'}</span>
              </button>
            </div>

            {/* SM-2 Rating Controls */}
            <div className="mt-6 pt-5 border-t border-[#EFEFE9]">
              <p className="text-xs text-[#5A606D] mb-3">
                Seberapa mudah Anda mengingat kosakata ini? (Tersimpan ke jadwal SM-2)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { q: 1, label: 'Belum Hafal', sub: 'Ulangi segera', cls: 'border-[#FECACA] text-[#991B1B] hover:bg-[#FEF2F2]' },
                  { q: 3, label: 'Sulit', sub: 'Interval pendek', cls: 'border-[#FDE68A] text-[#92400E] hover:bg-[#FFFBEB]' },
                  { q: 4, label: 'Baik', sub: 'Interval normal', cls: 'border-[#BFDBFE] text-[#1E40AF] hover:bg-[#EFF6FF]' },
                  { q: 5, label: 'Sudah Hafal', sub: 'Interval panjang', cls: 'border-[#A7F3D0] text-[#065F46] hover:bg-[#ECFDF5]' },
                ].map((btn) => (
                  <button
                    key={btn.q}
                    type="button"
                    disabled={submittingReview}
                    onClick={() => handleReviewSm2(btn.q, btn.label)}
                    className={`p-3 rounded-xl border bg-white text-left transition-colors cursor-pointer ${btn.cls}`}
                  >
                    <p className="text-xs font-bold">{btn.label}</p>
                    <p className="text-[11px] opacity-80 mt-0.5">{btn.sub}</p>
                  </button>
                ))}
              </div>
              {feedback && <p className="mt-3 text-xs text-[#1F2D45] font-medium">{feedback}</p>}
            </div>
          </div>
        </div>
      ) : (
        /* Dictionary List Mode */
        <div className="bg-white border border-[#E5E5E0] rounded-2xl divide-y divide-[#EFEFE9]">
          {filtered.map((v) => (
            <div
              key={v.id}
              className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <span className="font-jp text-xl font-bold text-[#171A21]">{v.japanese}</span>
                  <span className="font-jp text-sm text-[#5A606D]">{v.hiragana}</span>
                  <span className="text-xs font-mono text-[#6B7280]">({v.romaji})</span>
                  <span className="text-xs text-[#C82333] font-mono">
                    {v.levelCode} · {v.category}
                  </span>
                </div>
                <p className="text-sm font-semibold text-[#171A21]">{v.meaningId}</p>
                <p className="text-xs text-[#5A606D]">
                  <span className="font-jp">{v.exampleJp}</span> — {v.exampleId}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => speakJapanese(v.audioText || v.hiragana)}
                  className="p-2 rounded-lg border border-[#E5E5E0] hover:bg-[#F3F3EF] cursor-pointer"
                  aria-label={`Dengar ${v.japanese}`}
                >
                  <Volume2 className="w-4 h-4 text-[#C82333]" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleFavorite(v.id)}
                  className="p-2 rounded-lg border border-[#E5E5E0] hover:bg-[#F3F3EF] cursor-pointer"
                  aria-label="Favoritkan"
                >
                  <Star
                    className={`w-4 h-4 ${
                      v.isFavorite ? 'fill-[#C82333] text-[#C82333]' : 'text-[#6B7280]'
                    }`}
                  />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

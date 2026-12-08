import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Search, Star, Volume2 } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { speakJapanese } from '../lib/speech';
import { KanjiItem } from '../types/app';
import { useAuth } from '../context/AuthContext';
import { WritingCanvas } from './WritingCanvas';

interface KanjiModuleViewProps {
  onRequireAuth: () => void;
}

export function KanjiModuleView({ onRequireAuth }: KanjiModuleViewProps) {
  const { firebaseUser, refreshProfile } = useAuth();
  const [list, setList] = useState<KanjiItem[]>([]);
  const [selected, setSelected] = useState<KanjiItem | null>(null);
  const [levelFilter, setLevelFilter] = useState('ALL');
  const [maxStrokes, setMaxStrokes] = useState<number>(20);
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);

  const loadKanji = useCallback(async () => {
    try {
      const res = await apiRequest<{ kanji: KanjiItem[] }>('/api/kanji');
      setList(res.kanji);
      setSelected((prev) =>
        prev ? res.kanji.find((k) => k.id === prev.id) ?? res.kanji[0] ?? null : res.kanji[0] ?? null
      );
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    loadKanji();
  }, [loadKanji, firebaseUser]);

  const filtered = useMemo(() => {
    return list.filter((k) => {
      if (levelFilter !== 'ALL' && k.levelCode !== levelFilter) return false;
      if (k.strokeCount > maxStrokes) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          k.character.includes(search) ||
          k.meaningId.toLowerCase().includes(q) ||
          k.onyomi.toLowerCase().includes(q) ||
          k.kunyomi.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [list, levelFilter, maxStrokes, search]);

  const handleMarkStatus = async (kanjiId: number, status: 'learning' | 'mastered') => {
    if (!firebaseUser) {
      onRequireAuth();
      return;
    }
    setSaving(true);
    try {
      await apiRequest(`/api/kanji/${kanjiId}/progress`, {
        method: 'POST',
        body: { status },
        requireToken: true,
      });
      setList((prev) =>
        prev.map((k) =>
          k.id === kanjiId
            ? { ...k, status, practiceCount: (k.practiceCount ?? 0) + 1 }
            : k
        )
      );
      setSelected((prev) =>
        prev && prev.id === kanjiId
          ? { ...prev, status, practiceCount: (prev.practiceCount ?? 0) + 1 }
          : prev
      );
      refreshProfile();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleFav = async (kanjiId: number) => {
    if (!firebaseUser) {
      onRequireAuth();
      return;
    }
    const res = await apiRequest<{ isFavorite: boolean }>('/api/favorites/toggle', {
      method: 'POST',
      body: { itemType: 'kanji', itemId: kanjiId },
      requireToken: true,
    });
    setList((prev) =>
      prev.map((k) => (k.id === kanjiId ? { ...k, isFavorite: res.isFavorite } : k))
    );
    setSelected((prev) =>
      prev && prev.id === kanjiId ? { ...prev, isFavorite: res.isFavorite } : prev
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-[#C82333] mb-1">
          Kamus &amp; Latihan Menulis Kanji · JLPT N5–N1
        </p>
        <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-[#171A21]">
          Modul Pembelajaran Kanji
        </h1>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#E5E5E0] rounded-2xl p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kanji, arti Indonesia, atau bacaan..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#E5E5E0] bg-[#FAFAF8] focus:bg-white focus:outline-none focus:border-[#1F2D45]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-1 p-1 bg-[#EFEFE9] rounded-lg">
            {['ALL', 'N5', 'N4', 'N3', 'N2', 'N1'].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                  levelFilter === lvl ? 'bg-white text-[#171A21] shadow-sm' : 'text-[#5A606D]'
                }`}
              >
                {lvl === 'ALL' ? 'Semua' : lvl}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2 text-xs text-[#5A606D]">
            <span className="whitespace-nowrap">Maks. Goresan: {maxStrokes}</span>
            <input
              type="range"
              min={2}
              max={20}
              value={maxStrokes}
              onChange={(e) => setMaxStrokes(Number(e.target.value))}
              className="w-24 accent-[#C82333]"
            />
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Kanji Grid */}
        <div className="lg:col-span-6 bg-white border border-[#E5E5E0] rounded-2xl p-5">
          <p className="text-xs text-[#6B7280] mb-3 tabular-nums">
            Menampilkan {filtered.length} karakter Kanji
          </p>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
            {filtered.map((k) => {
              const isSelected = selected?.id === k.id;
              return (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => setSelected(k)}
                  className={`p-3.5 rounded-xl border text-center transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#1F2D45] border-[#1F2D45] text-white'
                      : 'bg-[#FAFAF8] border-[#E5E5E0] text-[#171A21] hover:border-[#C82333]'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono opacity-75 mb-1">
                    <span>{k.levelCode}</span>
                    <span>{k.strokeCount}g</span>
                  </div>
                  <p className="font-jp text-3xl font-bold leading-none my-1">{k.character}</p>
                  <p
                    className={`text-[11px] truncate mt-1.5 ${
                      isSelected ? 'text-white/85' : 'text-[#5A606D]'
                    }`}
                  >
                    {k.meaningId.split(',')[0]}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Kanji Inspector & Writing Practice */}
        {selected && (
          <div className="lg:col-span-6 bg-white border border-[#E5E5E0] rounded-2xl p-6 space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-mono text-[#C82333]">
                  {selected.levelCode} · {selected.strokeCount} Goresan · Radikal {selected.radical}
                </p>
                <h2 className="text-2xl font-bold text-[#171A21] mt-1">{selected.meaningId}</h2>
                <div className="mt-2 space-y-1 text-sm text-[#39404D]">
                  <p>
                    <span className="font-semibold text-[#171A21]">On&apos;yomi:</span>{' '}
                    <span className="font-jp">{selected.onyomi}</span>
                  </p>
                  <p>
                    <span className="font-semibold text-[#171A21]">Kun&apos;yomi:</span>{' '}
                    <span className="font-jp">{selected.kunyomi}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleFav(selected.id)}
                  className="p-2 rounded-lg border border-[#E5E5E0] hover:bg-[#F3F3EF] cursor-pointer"
                  aria-label="Favoritkan Kanji"
                >
                  <Star
                    className={`w-4 h-4 ${
                      selected.isFavorite ? 'fill-[#C82333] text-[#C82333]' : 'text-[#6B7280]'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Writing Pad + Stroke Hint */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center pt-4 border-t border-[#EFEFE9]">
              <WritingCanvas guideChar={selected.character} size={200} />
              <div className="space-y-3">
                <p className="text-xs font-bold text-[#171A21]">Urutan Goresan</p>
                <p className="text-xs text-[#5A606D] leading-relaxed">
                  {selected.strokeOrderHint}
                </p>
                <div className="pt-2 flex flex-col gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleMarkStatus(selected.id, 'mastered')}
                    className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      selected.status === 'mastered'
                        ? 'bg-[#059669] text-white'
                        : 'bg-[#C82333] hover:bg-[#A91C2A] text-white'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>
                      {selected.status === 'mastered'
                        ? 'Sudah Dikuasai'
                        : 'Tandai Sudah Dikuasai'}
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleMarkStatus(selected.id, 'learning')}
                    className="px-3.5 py-2 rounded-lg border border-[#E5E5E0] hover:bg-[#F3F3EF] text-xs font-medium text-[#171A21] cursor-pointer"
                  >
                    Tandai Sedang Dipelajari
                  </button>
                </div>
              </div>
            </div>

            {/* Example Words & Sentence */}
            <div className="pt-4 border-t border-[#EFEFE9] space-y-3">
              <p className="text-xs font-bold text-[#171A21]">Contoh Kata Gabungan</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {selected.exampleWords.map((w, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-[#FAFAF8] border border-[#E5E5E0] flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-jp font-bold text-sm text-[#171A21]">
                        {w.word}{' '}
                        <span className="font-normal text-xs text-[#5A606D]">({w.reading})</span>
                      </p>
                      <p className="text-xs text-[#5A606D]">{w.meaning}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakJapanese(w.reading)}
                      className="p-1.5 rounded-md hover:bg-white cursor-pointer"
                      aria-label={`Dengar ${w.word}`}
                    >
                      <Volume2 className="w-3.5 h-3.5 text-[#C82333]" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-xl bg-[#FAFAF8] border border-[#E5E5E0] flex items-start justify-between gap-3">
                <div>
                  <p className="font-jp text-sm font-semibold text-[#171A21]">
                    {selected.exampleSentenceJp}
                  </p>
                  <p className="text-xs font-mono text-[#6B7280] mt-0.5">
                    {selected.exampleSentenceRomaji}
                  </p>
                  <p className="text-xs text-[#39404D] mt-0.5">{selected.exampleSentenceId}</p>
                </div>
                <button
                  type="button"
                  onClick={() => speakJapanese(selected.exampleSentenceJp)}
                  className="p-2 rounded-lg bg-white border border-[#E5E5E0] cursor-pointer"
                  aria-label="Putar kalimat contoh"
                >
                  <Volume2 className="w-4 h-4 text-[#C82333]" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

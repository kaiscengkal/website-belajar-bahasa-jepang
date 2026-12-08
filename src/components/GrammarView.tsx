import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Search, Star, Volume2 } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { speakJapanese } from '../lib/speech';
import { GrammarItem } from '../types/app';
import { useAuth } from '../context/AuthContext';

interface GrammarViewProps {
  onRequireAuth: () => void;
}

export function GrammarView({ onRequireAuth }: GrammarViewProps) {
  const { firebaseUser } = useAuth();
  const [patterns, setPatterns] = useState<GrammarItem[]>([]);
  const [levelFilter, setLevelFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadGrammar = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ grammar: GrammarItem[] }>('/api/grammar');
      setPatterns(res.grammar);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGrammar();
  }, [loadGrammar, firebaseUser]);

  const filtered = useMemo(() => {
    return patterns.filter((g) => {
      if (levelFilter !== 'ALL' && g.levelCode !== levelFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          g.pattern.toLowerCase().includes(q) ||
          g.romaji.toLowerCase().includes(q) ||
          g.functionDesc.toLowerCase().includes(q) ||
          g.explanationId.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [patterns, levelFilter, search]);

  const handleToggleFav = async (id: number) => {
    if (!firebaseUser) {
      onRequireAuth();
      return;
    }
    const res = await apiRequest<{ isFavorite: boolean }>('/api/favorites/toggle', {
      method: 'POST',
      body: { itemType: 'grammar', itemId: id },
      requireToken: true,
    });
    setPatterns((prev) =>
      prev.map((g) => (g.id === id ? { ...g, isFavorite: res.isFavorite } : g))
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-[#C82333] mb-1">
          Pusat Tata Bahasa (Bunpou · 文法) · JLPT N5–N1
        </p>
        <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-[#171A21]">
          Pola Kalimat &amp; Perbandingan Tata Bahasa
        </h1>
      </div>

      <div className="bg-white border border-[#E5E5E0] rounded-2xl p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari pola tata bahasa (contoh: たい, で, ように)..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#E5E5E0] bg-[#FAFAF8] focus:bg-white focus:outline-none focus:border-[#1F2D45]"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#EFEFE9] rounded-lg self-start">
          {['ALL', 'N5', 'N4', 'N3', 'N2', 'N1'].map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                levelFilter === lvl ? 'bg-white text-[#171A21] shadow-sm' : 'text-[#5A606D]'
              }`}
            >
              {lvl === 'ALL' ? 'Semua' : lvl}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-48 bg-white border border-[#E5E5E0] rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="space-y-5">
          {filtered.map((g) => (
            <article
              key={g.id}
              className="bg-white border border-[#E5E5E0] rounded-2xl p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-mono font-semibold text-[#C82333]">
                    JLPT {g.levelCode} · {g.romaji}
                  </p>
                  <h2 className="font-jp text-2xl font-bold text-[#171A21] mt-0.5">
                    {g.pattern}
                  </h2>
                  <p className="text-sm font-medium text-[#1F2D45] mt-1">{g.functionDesc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleFav(g.id)}
                  className="p-2 rounded-lg border border-[#E5E5E0] hover:bg-[#F3F3EF] cursor-pointer"
                  aria-label="Simpan pola tata bahasa"
                >
                  <Star
                    className={`w-4 h-4 ${
                      g.isFavorite ? 'fill-[#C82333] text-[#C82333]' : 'text-[#6B7280]'
                    }`}
                  />
                </button>
              </div>

              <div className="p-3.5 rounded-xl bg-[#FAFAF8] border border-[#E5E5E0]">
                <p className="text-xs font-semibold text-[#5A606D] mb-1">Struktur / Rumus</p>
                <p className="font-jp text-sm font-semibold text-[#171A21]">{g.formula}</p>
              </div>

              <p className="text-sm text-[#39404D] leading-relaxed">{g.explanationId}</p>

              {/* Positive / Negative / Past Examples */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {[
                  { label: 'Bentuk Positif', ex: g.positiveExample },
                  { label: 'Bentuk Negatif', ex: g.negativeExample },
                  { label: 'Bentuk Lampau', ex: g.pastExample },
                ]
                  .filter((item) => item.ex !== null)
                  .map(({ label, ex }) => (
                    <div
                      key={label}
                      className="p-4 rounded-xl bg-[#FAFAF8] border border-[#E5E5E0] flex flex-col justify-between gap-2"
                    >
                      <div>
                        <p className="text-[11px] font-semibold text-[#6B7280] mb-1">{label}</p>
                        <p className="font-jp text-sm font-semibold text-[#171A21]">{ex!.jp}</p>
                        <p className="text-[11px] font-mono text-[#6B7280] mt-0.5">{ex!.romaji}</p>
                        <p className="text-xs text-[#39404D] mt-1">{ex!.id}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakJapanese(ex!.jp)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#C82333] hover:underline self-start cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Dengar</span>
                      </button>
                    </div>
                  ))}
              </div>

              <div className="pt-3 border-t border-[#EFEFE9] grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[#5A606D]">
                <div>
                  <span className="font-semibold text-[#171A21]">Catatan Penggunaan: </span>
                  {g.usageNotes}
                </div>
                {g.comparisonNotes && (
                  <div>
                    <span className="font-semibold text-[#171A21]">Perbandingan Pola Mirip: </span>
                    {g.comparisonNotes}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

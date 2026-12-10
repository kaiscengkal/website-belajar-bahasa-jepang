import React, { useMemo, useState } from 'react';
import { Volume2, CheckCircle2, XCircle, Shuffle } from 'lucide-react';
import {
  HIRAGANA_BASIC,
  HIRAGANA_DAKUTEN,
  HIRAGANA_YOON,
  KATAKANA_BASIC,
  KATAKANA_DAKUTEN,
  KanaChar,
} from '../data/kanaData';
import { speakJapanese } from '../lib/speech';
import { WritingCanvas } from './WritingCanvas';
import { useProgress } from '../context/ProgressContext';

export function KanaModuleView() {
  const { recordPracticeBonus } = useProgress();
  const [script, setScript] = useState<'hiragana' | 'katakana'>('hiragana');
  const [mode, setMode] = useState<'table' | 'quiz' | 'writing'>('table');
  const [groupTab, setGroupTab] = useState<'basic' | 'dakuten' | 'yoon'>('basic');
  const [selectedChar, setSelectedChar] = useState<KanaChar>(HIRAGANA_BASIC[0]);

  // Quiz state
  const [quizPool, setQuizPool] = useState<KanaChar[]>(() => HIRAGANA_BASIC.slice(0, 15));
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizChoice, setQuizChoice] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState({ correct: 0, total: 0 });
  const [sessionBonusAwarded, setSessionBonusAwarded] = useState(false);

  const currentChars = useMemo(() => {
    if (script === 'hiragana') {
      if (groupTab === 'basic') return HIRAGANA_BASIC;
      if (groupTab === 'dakuten') return HIRAGANA_DAKUTEN;
      return HIRAGANA_YOON;
    }
    if (groupTab === 'basic') return KATAKANA_BASIC;
    if (groupTab === 'dakuten') return KATAKANA_DAKUTEN;
    return KATAKANA_BASIC.slice(0, 15);
  }, [script, groupTab]);

  const handleScriptChange = (next: 'hiragana' | 'katakana') => {
    setScript(next);
    setGroupTab('basic');
    const first = next === 'hiragana' ? HIRAGANA_BASIC[0] : KATAKANA_BASIC[0];
    setSelectedChar(first);
    startQuiz(next);
  };

  const startQuiz = (targetScript: 'hiragana' | 'katakana' = script) => {
    const source = targetScript === 'hiragana' ? [...HIRAGANA_BASIC] : [...KATAKANA_BASIC];
    for (let i = source.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [source[i], source[j]] = [source[j], source[i]];
    }
    setQuizPool(source.slice(0, 12));
    setQuizIdx(0);
    setQuizChoice(null);
    setQuizScore({ correct: 0, total: 0 });
    setSessionBonusAwarded(false);
  };

  const activeQuizChar = quizPool[quizIdx] ?? HIRAGANA_BASIC[0];

  const quizOptions = useMemo(() => {
    const source = script === 'hiragana' ? HIRAGANA_BASIC : KATAKANA_BASIC;
    const distractors = source
      .filter((c) => c.romaji !== activeQuizChar.romaji)
      .sort(() => 0.5 - Math.random())
      .slice(0, 3);
    return [...distractors, activeQuizChar].sort((a, b) => a.romaji.localeCompare(b.romaji));
  }, [activeQuizChar, script]);

  const handleAnswerQuiz = (romaji: string) => {
    if (quizChoice) return;
    setQuizChoice(romaji);
    const isCorrect = romaji === activeQuizChar.romaji;
    setQuizScore((s) => ({
      correct: s.correct + (isCorrect ? 1 : 0),
      total: s.total + 1,
    }));
    speakJapanese(activeQuizChar.char);
    if (quizIdx + 1 === quizPool.length && !sessionBonusAwarded) {
      setSessionBonusAwarded(true);
      recordPracticeBonus(3, 15).catch(() => {});
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#C82333] mb-1">
            Level 0 · Sistem Penulisan Dasar
          </p>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-[#171A21]">
            Modul Interaktif Hiragana &amp; Katakana
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-[#EFEFE9] rounded-xl">
            <button
              type="button"
              onClick={() => handleScriptChange('hiragana')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                script === 'hiragana'
                  ? 'bg-white text-[#171A21] shadow-sm'
                  : 'text-[#5A606D] hover:text-[#171A21]'
              }`}
            >
              Hiragana (ひらがな)
            </button>
            <button
              type="button"
              onClick={() => handleScriptChange('katakana')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                script === 'katakana'
                  ? 'bg-white text-[#171A21] shadow-sm'
                  : 'text-[#5A606D] hover:text-[#171A21]'
              }`}
            >
              Katakana (カタカナ)
            </button>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#EFEFE9] rounded-xl">
            {(
              [
                { id: 'table', label: 'Tabel Huruf' },
                { id: 'writing', label: 'Latihan Menulis' },
                { id: 'quiz', label: 'Tebak Huruf' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setMode(m.id);
                  if (m.id === 'quiz') startQuiz(script);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  mode === m.id
                    ? 'bg-[#171A21] text-white'
                    : 'text-[#5A606D] hover:text-[#171A21]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Mode 1: Reference Table + Detail Inspector */}
      {mode === 'table' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white border border-[#E5E5E0] rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1 p-1 bg-[#F3F3EF] rounded-lg">
                <button
                  type="button"
                  onClick={() => setGroupTab('basic')}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                    groupTab === 'basic'
                      ? 'bg-white text-[#171A21] shadow-sm'
                      : 'text-[#5A606D]'
                  }`}
                >
                  46 Huruf Dasar
                </button>
                <button
                  type="button"
                  onClick={() => setGroupTab('dakuten')}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                    groupTab === 'dakuten'
                      ? 'bg-white text-[#171A21] shadow-sm'
                      : 'text-[#5A606D]'
                  }`}
                >
                  Dakuten &amp; Handakuten
                </button>
                {script === 'hiragana' && (
                  <button
                    type="button"
                    onClick={() => setGroupTab('yoon')}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                      groupTab === 'yoon'
                        ? 'bg-white text-[#171A21] shadow-sm'
                        : 'text-[#5A606D]'
                    }`}
                  >
                    Kombinasi (Youon)
                  </button>
                )}
              </div>
              <span className="text-xs text-[#6B7280]">
                Klik huruf untuk mendengar audio &amp; detail goresan
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2.5">
              {currentChars.map((item) => {
                const isSelected = selectedChar.char === item.char;
                return (
                  <button
                    key={`${item.char}-${item.romaji}`}
                    type="button"
                    onClick={() => {
                      setSelectedChar(item);
                      speakJapanese(item.char);
                    }}
                    className={`p-3 rounded-xl border text-center transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#1F2D45] border-[#1F2D45] text-white'
                        : 'bg-[#FAFAF8] border-[#E5E5E0] text-[#171A21] hover:border-[#C82333]'
                    }`}
                  >
                    <p className="font-jp text-2xl font-bold leading-none">{item.char}</p>
                    <p
                      className={`mt-1.5 text-xs font-mono ${
                        isSelected ? 'text-white/80' : 'text-[#5A606D]'
                      }`}
                    >
                      {item.romaji}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Sokuon & Chouon Essentials */}
            <div className="pt-4 border-t border-[#EFEFE9] grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[#5A606D]">
              <div className="p-4 rounded-xl bg-[#FAFAF8] border border-[#E5E5E0]">
                <p className="font-semibold text-[#171A21] mb-1">
                  Sokuon (促音 · Konsonan Ganda {script === 'hiragana' ? 'っ' : 'ッ'})
                </p>
                <p className="leading-relaxed">
                  Huruf {script === 'hiragana' ? 'つ kecil (っ)' : 'ツ kecil (ッ)'} menggandakan
                  konsonan berikutnya dengan jeda singkat. Contoh:{' '}
                  <span className="font-jp font-semibold text-[#171A21]">
                    {script === 'hiragana' ? 'きって (kitte = perangko)' : 'カップ (kappu = cangkir)'}
                  </span>
                  .
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#FAFAF8] border border-[#E5E5E0]">
                <p className="font-semibold text-[#171A21] mb-1">
                  Chouon (長音 · Bunyi Vokal Panjang)
                </p>
                <p className="leading-relaxed">
                  {script === 'hiragana'
                    ? 'Hiragana memanjangkan vokal dengan menambah huruf vokal (あ・い・う・え・お). Contoh: おかあさん (okaasan = ibu).'
                    : 'Katakana selalu memakai tanda strip panjang (ー) untuk vokal panjang. Contoh: コーヒー (koohii = kopi).'}
                </p>
              </div>
            </div>
          </div>

          {/* Selected Character Detail Inspector */}
          <aside className="lg:col-span-4 bg-white border border-[#E5E5E0] rounded-2xl p-6 space-y-5 lg:sticky lg:top-20">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-[#6B7280]">Detail Karakter</p>
                <p className="font-jp text-6xl font-bold text-[#171A21] mt-1">
                  {selectedChar.char}
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-mono font-bold text-[#C82333]">
                  {selectedChar.romaji}
                </p>
                <button
                  type="button"
                  onClick={() => speakJapanese(selectedChar.char)}
                  className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E5E0] hover:bg-[#F3F3EF] text-xs font-medium text-[#171A21] cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#C82333]" />
                  <span>Audio</span>
                </button>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#FAFAF8] border border-[#E5E5E0] space-y-1.5">
              <p className="text-xs font-semibold text-[#171A21]">Panduan Urutan Goresan</p>
              <p className="text-xs text-[#5A606D] leading-relaxed">
                {selectedChar.strokeHint}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#FAFAF8] border border-[#E5E5E0] flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-[#6B7280]">Contoh Kosakata</p>
                <p className="font-jp text-lg font-bold text-[#171A21] mt-0.5">
                  {selectedChar.exampleWord}
                </p>
                <p className="text-xs text-[#5A606D]">
                  <span className="font-mono">{selectedChar.exampleRomaji}</span> —{' '}
                  {selectedChar.exampleMeaning}
                </p>
              </div>
              <button
                type="button"
                onClick={() => speakJapanese(selectedChar.exampleWord)}
                className="p-2 rounded-lg bg-white border border-[#E5E5E0] hover:border-[#C82333] cursor-pointer"
                aria-label="Putar contoh kosakata"
              >
                <Volume2 className="w-4 h-4 text-[#C82333]" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMode('writing')}
              className="w-full py-2.5 rounded-xl bg-[#1F2D45] hover:bg-[#172235] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Latih Menulis Huruf {selectedChar.char}
            </button>
          </aside>
        </div>
      )}

      {/* Mode 2: Interactive Writing Practice */}
      {mode === 'writing' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white border border-[#E5E5E0] rounded-2xl p-6 flex flex-col items-center">
            <p className="text-xs text-[#6B7280] mb-1">Kanvas Latihan Menulis</p>
            <h2 className="text-lg font-bold text-[#171A21] mb-4">
              Tulis <span className="font-jp text-[#C82333]">{selectedChar.char}</span> (
              {selectedChar.romaji})
            </h2>
            <WritingCanvas guideChar={selectedChar.char} size={260} />
            <p className="mt-4 text-xs text-center text-[#5A606D] max-w-xs leading-relaxed">
              {selectedChar.strokeHint}
            </p>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#E5E5E0] rounded-2xl p-6">
            <h3 className="text-sm font-bold text-[#171A21] mb-3">
              Pilih Huruf {script === 'hiragana' ? 'Hiragana' : 'Katakana'} untuk Dilatih
            </h3>
            <div className="grid grid-cols-5 sm:grid-cols-8 gap-2">
              {(script === 'hiragana' ? HIRAGANA_BASIC : KATAKANA_BASIC).map((item) => (
                <button
                  key={item.char}
                  type="button"
                  onClick={() => {
                    setSelectedChar(item);
                    speakJapanese(item.char);
                  }}
                  className={`p-2.5 rounded-lg border text-center cursor-pointer transition-colors ${
                    selectedChar.char === item.char
                      ? 'bg-[#C82333] border-[#C82333] text-white'
                      : 'bg-[#FAFAF8] border-[#E5E5E0] text-[#171A21] hover:border-[#1F2D45]'
                  }`}
                >
                  <p className="font-jp text-lg font-bold leading-none">{item.char}</p>
                  <p className="text-[10px] font-mono mt-1 opacity-80">{item.romaji}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mode 3: Tebak Huruf Quiz */}
      {mode === 'quiz' && (
        <div className="max-w-xl bg-white border border-[#E5E5E0] rounded-2xl p-7 space-y-6">
          <div className="flex items-center justify-between text-xs text-[#5A606D]">
            <span>
              Kuis Tebak {script === 'hiragana' ? 'Hiragana' : 'Katakana'} · Soal{' '}
              <span className="tabular-nums">
                {quizIdx + 1}/{quizPool.length}
              </span>
            </span>
            <span className="font-mono font-semibold text-[#171A21] tabular-nums">
              Benar: {quizScore.correct}/{quizScore.total}
            </span>
          </div>

          <div className="py-8 rounded-xl bg-[#FAFAF8] border border-[#E5E5E0] text-center">
            <p className="font-jp text-7xl font-bold text-[#171A21]">{activeQuizChar.char}</p>
            <button
              type="button"
              onClick={() => speakJapanese(activeQuizChar.char)}
              className="mt-4 inline-flex items-center gap-1.5 text-xs text-[#C82333] font-medium hover:underline cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Dengar bunyi huruf</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {quizOptions.map((opt) => {
              const isSelected = quizChoice === opt.romaji;
              const isRight = opt.romaji === activeQuizChar.romaji;
              let style = 'bg-white border-[#E5E5E0] hover:border-[#1F2D45] text-[#171A21]';
              if (quizChoice) {
                if (isRight) style = 'bg-[#ECFDF5] border-[#059669] text-[#065F46]';
                else if (isSelected) style = 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]';
              }
              return (
                <button
                  key={opt.romaji}
                  type="button"
                  onClick={() => handleAnswerQuiz(opt.romaji)}
                  className={`py-3.5 rounded-xl border font-mono text-base font-bold transition-colors cursor-pointer ${style}`}
                >
                  {opt.romaji}
                </button>
              );
            })}
          </div>

          {quizChoice && (
            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2 text-sm font-semibold">
                {quizChoice === activeQuizChar.romaji ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[#059669]" />
                    <span className="text-[#065F46]">
                      Tepat! ({activeQuizChar.exampleWord} = {activeQuizChar.exampleMeaning})
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-[#DC2626]" />
                    <span className="text-[#991B1B]">
                      Jawaban benar: {activeQuizChar.romaji}
                    </span>
                  </>
                )}
              </div>

              {quizIdx + 1 < quizPool.length ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuizIdx((i) => i + 1);
                    setQuizChoice(null);
                  }}
                  className="px-4 py-2 rounded-lg bg-[#171A21] text-white text-xs font-semibold cursor-pointer"
                >
                  Soal Berikutnya
                </button>
              ) : (
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono font-semibold text-[#059669]">
                    +15 XP tersimpan
                  </span>
                  <button
                    type="button"
                    onClick={() => startQuiz(script)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#C82333] text-white text-xs font-semibold cursor-pointer"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    <span>Acak Sesi Baru</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

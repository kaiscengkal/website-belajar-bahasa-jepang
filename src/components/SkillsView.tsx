import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Mic,
  MicOff,
  Play,
  Square,
  Volume2,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import {
  createJapaneseSpeechRecognizer,
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  speakJapanese,
  stopJapaneseAudio,
} from '../lib/speech';
import { ListeningItem, ReadingItem } from '../types/app';
import { useProgress } from '../context/ProgressContext';

const SPEAKING_SCENARIOS = [
  {
    id: 'intro',
    title: 'Perkenalan Diri (Jikoshoukai)',
    level: 'L0 / N5',
    lines: [
      { jp: 'はじめまして。わたしは リナです。', romaji: 'Hajimemashite. Watashi wa Rina desu.', id: 'Perkenalkan. Saya Rina.' },
      { jp: 'インドネシアから きました。', romaji: 'Indoneshia kara kimashita.', id: 'Saya datang dari Indonesia.' },
      { jp: 'どうぞ よろしく おねがいします。', romaji: 'Douzo yoroshiku onegaishimasu.', id: 'Senang berkenalan dengan Anda.' },
    ],
  },
  {
    id: 'restaurant',
    title: 'Memesan Makanan di Restoran',
    level: 'N5',
    lines: [
      { jp: 'すみません、メニューを ください。', romaji: 'Sumimasen, menyuu o kudasai.', id: 'Permisi, tolong menunya.' },
      { jp: 'ラーメンを ひとつ おねがいします。', romaji: 'Raamen o hitotsu onegaishimasu.', id: 'Tolong satu mangkuk ramen.' },
      { jp: 'おかいけいを おねがいします。', romaji: 'Okaikei o onegaishimasu.', id: 'Tolong tagihannya (bayar).' },
    ],
  },
  {
    id: 'station',
    title: 'Menanyakan Arah di Stasiun',
    level: 'N4',
    lines: [
      { jp: 'すみません、この でんしゃは とうきょうへ いきますか。', romaji: 'Sumimasen, kono densha wa Toukyou e ikimasu ka.', id: 'Permisi, apakah kereta ini menuju Tokyo?' },
      { jp: 'つぎの えきで のりかえて ください。', romaji: 'Tsugi no eki de norikaete kudasai.', id: 'Silakan transit di stasiun berikutnya.' },
    ],
  },
  {
    id: 'work',
    title: 'Komunikasi Sopan di Tempat Kerja',
    level: 'N4 / N3',
    lines: [
      { jp: 'おはようございます。きょうも よろしく おねがいします。', romaji: 'Ohayou gozaimasu. Kyou mo yoroshiku onegaishimasu.', id: 'Selamat pagi. Mohon kerja samanya hari ini juga.' },
      { jp: 'しりょうを かくにんして いただけますか。', romaji: 'Shiryou o kakunin shite itadakemasu ka.', id: 'Bisakah Anda memeriksa dokumen ini?' },
      { jp: 'おさきに しつれいします。', romaji: 'Osaki ni shitsurei shimasu.', id: 'Permisi, saya pulang duluan.' },
    ],
  },
];

const WRITING_DRILLS = [
  {
    id: 1,
    level: 'N5',
    indonesian: 'Saya belajar bahasa Jepang di perpustakaan.',
    tokens: ['わたしは', 'としょかんで', 'にほんごを', 'べんきょうします。'],
    expected: 'わたしは としょかんで にほんごを べんきょうします。',
    note: 'Urutan bahasa Jepang adalah Subjek (は) → Tempat Aktivitas (で) → Objek (を) → Kata Kerja di akhir.',
  },
  {
    id: 2,
    level: 'N5',
    indonesian: 'Kemarin saya minum kopi bersama teman.',
    tokens: ['きのう', 'ともだちと', 'コーヒーを', 'のみました。'],
    expected: 'きのう ともだちと コーヒーを のみました。',
    note: 'Waktu (きのう) biasanya di awal, partikel と menandai "bersama", dan のみました adalah bentuk lampau.',
  },
  {
    id: 3,
    level: 'N4',
    indonesian: 'Tolong tuliskan nama Anda di sini.',
    tokens: ['ここに', 'なまえを', 'かいて', 'ください。'],
    expected: 'ここに なまえを かいて ください。',
    note: 'Gunakan bentuk て (かいて) + ください untuk permintaan sopan.',
  },
];

export function SkillsView() {
  const { settings, updateSettings, recordPracticeBonus } = useProgress();
  const [skillTab, setSkillTab] = useState<'listening' | 'reading' | 'speaking' | 'writing'>(
    'listening'
  );

  // Listening state
  const [listeningItems, setListeningItems] = useState<ListeningItem[]>([]);
  const [activeListen, setActiveListen] = useState<ListeningItem | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showListenTranscript, setShowListenTranscript] = useState(false);
  const [showListenTranslation, setShowListenTranslation] = useState(false);
  const [listenAnswers, setListenAnswers] = useState<Record<number, number>>({});
  const [listenChecked, setListenChecked] = useState(false);

  // Reading state
  const [readingItems, setReadingItems] = useState<ReadingItem[]>([]);
  const [activeReading, setActiveReading] = useState<ReadingItem | null>(null);
  const [showReadTranslation, setShowReadTranslation] = useState(false);
  const [readAnswers, setReadAnswers] = useState<Record<number, number>>({});
  const [readChecked, setReadChecked] = useState(false);

  const speechRate = settings.speechRate;
  const showFurigana = settings.showFurigana;

  // Speaking state
  const [activeScenarioIdx, setActiveScenarioIdx] = useState(0);
  const [recordingLineIdx, setRecordingLineIdx] = useState<number | null>(null);
  const [recognizedText, setRecognizedText] = useState<Record<number, string>>({});
  const [speechError, setSpeechError] = useState<string | null>(null);

  // Writing sentence builder state
  const [drillIdx, setDrillIdx] = useState(0);
  const [chosenTokens, setChosenTokens] = useState<string[]>([]);
  const [drillChecked, setDrillChecked] = useState(false);

  useEffect(() => {
    apiRequest<{ materials: ListeningItem[] }>('/api/listening')
      .then((res) => {
        setListeningItems(res.materials);
        setActiveListen(res.materials[0] ?? null);
      })
      .catch(() => {});
    apiRequest<{ materials: ReadingItem[] }>('/api/reading')
      .then((res) => {
        setReadingItems(res.materials);
        setActiveReading(res.materials[0] ?? null);
      })
      .catch(() => {});

    return () => stopJapaneseAudio();
  }, []);

  const handlePlayListening = () => {
    if (!activeListen) return;
    if (isPlaying) {
      stopJapaneseAudio();
      setIsPlaying(false);
      return;
    }
    const cleanScript = activeListen.transcriptJp.replace(/^[^：]+：/gm, '');
    const ok = speakJapanese(cleanScript, {
      rate: speechRate,
      onStart: () => setIsPlaying(true),
      onEnd: () => setIsPlaying(false),
      onError: () => setIsPlaying(false),
    });
    if (!ok) setIsPlaying(false);
  };

  const handleStartVoiceRecognition = (lineIdx: number) => {
    setSpeechError(null);
    const recognizer = createJapaneseSpeechRecognizer();
    if (!recognizer) {
      setSpeechError(
        'Browser ini belum mendukung Web Speech Recognition untuk bahasa Jepang. Gunakan Chrome/Edge desktop untuk latihan suara.'
      );
      return;
    }
    setRecordingLineIdx(lineIdx);
    recognizer.onresult = (ev) => {
      const transcript = ev.results?.[0]?.[0]?.transcript || '';
      setRecognizedText((prev) => ({ ...prev, [lineIdx]: transcript }));
    };
    recognizer.onerror = () => {
      setSpeechError('Tidak dapat menangkap suara mikrofon. Pastikan izin mikrofon aktif.');
      setRecordingLineIdx(null);
    };
    recognizer.onend = () => {
      setRecordingLineIdx(null);
    };
    recognizer.start();
  };

  const currentDrill = WRITING_DRILLS[drillIdx];
  const availableTokens = currentDrill.tokens.filter((t) => !chosenTokens.includes(t));
  const builtSentence = chosenTokens.join(' ');
  const isDrillCorrect = builtSentence === currentDrill.expected;

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#C82333] mb-1">
            Empat Keterampilan Bahasa Jepang
          </p>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-[#171A21]">
            Listening, Reading, Speaking &amp; Writing
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EFEFE9] rounded-xl self-start">
          {(
            [
              { id: 'listening', label: 'Listening' },
              { id: 'reading', label: 'Reading' },
              { id: 'speaking', label: 'Speaking' },
              { id: 'writing', label: 'Writing' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                stopJapaneseAudio();
                setIsPlaying(false);
                setSkillTab(t.id);
              }}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                skillTab === t.id ? 'bg-white text-[#171A21] shadow-sm' : 'text-[#5A606D]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* LISTENING TAB */}
      {skillTab === 'listening' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-2.5">
            {listeningItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  stopJapaneseAudio();
                  setIsPlaying(false);
                  setActiveListen(item);
                  setListenAnswers({});
                  setListenChecked(false);
                  setShowListenTranscript(false);
                  setShowListenTranslation(false);
                }}
                className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  activeListen?.id === item.id
                    ? 'bg-[#1F2D45] border-[#1F2D45] text-white'
                    : 'bg-white border-[#E5E5E0] text-[#171A21] hover:border-[#C82333]'
                }`}
              >
                <p
                  className={`text-xs font-mono ${
                    activeListen?.id === item.id ? 'text-white/75' : 'text-[#C82333]'
                  }`}
                >
                  {item.levelCode} · {item.category}
                </p>
                <p className="text-sm font-bold mt-0.5">{item.title}</p>
              </button>
            ))}
          </div>

          {activeListen && (
            <div className="lg:col-span-8 bg-white border border-[#E5E5E0] rounded-2xl p-6 space-y-6">
              <div>
                <p className="text-xs font-mono text-[#C82333]">
                  {activeListen.levelCode} · {activeListen.category}
                </p>
                <h2 className="text-xl font-bold text-[#171A21] mt-0.5">{activeListen.title}</h2>
              </div>

              {/* Audio Player Controls */}
              <div className="p-5 rounded-xl bg-[#FAFAF8] border border-[#E5E5E0] flex flex-wrap items-center justify-between gap-4">
                {isSpeechSynthesisSupported() ? (
                  <>
                    <button
                      type="button"
                      onClick={handlePlayListening}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C82333] hover:bg-[#A91C2A] text-white text-xs font-semibold cursor-pointer"
                    >
                      {isPlaying ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      <span>{isPlaying ? 'Hentikan Audio' : 'Putar Percakapan Jepang'}</span>
                    </button>

                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="text-[#5A606D] mr-1">Kecepatan:</span>
                      {[0.7, 0.95, 1.2].map((rate) => (
                        <button
                          key={rate}
                          type="button"
                          onClick={() => updateSettings({ speechRate: rate })}
                          className={`px-2.5 py-1 rounded-md border font-mono cursor-pointer ${
                            speechRate === rate
                              ? 'bg-[#171A21] text-white border-[#171A21]'
                              : 'bg-white text-[#5A606D] border-[#E5E5E0]'
                          }`}
                        >
                          {rate}x
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-[#991B1B]">
                    Pemutar audio Web Speech API tidak tersedia di browser ini. Anda tetap dapat
                    mempelajari transkrip dan latihan pemahaman di bawah.
                  </p>
                )}
              </div>

              {/* Comprehension Questions */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-[#171A21]">Pertanyaan Pemahaman</h3>
                {activeListen.questionsJson.map((q, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-[#FAFAF8] border border-[#E5E5E0] space-y-2.5"
                  >
                    <p className="text-sm font-semibold text-[#171A21]">
                      {idx + 1}. {q.prompt}
                    </p>
                    <div className="space-y-1.5">
                      {q.options.map((opt, optIdx) => {
                        const selected = listenAnswers[idx] === optIdx;
                        const isCorrect = q.correctIndex === optIdx;
                        let style = 'bg-white border-[#E5E5E0] text-[#171A21]';
                        if (listenChecked) {
                          if (isCorrect) style = 'bg-[#ECFDF5] border-[#059669] text-[#065F46]';
                          else if (selected) style = 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]';
                        } else if (selected) {
                          style = 'bg-[#1F2D45] border-[#1F2D45] text-white';
                        }
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() =>
                              !listenChecked &&
                              setListenAnswers((prev) => ({ ...prev, [idx]: optIdx }))
                            }
                            className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-xs font-medium cursor-pointer ${style}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {listenChecked && (
                      <p className="text-xs text-[#5A606D] pt-1">Pembahasan: {q.explanation}</p>
                    )}
                  </div>
                ))}

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (!listenChecked) {
                        setListenChecked(true);
                        recordPracticeBonus(3, 10).catch(() => {});
                      }
                    }}
                    className="px-4 py-2 rounded-lg bg-[#1F2D45] text-white text-xs font-semibold cursor-pointer"
                  >
                    Periksa Jawaban
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowListenTranscript((v) => !v)}
                    className="px-4 py-2 rounded-lg border border-[#DCDCD5] text-xs font-medium text-[#171A21] cursor-pointer"
                  >
                    {showListenTranscript ? 'Sembunyikan Transkrip' : 'Tampilkan Transkrip & Furigana'}
                  </button>
                  {listenChecked && (
                    <button
                      type="button"
                      onClick={() => setShowListenTranslation((v) => !v)}
                      className="px-4 py-2 rounded-lg border border-[#DCDCD5] text-xs font-medium text-[#171A21] cursor-pointer"
                    >
                      {showListenTranslation ? 'Sembunyikan Terjemahan' : 'Buka Terjemahan Indonesia'}
                    </button>
                  )}
                </div>
              </div>

              {showListenTranscript && (
                <div className="p-5 rounded-xl bg-[#FAFAF8] border border-[#E5E5E0] space-y-2">
                  <p className="text-xs font-bold text-[#171A21]">Transkrip (Furigana)</p>
                  <p className="font-jp text-sm text-[#171A21] whitespace-pre-line leading-relaxed">
                    {activeListen.furiganaText}
                  </p>
                  <p className="text-xs font-mono text-[#6B7280] whitespace-pre-line pt-2">
                    {activeListen.romajiText}
                  </p>
                </div>
              )}

              {showListenTranslation && (
                <div className="p-5 rounded-xl bg-[#FAFAF8] border border-[#E5E5E0] space-y-1.5">
                  <p className="text-xs font-bold text-[#171A21]">Terjemahan Bahasa Indonesia</p>
                  <p className="text-sm text-[#39404D] whitespace-pre-line leading-relaxed">
                    {activeListen.translationId}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* READING TAB */}
      {skillTab === 'reading' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-2.5">
            {readingItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveReading(item);
                  setReadAnswers({});
                  setReadChecked(false);
                  setShowReadTranslation(false);
                }}
                className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  activeReading?.id === item.id
                    ? 'bg-[#1F2D45] border-[#1F2D45] text-white'
                    : 'bg-white border-[#E5E5E0] text-[#171A21] hover:border-[#C82333]'
                }`}
              >
                <p
                  className={`text-xs font-mono ${
                    activeReading?.id === item.id ? 'text-white/75' : 'text-[#C82333]'
                  }`}
                >
                  {item.levelCode} · {item.theme}
                </p>
                <p className="text-sm font-bold mt-0.5">{item.title}</p>
                <p
                  className={`text-xs font-jp mt-0.5 ${
                    activeReading?.id === item.id ? 'text-white/70' : 'text-[#6B7280]'
                  }`}
                >
                  {item.japaneseTitle}
                </p>
              </button>
            ))}
          </div>

          {activeReading && (
            <div className="lg:col-span-8 bg-white border border-[#E5E5E0] rounded-2xl p-6 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-mono text-[#C82333]">
                    {activeReading.levelCode} · Tema: {activeReading.theme}
                  </p>
                  <h2 className="text-xl font-bold text-[#171A21] mt-0.5">
                    {activeReading.title}
                  </h2>
                  <p className="font-jp text-sm text-[#5A606D]">{activeReading.japaneseTitle}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateSettings({ showFurigana: !showFurigana })}
                    className="px-3 py-1.5 rounded-lg border border-[#DCDCD5] text-xs font-semibold text-[#171A21] cursor-pointer"
                  >
                    Furigana: {showFurigana ? 'Aktif' : 'Nonaktif'}
                  </button>
                  <button
                    type="button"
                    onClick={() => speakJapanese(activeReading.contentJp)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DCDCD5] text-xs font-semibold text-[#171A21] cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-[#C82333]" />
                    <span>Bacakan</span>
                  </button>
                </div>
              </div>

              <div className="p-6 rounded-xl bg-[#FAFAF8] border border-[#E5E5E0]">
                <p className="font-jp text-base lg:text-lg leading-[2] text-[#171A21]">
                  {showFurigana ? activeReading.furiganaText : activeReading.contentJp}
                </p>
              </div>

              {/* Glossary */}
              <div>
                <h3 className="text-xs font-bold text-[#171A21] mb-2.5">Kosakata Kunci Bacaan</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activeReading.glossaryJson.map((g, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-[#FAFAF8] border border-[#E5E5E0] text-xs"
                    >
                      <span className="font-jp font-bold text-[#171A21]">{g.word}</span>{' '}
                      <span className="font-mono text-[#6B7280]">({g.reading})</span> —{' '}
                      <span className="text-[#39404D]">{g.meaning}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setShowReadTranslation((v) => !v)}
                  className="text-xs font-semibold text-[#C82333] hover:underline cursor-pointer"
                >
                  {showReadTranslation
                    ? 'Sembunyikan Terjemahan Indonesia'
                    : 'Tampilkan Terjemahan Indonesia'}
                </button>
                {showReadTranslation && (
                  <p className="mt-2.5 p-4 rounded-xl bg-[#FAFAF8] border border-[#E5E5E0] text-sm text-[#39404D] leading-relaxed">
                    {activeReading.translationId}
                  </p>
                )}
              </div>

              {/* Comprehension Questions */}
              <div className="space-y-4 pt-3 border-t border-[#EFEFE9]">
                <h3 className="text-sm font-bold text-[#171A21]">Pertanyaan Pemahaman Bacaan</h3>
                {activeReading.questionsJson.map((q, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-[#FAFAF8] border border-[#E5E5E0] space-y-2"
                  >
                    <p className="text-sm font-semibold text-[#171A21]">
                      {idx + 1}. {q.prompt}
                    </p>
                    <div className="space-y-1.5">
                      {q.options.map((opt, optIdx) => {
                        const selected = readAnswers[idx] === optIdx;
                        const isRight = q.correctIndex === optIdx;
                        let style = 'bg-white border-[#E5E5E0] text-[#171A21]';
                        if (readChecked) {
                          if (isRight) style = 'bg-[#ECFDF5] border-[#059669] text-[#065F46]';
                          else if (selected) style = 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]';
                        } else if (selected) {
                          style = 'bg-[#1F2D45] border-[#1F2D45] text-white';
                        }
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() =>
                              !readChecked &&
                              setReadAnswers((prev) => ({ ...prev, [idx]: optIdx }))
                            }
                            className={`w-full text-left px-3.5 py-2 rounded-lg border text-xs font-medium cursor-pointer ${style}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {readChecked && (
                      <p className="text-xs text-[#5A606D] pt-1">Pembahasan: {q.explanation}</p>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    if (!readChecked) {
                      setReadChecked(true);
                      recordPracticeBonus(3, 10).catch(() => {});
                    }
                  }}
                  className="px-4 py-2 rounded-lg bg-[#1F2D45] text-white text-xs font-semibold cursor-pointer"
                >
                  Periksa Jawaban Bacaan
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SPEAKING TAB */}
      {skillTab === 'speaking' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-2.5">
            {SPEAKING_SCENARIOS.map((sc, idx) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => {
                  setActiveScenarioIdx(idx);
                  setRecognizedText({});
                  setSpeechError(null);
                }}
                className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  activeScenarioIdx === idx
                    ? 'bg-[#1F2D45] border-[#1F2D45] text-white'
                    : 'bg-white border-[#E5E5E0] text-[#171A21] hover:border-[#C82333]'
                }`}
              >
                <p
                  className={`text-xs font-mono ${
                    activeScenarioIdx === idx ? 'text-white/75' : 'text-[#C82333]'
                  }`}
                >
                  {sc.level}
                </p>
                <p className="text-sm font-bold mt-0.5">{sc.title}</p>
              </button>
            ))}
          </div>

          <div className="lg:col-span-8 bg-white border border-[#E5E5E0] rounded-2xl p-6 space-y-5">
            <div>
              <h2 className="text-xl font-bold text-[#171A21]">
                {SPEAKING_SCENARIOS[activeScenarioIdx].title}
              </h2>
              <p className="text-xs text-[#5A606D] mt-1">
                Dengarkan contoh pengucapan terlebih dahulu, lalu tirukan menggunakan mikrofon.
                Catatan transparansi: pengenalan suara browser membantu mencocokkan teks yang
                terdengar, namun belum menilai pitch accent secara akustik mendalam.
              </p>
            </div>

            {speechError && (
              <div className="p-3.5 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E]">
                {speechError}
              </div>
            )}

            <div className="space-y-4">
              {SPEAKING_SCENARIOS[activeScenarioIdx].lines.map((line, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-[#FAFAF8] border border-[#E5E5E0] space-y-3"
                >
                  <div>
                    <p className="font-jp text-lg font-bold text-[#171A21]">{line.jp}</p>
                    <p className="text-xs font-mono text-[#6B7280] mt-0.5">{line.romaji}</p>
                    <p className="text-sm text-[#39404D] mt-0.5">{line.id}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => speakJapanese(line.jp, { rate: 0.88 })}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#DCDCD5] text-xs font-semibold text-[#171A21] cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-[#C82333]" />
                      <span>Dengar Contoh</span>
                    </button>

                    {isSpeechRecognitionSupported() && (
                      <button
                        type="button"
                        onClick={() => handleStartVoiceRecognition(idx)}
                        disabled={recordingLineIdx !== null}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                          recordingLineIdx === idx
                            ? 'bg-[#C82333] text-white'
                            : 'bg-[#1F2D45] text-white'
                        }`}
                      >
                        {recordingLineIdx === idx ? (
                          <>
                            <MicOff className="w-3.5 h-3.5" />
                            <span>Mendengarkan...</span>
                          </>
                        ) : (
                          <>
                            <Mic className="w-3.5 h-3.5" />
                            <span>Latih Ucapkan</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  {recognizedText[idx] && (
                    <div className="p-3 rounded-lg bg-white border border-[#E5E5E0] text-xs">
                      <span className="text-[#6B7280]">Transkrip terdengar: </span>
                      <span className="font-jp font-semibold text-[#171A21]">
                        {recognizedText[idx]}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* WRITING TAB (Sentence Composition Drill) */}
      {skillTab === 'writing' && (
        <div className="max-w-2xl bg-white border border-[#E5E5E0] rounded-2xl p-6 lg:p-8 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-mono text-[#C82333]">
                Latihan Susun Kalimat &amp; Terjemahan · {currentDrill.level}
              </p>
              <h2 className="text-xl font-bold text-[#171A21] mt-0.5">
                Susun Kalimat Bahasa Jepang yang Tepat
              </h2>
            </div>
            <span className="text-xs font-mono text-[#6B7280] tabular-nums">
              {drillIdx + 1} / {WRITING_DRILLS.length}
            </span>
          </div>

          <div className="p-4 rounded-xl bg-[#FAFAF8] border border-[#E5E5E0]">
            <p className="text-xs text-[#6B7280]">Terjemahkan ke Bahasa Jepang:</p>
            <p className="text-base font-bold text-[#171A21] mt-1">{currentDrill.indonesian}</p>
          </div>

          {/* Built Sentence Slot */}
          <div className="min-h-[68px] p-4 rounded-xl border border-dashed border-[#CBD5E1] bg-white flex flex-wrap items-center gap-2">
            {chosenTokens.length === 0 ? (
              <span className="text-xs text-[#94A3B8]">
                Klik potongan kata di bawah secara berurutan untuk menyusun kalimat...
              </span>
            ) : (
              chosenTokens.map((tok) => (
                <button
                  key={tok}
                  type="button"
                  onClick={() => {
                    setChosenTokens((prev) => prev.filter((t) => t !== tok));
                    setDrillChecked(false);
                  }}
                  className="px-3.5 py-2 rounded-lg bg-[#1F2D45] text-white font-jp text-sm font-semibold cursor-pointer"
                >
                  {tok}
                </button>
              ))
            )}
          </div>

          {/* Word Bank */}
          <div className="flex flex-wrap gap-2">
            {availableTokens.map((tok) => (
              <button
                key={tok}
                type="button"
                onClick={() => {
                  setChosenTokens((prev) => [...prev, tok]);
                  setDrillChecked(false);
                }}
                className="px-3.5 py-2 rounded-lg bg-[#FAFAF8] hover:bg-[#EFEFE9] border border-[#DCDCD5] font-jp text-sm font-semibold text-[#171A21] cursor-pointer"
              >
                {tok}
              </button>
            ))}
          </div>

          {drillChecked && (
            <div
              className={`p-4 rounded-xl border text-xs leading-relaxed ${
                isDrillCorrect
                  ? 'bg-[#ECFDF5] border-[#059669] text-[#065F46]'
                  : 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]'
              }`}
            >
              <p className="font-bold flex items-center gap-1.5 mb-1">
                {isDrillCorrect && <CheckCircle2 className="w-4 h-4" />}
                <span>
                  {isDrillCorrect
                    ? 'Susunan Kalimat Tepat!'
                    : `Belum tepat. Susunan yang benar: ${currentDrill.expected}`}
                </span>
              </p>
              <p>{currentDrill.note}</p>
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => {
                if (!drillChecked && builtSentence === currentDrill.expected) {
                  recordPracticeBonus(2, 8).catch(() => {});
                }
                setDrillChecked(true);
              }}
              disabled={chosenTokens.length === 0}
              className="px-5 py-2.5 rounded-xl bg-[#C82333] disabled:opacity-40 text-white text-xs font-semibold cursor-pointer"
            >
              Periksa Susunan
            </button>
            <button
              type="button"
              onClick={() => {
                setDrillIdx((i) => (i + 1) % WRITING_DRILLS.length);
                setChosenTokens([]);
                setDrillChecked(false);
              }}
              className="px-4 py-2.5 rounded-xl border border-[#DCDCD5] text-xs font-semibold text-[#171A21] cursor-pointer"
            >
              Latihan Berikutnya
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

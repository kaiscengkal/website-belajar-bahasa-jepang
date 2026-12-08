import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  RotateCw,
  Volume2,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { CurriculumLevel, PublicStats } from '../types/app';
import { speakJapanese } from '../lib/speech';
import { apiRequest } from '../lib/api';

interface LandingPageProps {
  isAuthenticated: boolean;
  onStartLearning: () => void;
  onExploreCurriculum: () => void;
  onOpenAuth: () => void;
}

const PREVIEW_CARDS = [
  {
    jp: '日本語',
    reading: 'にほんご · nihongo',
    meaning: 'Bahasa Jepang',
    exampleJp: '毎日 日本語を 勉強します。',
    exampleId: 'Setiap hari saya belajar bahasa Jepang.',
    level: 'N5',
  },
  {
    jp: '約束',
    reading: 'やくそく · yakusoku',
    meaning: 'Janji',
    exampleJp: '友だちとの 約束を 守ります。',
    exampleId: 'Menepati janji dengan teman.',
    level: 'N4',
  },
  {
    jp: '目標',
    reading: 'もくひょう · mokuhyou',
    meaning: 'Target / Tujuan',
    exampleJp: '今年の 目標は JLPT N3 合格です。',
    exampleId: 'Target tahun ini adalah lulus JLPT N3.',
    level: 'N3',
  },
];

const MINI_QUIZ = {
  prompt: 'Pilih partikel yang benar untuk lokasi aktivitas aktif ("Membaca buku di perpustakaan"):',
  japanese: 'としょかん（　）ほんを よみます。',
  options: [
    { key: 'A', label: 'に (ni)' },
    { key: 'B', label: 'で (de)' },
    { key: 'C', label: 'を (o)' },
    { key: 'D', label: 'へ (e)' },
  ],
  correctKey: 'B',
  explanation:
    'Partikel で digunakan untuk menyatakan tempat terjadinya suatu aktivitas dinamis (membaca, belajar, makan). Partikel に dipakai untuk keberadaan (あります・います) atau tujuan.',
};

const FAQS = [
  {
    q: 'Apakah saya bisa belajar jika sama sekali belum mengenal huruf Hiragana dan Katakana?',
    a: 'Bisa. Kurikulum dimulai dari Level 0 (Dasar Bahasa Jepang) lengkap dengan tabel 46 huruf dasar Hiragana & Katakana, dakuten, handakuten, bunyi kombinasi, audio pelafalan, hingga kanvas latihan menulis langsung di layar.',
  },
  {
    q: 'Bagaimana sistem Flashcard Spaced Repetition (SM-2) bekerja?',
    a: 'Setiap kali Anda menilai tingkat hafalan sebuah kosakata (Ulangi, Sulit, Baik, atau Sangat Hafal), algoritma SM-2 menghitung interval pengulangan berikutnya secara otomatis dan menyimpannya ke database akun Anda.',
  },
  {
    q: 'Apakah skor simulasi JLPT di sini merupakan sertifikat resmi JLPT?',
    a: 'Tidak. Simulasi JLPT di NIHONGO MASTER adalah sarana latihan terukur berwaktu dengan pembahasan lengkap untuk membantu persiapan Anda sebelum mengikuti ujian resmi JLPT yang diselenggarakan Japan Foundation.',
  },
  {
    q: 'Apakah progres belajar saya hilang jika saya keluar atau berganti perangkat?',
    a: 'Tidak. Setelah Anda masuk menggunakan akun Google, seluruh penyelesaian bab, penguasaan kosakata, kanji, riwayat kuis, dan XP tersimpan langsung di database PostgreSQL.',
  },
];

export function LandingPage({
  isAuthenticated,
  onStartLearning,
  onExploreCurriculum,
  onOpenAuth,
}: LandingPageProps) {
  const [stats, setStats] = useState<PublicStats | null>(null);
  const [levels, setLevels] = useState<CurriculumLevel[]>([]);
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [quizChoice, setQuizChoice] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    apiRequest<PublicStats>('/api/public/stats').then(setStats).catch(() => {});
    apiRequest<{ levels: CurriculumLevel[] }>('/api/curriculum')
      .then((res) => setLevels(res.levels))
      .catch(() => {});
  }, []);

  const activeCard = PREVIEW_CARDS[cardIdx];

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#171A21]">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#FAFAF8]/95 backdrop-blur-sm border-b border-[#E5E5E0]">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element Brand Wordmark */}
          <a
            href="#beranda"
            className="text-lg font-bold tracking-tight text-[#171A21] whitespace-nowrap shrink-0"
          >
            NIHONGO MASTER
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5A606D]">
            <a
              href="#beranda"
              className="hover:text-[#171A21] transition-colors whitespace-nowrap shrink-0"
            >
              Beranda
            </a>
            <a
              href="#kurikulum"
              className="hover:text-[#171A21] transition-colors whitespace-nowrap shrink-0"
            >
              Kurikulum
            </a>
            <a
              href="#fitur"
              className="hover:text-[#171A21] transition-colors whitespace-nowrap shrink-0"
            >
              Fitur
            </a>
            <a
              href="#tentang"
              className="hover:text-[#171A21] transition-colors whitespace-nowrap shrink-0"
            >
              Tentang Kami
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={isAuthenticated ? onStartLearning : onOpenAuth}
              className="px-4 py-2 rounded-lg bg-[#C82333] hover:bg-[#A91C2A] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isAuthenticated ? 'Buka Dashboard' : 'Mulai Gratis'}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="beranda" className="max-w-[1200px] mx-auto px-6 pt-14 pb-16 lg:pt-20 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-medium text-[#C82333] mb-3 font-jp">
              日本語マスター · Belajar Bahasa Jepang dari Nol hingga Mahir
            </p>
            <h1 className="text-[clamp(2.25rem,4vw,3.5rem)] font-extrabold tracking-tight leading-[1.1] text-[#171A21]">
              Kuasai Bahasa Jepang, Mulai dari Nol hingga Mahir.
            </h1>
            <p className="mt-5 text-base lg:text-lg text-[#5A606D] leading-relaxed max-w-xl">
              Belajar huruf, kosakata, kanji, tata bahasa, percakapan, hingga persiapan JLPT
              N5–N1 dalam satu platform terstruktur berbahasa Indonesia.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={isAuthenticated ? onStartLearning : onOpenAuth}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#C82333] hover:bg-[#A91C2A] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Mulai Belajar Gratis</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onExploreCurriculum}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-[#F3F3EF] text-[#171A21] border border-[#DCDCD5] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Jelajahi Kurikulum</span>
              </button>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#5A606D]">
              <span>Materi orisinal berbahasa Indonesia</span>
              <span aria-hidden="true">·</span>
              <span>Furigana, Romaji &amp; Audio Pelafalan</span>
              <span aria-hidden="true">·</span>
              <span>Progres tersimpan di akun Anda</span>
            </div>
          </div>

          <div className="lg:col-span-6 flex">
            <div className="relative w-full rounded-2xl overflow-hidden border border-[#E5E5E0] bg-[#ECECE6] min-h-[300px] lg:min-h-[420px]">
              <img
                src="/src/assets/images/hero_nihongo_study_1796707040281.jpg"
                alt="Meja belajar bahasa Jepang minimalis di pagi hari dengan buku catatan dan secangkir matcha"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Full-width Quantitative Platform Stats Strip */}
        <div className="mt-14 pt-10 border-t border-[#E5E5E0] grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {[
            { label: 'Tingkat Kurikulum', value: stats ? `${stats.levels} Level` : '6 Level', sub: 'L0 hingga JLPT N1' },
            { label: 'Bab Terstruktur', value: stats ? `${stats.lessons} Bab` : '10 Bab', sub: 'Teori, contoh & kuis' },
            { label: 'Kosakata & SRS', value: stats ? `${stats.vocabularies} Entri` : '24+ Entri', sub: 'Algoritma SM-2 aktif' },
            { label: 'Karakter Kanji', value: stats ? `${stats.kanji} Kanji` : '13+ Kanji', sub: 'On/Kun & goresan' },
            { label: 'Pola Tata Bahasa', value: stats ? `${stats.grammarPatterns} Pola` : '8+ Pola', sub: 'Rumus & perbandingan' },
            { label: 'Bank Soal Aktif', value: stats ? `${stats.questions} Soal` : '14+ Soal', sub: 'Penilaian otomatis' },
          ].map((item) => (
            <div key={item.label} className="space-y-1">
              <p className="text-2xl font-bold tracking-tight text-[#171A21] tabular-nums">
                {item.value}
              </p>
              <p className="text-sm font-medium text-[#171A21]">{item.label}</p>
              <p className="text-xs text-[#6B7280]">{item.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Curriculum Preview Section (L0 - N1) */}
      <section id="kurikulum" className="bg-white border-y border-[#E5E5E0] py-20">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#C82333] mb-2">Kurikulum Bertingkat L0 – N1</p>
              <h2 className="text-3xl font-bold tracking-tight text-[#171A21]">
                Alur belajar yang jelas dari huruf pertama sampai bacaan akademis.
              </h2>
            </div>
            <button
              type="button"
              onClick={onExploreCurriculum}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#1F2D45] hover:text-[#C82333] transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Buka seluruh silabus</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {levels.map((lvl) => (
              <div
                key={lvl.code}
                className="flex flex-col justify-between p-6 rounded-2xl bg-[#FAFAF8] border border-[#E5E5E0] hover:border-[#C82333]/40 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-[#5A606D] mb-3">
                    <span className="font-mono font-semibold text-[#C82333]">{lvl.code}</span>
                    <span>
                      {lvl.status === 'available'
                        ? 'Modul Lengkap Tersedia'
                        : 'Bab Inti Tersedia'}
                      {' · '}
                      {lvl.lessonCount} bab
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[#171A21]">{lvl.title}</h3>
                  <p className="text-xs font-jp text-[#6B7280] mt-0.5">{lvl.japaneseTitle}</p>
                  <p className="mt-3 text-sm text-[#5A606D] leading-relaxed">{lvl.description}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#E5E5E0] flex items-center justify-between">
                  <span className="text-xs text-[#6B7280] tabular-nums">
                    Estimasi ~{lvl.estimatedHours} jam belajar
                  </span>
                  <button
                    type="button"
                    onClick={onExploreCurriculum}
                    className="text-xs font-semibold text-[#171A21] hover:text-[#C82333] transition-colors cursor-pointer"
                  >
                    Lihat Bab →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Live Preview: Flashcard & Mini Quiz */}
      <section className="max-w-[1200px] mx-auto px-6 py-20">
        <div className="max-w-2xl mb-12">
          <p className="text-sm font-medium text-[#C82333] mb-2">Coba Langsung Sekarang</p>
          <h2 className="text-3xl font-bold tracking-tight text-[#171A21]">
            Rasakan pengalaman belajar interaktif sebelum membuat akun.
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Interactive Flashcard Preview */}
          <div className="lg:col-span-6 bg-white border border-[#E5E5E0] rounded-2xl p-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-[#5A606D] mb-5">
                <span>Pratinjau Flashcard SM-2 · Level {activeCard.level}</span>
                <span className="tabular-nums">
                  Kartu {cardIdx + 1} / {PREVIEW_CARDS.length}
                </span>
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
                className="min-h-[220px] rounded-xl bg-[#FAFAF8] border border-[#E5E5E0] p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:border-[#1F2D45]/40 transition-colors"
              >
                {!flipped ? (
                  <>
                    <p className="font-jp text-5xl font-bold text-[#171A21] mb-3">
                      {activeCard.jp}
                    </p>
                    <p className="text-sm text-[#5A606D]">{activeCard.reading}</p>
                    <p className="mt-5 text-xs text-[#6B7280]">
                      Klik kartu untuk melihat arti &amp; contoh kalimat
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-2xl font-bold text-[#C82333] mb-2">
                      {activeCard.meaning}
                    </p>
                    <p className="font-jp text-base text-[#171A21] mt-2">
                      {activeCard.exampleJp}
                    </p>
                    <p className="text-sm text-[#5A606D] mt-1">{activeCard.exampleId}</p>
                  </>
                )}
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => speakJapanese(activeCard.jp)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#E5E5E0] hover:bg-[#F3F3EF] text-xs font-medium text-[#171A21] transition-colors cursor-pointer"
              >
                <Volume2 className="w-4 h-4 text-[#C82333]" />
                <span>Dengar Pelafalan</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFlipped((f) => !f)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5E5E0] hover:bg-[#F3F3EF] text-xs font-medium text-[#171A21] transition-colors cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>Balik Kartu</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFlipped(false);
                    setCardIdx((i) => (i + 1) % PREVIEW_CARDS.length);
                  }}
                  className="px-3.5 py-2 rounded-lg bg-[#1F2D45] hover:bg-[#172235] text-white text-xs font-medium transition-colors cursor-pointer"
                >
                  Kartu Berikutnya
                </button>
              </div>
            </div>
          </div>

          {/* Interactive Mini Quiz Preview */}
          <div className="lg:col-span-6 bg-white border border-[#E5E5E0] rounded-2xl p-7 flex flex-col justify-between">
            <div>
              <p className="text-xs text-[#5A606D] mb-4">Pratinjau Latihan Partikel · JLPT N5</p>
              <p className="text-sm font-medium text-[#171A21] leading-relaxed">
                {MINI_QUIZ.prompt}
              </p>
              <p className="mt-3 p-4 rounded-xl bg-[#FAFAF8] border border-[#E5E5E0] font-jp text-xl font-semibold text-[#171A21]">
                {MINI_QUIZ.japanese}
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                {MINI_QUIZ.options.map((opt) => {
                  const selected = quizChoice === opt.key;
                  const isCorrect = opt.key === MINI_QUIZ.correctKey;
                  let btnStyle =
                    'bg-white border-[#E5E5E0] text-[#171A21] hover:border-[#1F2D45]';
                  if (quizChoice) {
                    if (isCorrect) {
                      btnStyle = 'bg-[#ECFDF5] border-[#059669] text-[#065F46]';
                    } else if (selected && !isCorrect) {
                      btnStyle = 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]';
                    }
                  }
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setQuizChoice(opt.key)}
                      className={`px-4 py-3 rounded-xl border text-left text-sm font-medium transition-colors cursor-pointer ${btnStyle}`}
                    >
                      <span className="font-mono text-xs mr-2 opacity-70">{opt.key}.</span>
                      <span className="font-jp">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {quizChoice && (
              <div className="mt-5 p-4 rounded-xl bg-[#FAFAF8] border border-[#E5E5E0] text-xs leading-relaxed">
                <div className="flex items-center gap-2 font-semibold mb-1">
                  {quizChoice === MINI_QUIZ.correctKey ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-[#059669]" />
                      <span className="text-[#065F46]">Jawaban Benar</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-[#DC2626]" />
                      <span className="text-[#991B1B]">
                        Belum tepat — Jawaban benar: B. で (de)
                      </span>
                    </>
                  )}
                </div>
                <p className="text-[#5A606D]">{MINI_QUIZ.explanation}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Core Features & Editorial Visuals */}
      <section id="fitur" className="bg-white border-y border-[#E5E5E0] py-20">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="max-w-2xl mb-14">
            <p className="text-sm font-medium text-[#C82333] mb-2">Fitur Utama Pembelajaran</p>
            <h2 className="text-3xl font-bold tracking-tight text-[#171A21]">
              Satu ekosistem terpadu untuk membaca, menulis, menyimak, dan berbicara.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14 items-stretch">
            <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-[#E5E5E0] bg-[#ECECE6] min-h-[280px]">
              <img
                src="/src/assets/images/curriculum_kyoto_path_1796707191854.jpg"
                alt="Perpustakaan kayu modern bergaya Jepang di Kyoto"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-5 flex flex-col justify-between gap-6">
              {[
                {
                  num: '01.',
                  title: 'Modul Huruf & Kanvas Menulis',
                  desc: 'Tabel lengkap Hiragana & Katakana (dasar, dakuten, handakuten, youon) dilengkapi panduan urutan goresan, audio, dan kanvas menulis interaktif.',
                },
                {
                  num: '02.',
                  title: 'Flashcard SM-2 & Kamus Kanji',
                  desc: 'Pengulangan terjadwal otomatis untuk kata yang masih sulit diingat, lengkap dengan On’yomi, Kun’yomi, radikal, dan contoh kalimat.',
                },
                {
                  num: '03.',
                  title: 'Bank Soal & Simulasi JLPT Berwaktu',
                  desc: 'Penilaian otomatis dari server, penanda soal ragu, pembahasan per soal, serta rekomendasi topik yang perlu diulang.',
                },
              ].map((feat) => (
                <div key={feat.num} className="pb-5 border-b border-[#E5E5E0] last:border-b-0 last:pb-0">
                  <h3 className="text-base font-bold text-[#171A21]">
                    <span className="font-mono text-[#C82333] mr-2">{feat.num}</span>
                    {feat.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#5A606D] leading-relaxed">{feat.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between gap-6 order-2 lg:order-1">
              {[
                {
                  num: '04.',
                  title: 'Listening, Reading & Speaking Praktis',
                  desc: 'Audio berkecepatan variabel (0.7x–1.2x), teks bacaan ber-furigana yang bisa dinyalakan/dimatikan, serta simulasi dialog harian.',
                },
                {
                  num: '05.',
                  title: 'AI Japanese Sensei Berbahasa Indonesia',
                  desc: 'Tanyakan perbedaan partikel, minta terjemahan beserta analisis, atau latih percakapan situasional dengan batas harian yang aman.',
                },
                {
                  num: '06.',
                  title: 'Dashboard Progres & Gamifikasi Terukur',
                  desc: 'Pantau streak harian, kalender aktivitas 28 hari, perolehan XP yang divalidasi server, dan pencapaian belajar nyata.',
                },
              ].map((feat) => (
                <div key={feat.num} className="pb-5 border-b border-[#E5E5E0] last:border-b-0 last:pb-0">
                  <h3 className="text-base font-bold text-[#171A21]">
                    <span className="font-mono text-[#C82333] mr-2">{feat.num}</span>
                    {feat.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#5A606D] leading-relaxed">{feat.desc}</p>
                </div>
              ))}
            </div>
            <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-[#E5E5E0] bg-[#ECECE6] min-h-[280px] order-1 lg:order-2">
              <img
                src="/src/assets/images/tokyo_conversation_cafe_1796707157456.jpg"
                alt="Suasana kafe minimalis modern di Tokyo untuk latihan percakapan sehari-hari"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* How It Works & About Section */}
      <section id="tentang" className="max-w-[1200px] mx-auto px-6 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-[#C82333] mb-2">Cara Kerja Platform</p>
            <h2 className="text-3xl font-bold tracking-tight text-[#171A21]">
              Dirancang khusus untuk kebiasaan belajar pengguna Indonesia.
            </h2>
            <p className="mt-4 text-sm text-[#5A606D] leading-relaxed">
              Setiap materi di NIHONGO MASTER disusun secara orisinal dengan membandingkan logika
              kalimat Indonesia dan Jepang, menyoroti kesalahan paling umum pembelajar pemula,
              dan menyimpan riwayat belajar Anda di database relasional.
            </p>
            <p className="mt-4 text-xs text-[#6B7280] leading-relaxed">
              Catatan transparansi: Kami tidak menampilkan testimoni fiktif. Ulasan pembelajar
              hanya akan dipublikasikan setelah terkumpul dari pengguna nyata yang telah
              menyelesaikan kurikulum.
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {[
              {
                step: 'Langkah 1',
                title: 'Pilih Level & Target Harian',
                body: 'Mulai dari Level 0 bila belum mengenal huruf Jepang, atau langsung lompat ke N5–N1 sesuai kemampuan saat ini.',
              },
              {
                step: 'Langkah 2',
                title: 'Pelajari Bab & Praktik Menulis',
                body: 'Baca teori ringkas berbahasa Indonesia, dengarkan pelafalan, kerjakan kuis bab, dan tandai bab selesai.',
              },
              {
                step: 'Langkah 3',
                title: 'Kunci Ingatan dengan Flashcard SM-2',
                body: 'Tinjau kosakata dan kanji setiap hari; sistem menjadwalkan ulang kata yang masih sering keliru.',
              },
              {
                step: 'Langkah 4',
                title: 'Uji Kesiapan lewat Simulasi JLPT',
                body: 'Kerjakan simulasi berwaktu, pelajari pembahasan otomatis, dan tanyakan materi sulit ke AI Japanese Sensei.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="p-6 rounded-2xl bg-white border border-[#E5E5E0]"
              >
                <p className="text-xs font-mono font-semibold text-[#C82333] mb-2">{item.step}</p>
                <h3 className="text-base font-bold text-[#171A21]">{item.title}</h3>
                <p className="mt-2 text-sm text-[#5A606D] leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ */}
        <div className="mt-20 pt-16 border-t border-[#E5E5E0]">
          <div className="max-w-2xl mb-8">
            <p className="text-sm font-medium text-[#C82333] mb-2">Pertanyaan Umum (FAQ)</p>
            <h2 className="text-2xl font-bold tracking-tight text-[#171A21]">
              Hal yang sering ditanyakan pembelajar baru
            </h2>
          </div>

          <div className="divide-y divide-[#E5E5E0] border-y border-[#E5E5E0]">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left py-1 cursor-pointer"
                  >
                    <span className="text-base font-semibold text-[#171A21]">{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#5A606D] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2.5 text-sm text-[#5A606D] leading-relaxed max-w-3xl">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Final Conversion Strip */}
        <div className="mt-20 p-8 lg:p-12 rounded-2xl bg-[#1F2D45] text-white flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-xs font-jp text-white/75 mb-2">今日から始めましょう</p>
            <h2 className="text-2xl lg:text-3xl font-bold tracking-tight">
              Bangun kebiasaan belajar bahasa Jepang yang konsisten hari ini.
            </h2>
            <p className="mt-2 text-sm text-white/80">
              Akses penuh ke kurikulum L0–N1, modul Hiragana &amp; Katakana, flashcard SM-2,
              bank soal, dan AI Sensei.
            </p>
          </div>
          <button
            type="button"
            onClick={isAuthenticated ? onStartLearning : onOpenAuth}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#C82333] hover:bg-[#A91C2A] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{isAuthenticated ? 'Masuk ke Dashboard' : 'Daftar & Mulai Belajar'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-[#E5E5E0] bg-white">
        <div className="max-w-[1200px] mx-auto px-6 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 text-sm text-[#5A606D]">
          <div>
            <p className="font-bold text-[#171A21]">NIHONGO MASTER · 日本語マスター</p>
            <p className="text-xs text-[#6B7280] mt-1">
              Belajar Bahasa Jepang dari Nol hingga Mahir. Platform edukasi untuk pembelajar Indonesia.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs">
            <a href="#beranda" className="hover:text-[#171A21] transition-colors">
              Beranda
            </a>
            <a href="#kurikulum" className="hover:text-[#171A21] transition-colors">
              Kurikulum
            </a>
            <a href="#fitur" className="hover:text-[#171A21] transition-colors">
              Fitur
            </a>
            <button
              type="button"
              onClick={onExploreCurriculum}
              className="hover:text-[#171A21] transition-colors cursor-pointer"
            >
              Akses Materi
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

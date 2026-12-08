import { count } from 'drizzle-orm';
import { db } from './index.ts';
import {
  achievements,
  flashcards,
  grammarPatterns,
  jlptExams,
  kanji,
  learningLevels,
  lessons,
  lessonSections,
  listeningMaterials,
  questionOptions,
  questions,
  readingMaterials,
  vocabularies,
} from './schema.ts';

let seedPromise: Promise<void> | null = null;

export function ensureDatabaseSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}

async function runSeed() {
  const [{ value: levelCount }] = await db.select({ value: count() }).from(learningLevels);
  if (levelCount > 0) {
    return;
  }

  // 1. Learning Levels
  const insertedLevels = await db
    .insert(learningLevels)
    .values([
      {
        code: 'L0',
        title: 'Dasar Bahasa Jepang',
        japaneseTitle: '基礎日本語',
        subtitle: 'Huruf, Pelafalan & Ungkapan Awal',
        description:
          'Pondasi wajib bagi pembelajar dari nol: sistem penulisan Hiragana & Katakana, aturan pelafalan bunyi panjang dan konsonan ganda, angka, serta salam sehari-hari.',
        status: 'available',
        orderIndex: 0,
        estimatedHours: 18,
      },
      {
        code: 'N5',
        title: 'JLPT N5 — Pemula',
        japaneseTitle: '初級・JLPT N5',
        subtitle: 'Struktur Kalimat & Percakapan Dasar',
        description:
          'Menguasai kalimat nominal dan verbal bentuk sopan (です・ます), partikel inti (は・が・を・に・で), kata sifat い/な, 800 kosakata dasar, dan 100 kanji awal.',
        status: 'available',
        orderIndex: 1,
        estimatedHours: 60,
      },
      {
        code: 'N4',
        title: 'JLPT N4 — Dasar Lanjutan',
        japaneseTitle: '初中級・JLPT N4',
        subtitle: 'Bentuk Kata Kerja & Kalimat Majemuk',
        description:
          'Pendalaman konjugasi bentuk て, bentuk ない, bentuk potensial, keinginan (〜たい), perbandingan, dan percakapan sehari-hari di sekolah maupun tempat kerja.',
        status: 'available',
        orderIndex: 2,
        estimatedHours: 80,
      },
      {
        code: 'N3',
        title: 'JLPT N3 — Menengah',
        japaneseTitle: '中級・JLPT N3',
        subtitle: 'Ekspresi Nuansa & Pemahaman Paragraf',
        description:
          'Jembatan menuju bahasa Jepang alami: membaca artikel sehari-hari, memahami nuansa sebab-akibat, dugaan, serta percakapan berkecepatan normal. (Modul inti tersedia, bab lanjutan terus diperluas.)',
        status: 'partial',
        orderIndex: 3,
        estimatedHours: 110,
      },
      {
        code: 'N2',
        title: 'JLPT N2 — Menengah Lanjut',
        japaneseTitle: '中上級・JLPT N2',
        subtitle: 'Bahasa Formal, Bisnis & Berita',
        description:
          'Persiapan standar kerja profesional di Jepang: keigo, pola tata bahasa tulisan, esai opini, serta pemahaman berita dan rapat kerja. (Bab pembuka & bank soal inti tersedia.)',
        status: 'partial',
        orderIndex: 4,
        estimatedHours: 150,
      },
      {
        code: 'N1',
        title: 'JLPT N1 — Mahir',
        japaneseTitle: '上級・JLPT N1',
        subtitle: 'Bahasa Akademis & Pemahaman Konteks Mendalam',
        description:
          'Tingkat tertinggi JLPT mencakup ekspresi sastra, bahasa hukum/akademis, artikel analitis panjang, serta nuansa implisit penutur asli. (Bab pembuka & bank soal inti tersedia.)',
        status: 'partial',
        orderIndex: 5,
        estimatedHours: 200,
      },
    ])
    .returning();

  const levelMap = new Map(insertedLevels.map((l) => [l.code, l.id]));

  // 2. Lessons
  const insertedLessons = await db
    .insert(lessons)
    .values([
      {
        levelId: levelMap.get('L0')!,
        slug: 'l0-bab-1-sistem-penulisan',
        chapterNumber: 1,
        title: 'Mengenal Sistem Penulisan & Pelafalan Jepang',
        japaneseTitle: '日本の文字と発音',
        summary:
          'Memahami fungsi Hiragana, Katakana, dan Kanji serta hukum pelafalan vokal, bunyi panjang (chouon), dan konsonan ganda (sokuon).',
        objectives: [
          'Membedakan fungsi Hiragana, Katakana, dan Kanji dalam satu kalimat Jepang.',
          'Melafalkan 5 vokal dasar bahasa Jepang (あ・い・う・え・お) secara tepat.',
          'Memahami cara baca dakuten, handakuten, bunyi kombinasi (youon), dan konsonan ganda (っ).',
        ],
        notes:
          'Hindari bergantung terlalu lama pada romaji. Gunakan romaji hanya sebagai jembatan di 2 minggu pertama sambil membiasakan mata membaca Hiragana dan Katakana.',
        commonMistakes: [
          'Melafalkan う (u) dengan bibir terlalu membulat; dalam bahasa Jepang bibir lebih datar dan rileks.',
          'Mengabaikan jeda kecil pada っ (sokuon), padahal きって (perangko) berbeda arti dengan きて (datanglah).',
          'Memendekkan vokal panjang, misalnya おばさん (bibi) tertukar dengan おばあさん (nenek).',
        ],
        isPublished: true,
        xpReward: 50,
        orderIndex: 1,
      },
      {
        levelId: levelMap.get('L0')!,
        slug: 'l0-bab-2-salam-dan-perkenalan',
        chapterNumber: 2,
        title: 'Salam Sehari-hari, Perkenalan Diri & Angka',
        japaneseTitle: 'あいさつと自己紹介・数字',
        summary:
          'Menguasai salam sesuai waktu, struktur perkenalan diri (jikoshoukai) yang sopan, serta angka 0 sampai 100.',
        objectives: [
          'Menggunakan salam pagi, siang, malam, dan ucapan terima kasih secara situasional.',
          'Memperkenalkan nama, asal negara, dan pekerjaan secara sopan.',
          'Menyebutkan dan membaca angka 0–100 dalam bahasa Jepang.',
        ],
        notes:
          'Saat berkenalan pertama kali, buka dengan はじめまして (Hajimemashite) dan tutup dengan どうぞよろしくおねがいします (Douzo yoroshiku onegaishimasu).',
        commonMistakes: [
          'Menambahkan akhiran さん (-san) pada nama diri sendiri; さん hanya untuk menghormati orang lain.',
          'Menggunakan こんにちは di pagi hari sebelum pukul 10.00; gunakan おはようございます.',
        ],
        isPublished: true,
        xpReward: 50,
        orderIndex: 2,
      },
      {
        levelId: levelMap.get('N5')!,
        slug: 'n5-bab-1-kalimat-nominal-desu',
        chapterNumber: 1,
        title: 'Kalimat Nominal (A は B です) & Partikel は・も・の',
        japaneseTitle: '名詞文と助詞「は・も・の」',
        summary:
          'Membentuk kalimat pernyataan, penyangkalan, dan pertanyaan menggunakan kopula です serta partikel topik は, kesamaan も, dan kepemilikan の.',
        objectives: [
          'Menyusun kalimat positif (〜です), negatif (〜ではありません / じゃありません), dan tanya (〜ですか).',
          'Menggunakan partikel は untuk menandai topik pembicaraan.',
          'Menghubungkan dua kata benda menggunakan partikel の.',
        ],
        notes:
          'Partikel は ditulis dengan huruf Hiragana "ha" (は), tetapi selalu dibaca "wa" ketika berfungsi sebagai penanda topik.',
        commonMistakes: [
          'Membaca partikel は sebagai "ha" alih-alih "wa".',
          'Membalik urutan partikel の: "Buku bahasa Jepang" adalah にほんご の ほん (Nihongo no hon), bukan ほん の にほんご.',
        ],
        isPublished: true,
        xpReward: 60,
        orderIndex: 1,
      },
      {
        levelId: levelMap.get('N5')!,
        slug: 'n5-bab-2-kata-kerja-masu',
        chapterNumber: 2,
        title: 'Kata Kerja Bentuk ます, Negatif & Lampau',
        japaneseTitle: '動詞のます形・否定・過去',
        summary:
          'Mempelajari perubahan kata kerja bentuk sopan (ます・ません・ました・ませんでした) serta partikel objek を dan waktu に.',
        objectives: [
          'Mengubah bentuk sopan kata kerja ke bentuk negatif, lampau, dan lampau negatif.',
          'Menggunakan partikel を untuk menandai objek langsung kata kerja transitif.',
          'Menyatakan jadwal kegiatan harian dengan keterangan waktu dan partikel に.',
        ],
        notes:
          'Partikel を ditulis "wo" tetapi dalam percakapan modern dilafalkan "o". Partikel に dipakai untuk waktu spesifik (jam, hari, tanggal), tetapi tidak dipakai untuk きょう (hari ini), あした (besok), atau まいにち (setiap hari).',
        commonMistakes: [
          'Menambahkan partikel に setelah きょう atau まいにち (Salah: きょうにべんきょうします → Benar: きょうべんきょうします).',
          'Tertukar antara bentuk lampau ました dan bentuk lampau negatif ませんでした.',
        ],
        isPublished: true,
        xpReward: 65,
        orderIndex: 2,
      },
      {
        levelId: levelMap.get('N5')!,
        slug: 'n5-bab-3-partikel-tempat-ni-de-e',
        chapterNumber: 3,
        title: 'Membedakan Partikel Tempat に, で, dan へ',
        japaneseTitle: '場所の助詞「に・で・へ」の使い分け',
        summary:
          'Memahami perbedaan paling krusial bagi pemula: lokasi keberadaan (に), lokasi aktivitas berlangsung (で), dan arah tujuan (へ/に).',
        objectives: [
          'Menggunakan で untuk menyatakan tempat terjadinya suatu tindakan aktif.',
          'Menggunakan に untuk menyatakan keberadaan (います・あります) dan titik tujuan.',
          'Menggunakan へ (dibaca "e") untuk menekankan arah pergerakan.',
        ],
        notes:
          'Trik cepat: tanyakan apakah ada aktivitas dinamis di tempat itu (makan, belajar, bekerja → pakai で), atau sekadar keberadaan/tujuan (ada, tinggal, pergi → pakai に).',
        commonMistakes: [
          'Menggunakan に untuk tempat makan atau belajar (Salah: レストランにたべます → Benar: レストランでたべます).',
          'Menggunakan で bersama あります/います untuk menyatakan lokasi benda (Salah: つくえのうえであります → Benar: つくえのうえにあります).',
        ],
        isPublished: true,
        xpReward: 70,
        orderIndex: 3,
      },
      {
        levelId: levelMap.get('N4')!,
        slug: 'n4-bab-1-bentuk-te',
        chapterNumber: 1,
        title: 'Menguasai Bentuk て (Te-form) & Fungsinya',
        japaneseTitle: 'て形の活用と応用表現',
        summary:
          'Aturan perubahan golongan kata kerja I, II, III ke bentuk て untuk membuat permintaan (〜てください), tindakan berurutan, dan sedang berlangsung (〜ています).',
        objectives: [
          'Mengkonjugasikan kata kerja Golongan 1 (Godan), Golongan 2 (Ichidan), dan Golongan 3 (Tidak Beraturan) ke bentuk て.',
          'Membuat kalimat permintaan sopan (〜てください) dan izin (〜てもいいですか).',
          'Menggabungkan dua atau lebih kegiatan berurutan dalam satu kalimat.',
        ],
        notes:
          'Hafalkan lagu/pola akhiran Golongan 1: う・つ・る → って | む・ぶ・ぬ → んで | く → いて (kecuali 行く → 行って) | ぐ → いで | す → して.',
        commonMistakes: [
          'Mengubah いきます (pergi) menjadi いいて; bentuk benar yang merupakan pengecualian adalah いって.',
          'Lupa bahwa かえります (pulang) dan はいります (masuk) termasuk Golongan 1 (かえって・はいって), bukan Golongan 2.',
        ],
        isPublished: true,
        xpReward: 80,
        orderIndex: 1,
      },
      {
        levelId: levelMap.get('N4')!,
        slug: 'n4-bab-2-potensial-dan-keinginan',
        chapterNumber: 2,
        title: 'Bentuk Potensial (Bisa) & Keinginan (〜たい)',
        japaneseTitle: '可能形と希望表現「〜たい」',
        summary:
          'Menyatakan kemampuan melakukan sesuatu (bentuk potensial & ことができる) serta keinginan diri sendiri (〜たい) maupun orang ketiga (〜たがる).',
        objectives: [
          'Membentuk kata kerja potensial untuk menyatakan kemampuan atau kemungkinan.',
          'Memahami pergeseran partikel を menjadi が pada kalimat potensial dan 〜たい.',
          'Membedakan 〜たい (keinginan pembicara) dengan 〜たがっています (keinginan orang lain).',
        ],
        notes:
          'Pada bentuk potensial, objek yang biasanya memakai partikel を lebih alami menggunakan が, misalnya にほんごがはなせます (Saya bisa berbicara bahasa Jepang).',
        commonMistakes: [
          'Menggunakan 〜たい langsung untuk menyatakan keinginan orang ketiga tanpa keterangan dugaan (Salah: たなかさんはすしがたべたいです → Benar: たなかさんはすしがたべたがっています).',
        ],
        isPublished: true,
        xpReward: 85,
        orderIndex: 2,
      },
      {
        levelId: levelMap.get('N3')!,
        slug: 'n3-bab-1-dugaan-dan-tujuan',
        chapterNumber: 1,
        title: 'Pola Tujuan (〜ように) & Dugaan Berbasis Bukti (〜はずだ)',
        japaneseTitle: '目的「〜ように」と確信「〜はずだ」',
        summary:
          'Membedakan pola tujuan ために dan ように, serta menyatakan keyakinan logis menggunakan 〜はずだ dan 〜はずがない.',
        objectives: [
          'Membedakan penggunaan ために (tindakan terkendali) dan ように (kondisi/kemampuan potensial).',
          'Menggunakan 〜はずだ untuk menyampaikan kesimpulan berdasarkan alasan objektif.',
        ],
        notes:
          'Sebelum ように, gunakan kata kerja non-volisional seperti bentuk potensial (話せるように), bentuk negatif (忘れないように), atau kata kerja keadaan (わかるように).',
        commonMistakes: [
          'Menggunakan ために setelah bentuk potensial (Salah: 日本語が話せるために → Benar: 日本語が話せるように).',
        ],
        isPublished: true,
        xpReward: 100,
        orderIndex: 1,
      },
      {
        levelId: levelMap.get('N2')!,
        slug: 'n2-bab-1-bahasa-formal-berita',
        chapterNumber: 1,
        title: 'Struktur Formal & Berita: 〜に伴って dan 〜に関して',
        japaneseTitle: '書き言葉とニュース表現「〜に伴って・〜に関して」',
        summary:
          'Memahami pola penghubung formal yang sering muncul pada artikel ekonomi, pengumuman perusahaan, dan soal bacaan JLPT N2.',
        objectives: [
          'Menggunakan 〜に伴って untuk menyatakan perubahan kedua yang mengikuti perubahan pertama.',
          'Menggunakan 〜に関して / 〜に関する sebagai bentuk formal dari 〜について.',
        ],
        notes:
          'Kedua pola ini banyak digunakan dalam presentasi bisnis, laporan resmi, dan berita NHK.',
        commonMistakes: [
          'Menggunakan 〜に伴って untuk kejadian kecil sehari-hari yang tidak bersifat tren atau perubahan skala besar.',
        ],
        isPublished: true,
        xpReward: 120,
        orderIndex: 1,
      },
      {
        levelId: levelMap.get('N1')!,
        slug: 'n1-bab-1-ekspresi-akademis',
        chapterNumber: 1,
        title: 'Ekspresi Akademis & Resmi: 〜ざるを得ない dan 〜をもって',
        japaneseTitle: '上級表現「〜ざるを得ない・〜をもって」',
        summary:
          'Menguasai pola keniscayaan terpaksa (〜ざるを得ない) serta penanda batas waktu atau sarana formal (〜をもって).',
        objectives: [
          'Memahami nuansa "mau tidak mau harus..." pada 〜ざるを得ない.',
          'Membaca pengumuman resmi dan tulisan akademis yang memakai 〜をもって.',
        ],
        notes:
          'Perhatikan pengecualian kata kerja する menjadi せざるを得ない (bukan しざるを得ない).',
        commonMistakes: [
          'Salah mengkonjugasikan する menjadi しざるを得ない; bentuk klasik yang benar adalah せざるを得ない.',
        ],
        isPublished: true,
        xpReward: 150,
        orderIndex: 1,
      },
    ])
    .returning();

  const lessonMap = new Map(insertedLessons.map((l) => [l.slug, l.id]));

  // 3. Lesson Sections
  await db.insert(lessonSections).values([
    {
      lessonId: lessonMap.get('l0-bab-1-sistem-penulisan')!,
      sectionType: 'theory',
      title: 'Tiga Aksara dalam Bahasa Jepang',
      content:
        'Bahasa Jepang modern memadukan tiga sistem tulisan sekaligus dalam satu kalimat. Hiragana (ひらがな) berfungsi untuk partikel tata bahasa, akhiran kata kerja, dan kosakata asli Jepang. Katakana (カタカナ) dipakai untuk kata serapan asing, nama negara/orang asing, dan onomatope. Kanji (漢字) mewakili makna inti dari kata benda, kata kerja, dan kata sifat.',
      formula: 'Contoh: わたし(Hiragana) は コーヒー(Katakana) を 飲(Kanji)みます。',
      examples: [
        {
          jp: 'わたしは コーヒーを のみます。',
          furigana: 'わたしは コーヒーを のみます。',
          romaji: 'Watashi wa koohii o nomimasu.',
          id: 'Saya minum kopi.',
        },
        {
          jp: 'にほんごは おもしろいです。',
          furigana: 'にほんごは おもしろいです。',
          romaji: 'Nihongo wa omoshiroi desu.',
          id: 'Bahasa Jepang itu menarik.',
        },
      ],
      orderIndex: 1,
    },
    {
      lessonId: lessonMap.get('l0-bab-1-sistem-penulisan')!,
      sectionType: 'grammar',
      title: 'Aturan Pelafalan: Vokal Panjang (長音) & Konsonan Ganda (促音)',
      content:
        'Setiap huruf kana mewakili satu ketukan (mora). Bunyi panjang (長音/Chouon) menambah satu ketukan penuh, sedangkan huruf っ kecil (促音/Sokuon) menciptakan jeda singkat sebelum konsonan berikutnya. Ketepatan ketukan langsung menentukan makna kata.',
      formula: 'おばさん (4 ketukan = bibi) ≠ おばあさん (5 ketukan = nenek)',
      examples: [
        {
          jp: 'きって (kitte) — perangko',
          romaji: 'kitte',
          id: 'Perangko (ada jeda pada huruf t)',
        },
        {
          jp: 'きて (kite) — datanglah',
          romaji: 'kite',
          id: 'Datanglah (tanpa jeda)',
        },
        {
          jp: 'とうきょう (Toukyou)',
          romaji: 'Toukyou',
          id: 'Tokyo (vokal o panjang di kedua suku kata)',
        },
      ],
      orderIndex: 2,
    },
    {
      lessonId: lessonMap.get('l0-bab-2-salam-dan-perkenalan')!,
      sectionType: 'dialogue',
      title: 'Dialog Perkenalan Pertama Kali',
      content:
        'Berikut percakapan alami saat dua orang baru bertemu di kelas bahasa Jepang. Perhatikan intonasi sopan serta urutan penyampaian nama dan asal.',
      formula: 'はじめまして。[Nama] です。[Asal] から きました。どうぞ よろしく おねがいします。',
      examples: [
        {
          speaker: 'Rina',
          jp: 'はじめまして。リナです。インドネシアから きました。',
          romaji: 'Hajimemashite. Rina desu. Indoneshia kara kimashita.',
          id: 'Perkenalkan. Saya Rina. Saya datang dari Indonesia.',
        },
        {
          speaker: 'Rina',
          jp: 'どうぞ よろしく おねがいします。',
          romaji: 'Douzo yoroshiku onegaishimasu.',
          id: 'Senang berkenalan dengan Anda / Mohon bimbingannya.',
        },
        {
          speaker: 'Tanaka',
          jp: 'はじめまして。たなかです。こちらこそ よろしく おねがいします。',
          romaji: 'Hajimemashite. Tanaka desu. Kochirakoso yoroshiku onegaishimasu.',
          id: 'Perkenalkan. Saya Tanaka. Sama-sama, senang berkenalan dengan Anda.',
        },
      ],
      orderIndex: 1,
    },
    {
      lessonId: lessonMap.get('n5-bab-1-kalimat-nominal-desu')!,
      sectionType: 'grammar',
      title: 'Pola Kalimat Dasar A は B です',
      content:
        'Pola ini digunakan untuk menjelaskan identitas, profesi, kebangsaan, atau status dari topik A. Akhiran です memberikan nuansa sopan dan resmi. Untuk bentuk negatif sopan gunakan ではありません (formal) atau じゃありません (percakapan sehari-hari). Untuk bertanya, cukup tambahkan partikel か di akhir kalimat.',
      formula: 'Positif: [Subjek] は [Kata Benda] です。\nNegatif: [Subjek] は [Kata Benda] ではありません。\nTanya: [Subjek] は [Kata Benda] ですか。',
      examples: [
        {
          jp: 'わたしは がくせいです。',
          furigana: 'わたしは 学生(がくせい)です。',
          romaji: 'Watashi wa gakusei desu.',
          id: 'Saya adalah seorang pelajar/mahasiswa.',
        },
        {
          jp: 'サントスさんは かいしゃいんでは ありません。',
          romaji: 'Santosu-san wa kaishain dewa arimasen.',
          id: 'Saudara Santos bukan karyawan perusahaan.',
        },
        {
          jp: 'あの方は どなたですか。',
          furigana: 'あの方(かた)は どなたですか。',
          romaji: 'Ano kata wa donata desu ka.',
          id: 'Orang di sana itu siapa (sopan)?',
        },
      ],
      orderIndex: 1,
    },
    {
      lessonId: lessonMap.get('n5-bab-2-kata-kerja-masu')!,
      sectionType: 'grammar',
      title: 'Empat Bentuk Sopan Kata Kerja (ます)',
      content:
        'Dalam bahasa Jepang, waktu kalimat dibagi menjadi non-lampau (sekarang/kebiasaan/masa depan) dan lampau. Akhiran kata kerja langsung menandai waktu sekaligus apakah kalimat bersifat positif atau negatif.',
      formula: 'Non-Lampau (+): 〜ます | Non-Lampau (-): 〜ません\nLampau (+): 〜ました | Lampau (-): 〜ませんでした',
      examples: [
        {
          jp: 'まいにち にほんごを べんきょうします。',
          romaji: 'Mainichi nihongo o benkyou shimasu.',
          id: 'Setiap hari saya belajar bahasa Jepang.',
        },
        {
          jp: 'きのう テニスを しませんでした。',
          romaji: 'Kinou tenisu o shimasen deshita.',
          id: 'Kemarin saya tidak bermain tenis.',
        },
        {
          jp: 'あさ ろくじに おきました。',
          romaji: 'Asa rokuji ni okimashita.',
          id: 'Pagi tadi saya bangun pukul 6.',
        },
      ],
      orderIndex: 1,
    },
    {
      lessonId: lessonMap.get('n5-bab-3-partikel-tempat-ni-de-e')!,
      sectionType: 'grammar',
      title: 'Perbandingan Partikel に vs で vs へ',
      content:
        'Ketiga partikel ini sama-sama bisa diterjemahkan sebagai "di" atau "ke" dalam bahasa Indonesia, namun fungsinya sangat tegas dalam bahasa Jepang. Partikel で selalu menyertai tempat dilakukannya aktivitas aktif, sedangkan に menandai titik keberadaan pasif atau tujuan akhir.',
      formula: '[Tempat] で [Aksi aktif]  |  [Tempat] に あります・います  |  [Tujuan] へ 行きます',
      examples: [
        {
          jp: 'としょかんで ほんを よみます。',
          romaji: 'Toshokan de hon o yomimasu.',
          id: 'Membaca buku di perpustakaan (aktivitas → で).',
        },
        {
          jp: 'へやに ねこが います。',
          romaji: 'Heya ni neko ga imasu.',
          id: 'Di kamar ada kucing (keberadaan → に).',
        },
        {
          jp: 'らいねん にほんへ いきます。',
          romaji: 'Rainen Nihon e ikimasu.',
          id: 'Tahun depan pergi ke Jepang (arah tujuan → へ).',
        },
      ],
      orderIndex: 1,
    },
    {
      lessonId: lessonMap.get('n4-bab-1-bentuk-te')!,
      sectionType: 'grammar',
      title: 'Konjugasi & Aplikasi Bentuk て',
      content:
        'Bentuk て adalah salah satu bentuk paling serbaguna di bahasa Jepang. Setelah menguasai aturannya, Anda dapat membuat kalimat permintaan sopan (〜てください), menceritakan aktivitas yang sedang berlangsung (〜ています), meminta izin (〜てもいいですか), hingga menghubungkan urutan aksi.',
      formula: '[V-て] ください (Tolong...) | [V-て] います (Sedang...) | [V-て] も いいですか (Bolehkah...?)',
      examples: [
        {
          jp: 'すみませんが、もういちど いって ください。',
          romaji: 'Sumimasen ga, mou ichido itte kudasai.',
          id: 'Maaf, tolong ucapkan sekali lagi.',
        },
        {
          jp: 'ここで しゃしんを とっても いいですか。',
          romaji: 'Koko de shashin o tottemo ii desu ka.',
          id: 'Bolehkah mengambil foto di sini?',
        },
        {
          jp: 'あさごはんを たべて、かいしゃへ いきます。',
          romaji: 'Asagohan o tabete, kaisha e ikimasu.',
          id: 'Makan sarapan, lalu pergi ke kantor.',
        },
      ],
      orderIndex: 1,
    },
    {
      lessonId: lessonMap.get('n4-bab-2-potensial-dan-keinginan')!,
      sectionType: 'grammar',
      title: 'Menyatakan Kemampuan dan Keinginan',
      content:
        'Untuk menyatakan "bisa melakukan", Golongan 1 mengubah vokal akhiran u menjadi e + る (かく → かける), Golongan 2 mengubah る menjadi られる (たべる → たべられる), dan する menjadi できる. Untuk keinginan pribadi, sambungkan akar bentuk ます dengan たい.',
      formula: 'Potensial: [Objek] が [V-potensial]  |  Keinginan: [V-ます stem] + たいです',
      examples: [
        {
          jp: 'わたしは かんじが よめます。',
          romaji: 'Watashi wa kanji ga yomemasu.',
          id: 'Saya bisa membaca kanji.',
        },
        {
          jp: 'いつか きょうとへ いきたいです。',
          romaji: 'Itsuka Kyouto e ikitai desu.',
          id: 'Suatu hari nanti saya ingin pergi ke Kyoto.',
        },
      ],
      orderIndex: 1,
    },
    {
      lessonId: lessonMap.get('n3-bab-1-dugaan-dan-tujuan')!,
      sectionType: 'grammar',
      title: 'Pola 〜ように dan 〜はずだ',
      content:
        'Pola 〜ように dipakai saat tujuan berupa keadaan atau kemampuan yang tidak sepenuhnya dikendalikan secara langsung dalam satu aksi. Sementara 〜はずだ menyatakan keyakinan kuat berdasarkan informasi atau logika yang jelas.',
      formula: '[V-potensial / V-ない] + ように  |  [Bentuk biasa] + はずだ',
      examples: [
        {
          jp: 'にほんごが じょうずに はなせるように、まいにち れんしゅうしています。',
          romaji: 'Nihongo ga jouzu ni hanaseru you ni, mainichi renshuu shite imasu.',
          id: 'Agar bisa berbicara bahasa Jepang dengan mahir, saya berlatih setiap hari.',
        },
        {
          jp: 'たなかさんは きのう とうきょうに ついた はずです。',
          romaji: 'Tanaka-san wa kinou Toukyou ni tsuita hazu desu.',
          id: 'Tanaka seharusnya sudah tiba di Tokyo kemarin.',
        },
      ],
      orderIndex: 1,
    },
    {
      lessonId: lessonMap.get('n2-bab-1-bahasa-formal-berita')!,
      sectionType: 'grammar',
      title: 'Pola Tulisan Formal 〜に伴って dan 〜に関して',
      content:
        'Dalam bacaan bisnis dan berita JLPT N2, 〜に伴って (seiring dengan) menghubungkan dua perubahan yang berjalan paralel. Sedangkan 〜に関して (mengenai/terkait) memberikan kesan jauh lebih formal dibandingkan 〜について.',
      formula: '[Kata Benda / V-kamus] + に伴って  |  [Kata Benda] + に関して / に関する [KB]',
      examples: [
        {
          jp: 'じょうほうぎじゅつの はってんに ともなって、はたらきかたも かわってきた。',
          romaji: 'Jouhou gijutsu no hatten ni tomonatte, hatarakikata mo kawatte kita.',
          id: 'Seiring perkembangan teknologi informasi, cara bekerja pun ikut berubah.',
        },
        {
          jp: 'あたらしい プロジェクトに かんして、かいぎを おこないます。',
          romaji: 'Atarashii purojekuto ni kanshite, kaigi o okonaimasu.',
          id: 'Kami akan mengadakan rapat mengenai proyek baru.',
        },
      ],
      orderIndex: 1,
    },
    {
      lessonId: lessonMap.get('n1-bab-1-ekspresi-akademis')!,
      sectionType: 'grammar',
      title: 'Nuansa Formal Tingkat N1',
      content:
        '〜ざるを得ない menyatakan bahwa meskipun pembicara tidak menginginkannya, situasi memaksa tindakan tersebut harus diambil. Sementara 〜をもって digunakan dalam pengumuman resmi untuk menandai batas waktu penutupan atau sarana formal.',
      formula: '[V-ない stem] + ざるを得ない (する → せざるを得ない)  |  [Kata Benda] + をもって',
      examples: [
        {
          jp: 'たいふうのため、イベントは ちゅうし せざるをえない。',
          romaji: 'Taifuu no tame, ibento wa chuushi sezaru o enai.',
          id: 'Karena topan, acara mau tidak mau harus dibatalkan.',
        },
        {
          jp: 'ほんじつを もって、うけつけを しゅうりょういたします。',
          romaji: 'Honjitsu o motte, uketsuke o shuuryou itashimasu.',
          id: 'Terhitung hari ini, pendaftaran resmi ditutup.',
        },
      ],
      orderIndex: 1,
    },
  ]);

  // 4. Vocabularies (28 rich items across categories & levels)
  const insertedVocabs = await db
    .insert(vocabularies)
    .values([
      {
        levelCode: 'L0',
        lessonId: lessonMap.get('l0-bab-2-salam-dan-perkenalan')!,
        japanese: 'おはようございます',
        kanji: null,
        hiragana: 'おはようございます',
        katakana: null,
        romaji: 'ohayou gozaimasu',
        meaningId: 'Selamat pagi (sopan)',
        category: 'Perkenalan',
        partOfSpeech: 'Ungkapan',
        exampleJp: 'せんせい、おはようございます。',
        exampleRomaji: 'Sensei, ohayou gozaimasu.',
        exampleId: 'Selamat pagi, Guru.',
        audioText: 'おはようございます',
      },
      {
        levelCode: 'L0',
        lessonId: lessonMap.get('l0-bab-2-salam-dan-perkenalan')!,
        japanese: 'ありがとうございます',
        kanji: null,
        hiragana: 'ありがとうございます',
        katakana: null,
        romaji: 'arigatou gozaimasu',
        meaningId: 'Terima kasih banyak (sopan)',
        category: 'Perkenalan',
        partOfSpeech: 'Ungkapan',
        exampleJp: 'てつだってくれて ありがとうございます。',
        exampleRomaji: 'Tetsudatte kurete arigatou gozaimasu.',
        exampleId: 'Terima kasih banyak sudah membantu.',
        audioText: 'ありがとうございます',
      },
      {
        levelCode: 'L0',
        lessonId: lessonMap.get('l0-bab-2-salam-dan-perkenalan')!,
        japanese: 'すみません',
        kanji: null,
        hiragana: 'すみません',
        katakana: null,
        romaji: 'sumimasen',
        meaningId: 'Permisi / Maaf',
        category: 'Perkenalan',
        partOfSpeech: 'Ungkapan',
        exampleJp: 'すみません、えきは どこですか。',
        exampleRomaji: 'Sumimasen, eki wa doko desu ka.',
        exampleId: 'Permisi, di manakah stasiun?',
        audioText: 'すみません',
      },
      {
        levelCode: 'N5',
        lessonId: lessonMap.get('n5-bab-1-kalimat-nominal-desu')!,
        japanese: '学生',
        kanji: '学生',
        hiragana: 'がくせい',
        katakana: null,
        romaji: 'gakusei',
        meaningId: 'Pelajar / Mahasiswa',
        category: 'Sekolah',
        partOfSpeech: 'Kata Benda',
        exampleJp: 'わたしは だいがくの がくせいです。',
        exampleRomaji: 'Watashi wa daigaku no gakusei desu.',
        exampleId: 'Saya adalah mahasiswa universitas.',
        audioText: 'がくせい',
      },
      {
        levelCode: 'N5',
        lessonId: lessonMap.get('n5-bab-1-kalimat-nominal-desu')!,
        japanese: '先生',
        kanji: '先生',
        hiragana: 'せんせい',
        katakana: null,
        romaji: 'sensei',
        meaningId: 'Guru / Dosen / Dokter',
        category: 'Sekolah',
        partOfSpeech: 'Kata Benda',
        exampleJp: 'やまだせんせいは やさしいです。',
        exampleRomaji: 'Yamada-sensei wa yasashii desu.',
        exampleId: 'Guru Yamada ramah.',
        audioText: 'せんせい',
      },
      {
        levelCode: 'N5',
        lessonId: lessonMap.get('n5-bab-1-kalimat-nominal-desu')!,
        japanese: '会社員',
        kanji: '会社員',
        hiragana: 'かいしゃいん',
        katakana: null,
        romaji: 'kaishain',
        meaningId: 'Karyawan perusahaan',
        category: 'Pekerjaan',
        partOfSpeech: 'Kata Benda',
        exampleJp: 'あには とうきょうの かいしゃいんです。',
        exampleRomaji: 'Ani wa Toukyou no kaishain desu.',
        exampleId: 'Kakak laki-laki saya karyawan perusahaan di Tokyo.',
        audioText: 'かいしゃいん',
      },
      {
        levelCode: 'N5',
        lessonId: lessonMap.get('n5-bab-2-kata-kerja-masu')!,
        japanese: '食べます',
        kanji: '食べます',
        hiragana: 'たべます',
        katakana: null,
        romaji: 'tabemasu',
        meaningId: 'Makan',
        category: 'Makanan',
        partOfSpeech: 'Kata Kerja',
        exampleJp: 'あさごはんに パンを たべます。',
        exampleRomaji: 'Asagohan ni pan o tabemasu.',
        exampleId: 'Saya makan roti untuk sarapan.',
        audioText: 'たべます',
      },
      {
        levelCode: 'N5',
        lessonId: lessonMap.get('n5-bab-2-kata-kerja-masu')!,
        japanese: '飲みます',
        kanji: '飲みます',
        hiragana: 'のみます',
        katakana: null,
        romaji: 'nomimasu',
        meaningId: 'Minum',
        category: 'Makanan',
        partOfSpeech: 'Kata Kerja',
        exampleJp: 'まいあさ おちゃを のみます。',
        exampleRomaji: 'Maiasa ocha o nomimasu.',
        exampleId: 'Setiap pagi saya minum teh hijau.',
        audioText: 'のみます',
      },
      {
        levelCode: 'N5',
        lessonId: lessonMap.get('n5-bab-3-partikel-tempat-ni-de-e')!,
        japanese: '電車',
        kanji: '電車',
        hiragana: 'でんしゃ',
        katakana: null,
        romaji: 'densha',
        meaningId: 'Kereta listrik',
        category: 'Transportasi',
        partOfSpeech: 'Kata Benda',
        exampleJp: 'でんしゃで かいしゃへ いきます。',
        exampleRomaji: 'Densha de kaisha e ikimasu.',
        exampleId: 'Pergi ke kantor naik kereta listrik.',
        audioText: 'でんしゃ',
      },
      {
        levelCode: 'N5',
        lessonId: lessonMap.get('n5-bab-3-partikel-tempat-ni-de-e')!,
        japanese: '駅',
        kanji: '駅',
        hiragana: 'えき',
        katakana: null,
        romaji: 'eki',
        meaningId: 'Stasiun',
        category: 'Tempat',
        partOfSpeech: 'Kata Benda',
        exampleJp: 'えきの まえで ともだちに あいます。',
        exampleRomaji: 'Eki no mae de tomodachi ni aimasu.',
        exampleId: 'Bertemu teman di depan stasiun.',
        audioText: 'えき',
      },
      {
        levelCode: 'N5',
        lessonId: lessonMap.get('n5-bab-3-partikel-tempat-ni-de-e')!,
        japanese: '図書館',
        kanji: '図書館',
        hiragana: 'としょかん',
        katakana: null,
        romaji: 'toshokan',
        meaningId: 'Perpustakaan',
        category: 'Tempat',
        partOfSpeech: 'Kata Benda',
        exampleJp: 'としょかんで しずかに べんきょうします。',
        exampleRomaji: 'Toshokan de shizuka ni benkyou shimasu.',
        exampleId: 'Belajar dengan tenang di perpustakaan.',
        audioText: 'としょかん',
      },
      {
        levelCode: 'N5',
        lessonId: null,
        japanese: '家族',
        kanji: '家族',
        hiragana: 'かぞく',
        katakana: null,
        romaji: 'kazoku',
        meaningId: 'Keluarga',
        category: 'Keluarga',
        partOfSpeech: 'Kata Benda',
        exampleJp: 'かぞくは よにんです。',
        exampleRomaji: 'Kazoku wa yonin desu.',
        exampleId: 'Keluarga saya beranggotakan empat orang.',
        audioText: 'かぞく',
      },
      {
        levelCode: 'N5',
        lessonId: null,
        japanese: '時間',
        kanji: '時間',
        hiragana: 'じかん',
        katakana: null,
        romaji: 'jikan',
        meaningId: 'Waktu / Jam (durasi)',
        category: 'Waktu',
        partOfSpeech: 'Kata Benda',
        exampleJp: 'まいにち いちじかん べんきょうします。',
        exampleRomaji: 'Mainichi ichijikan benkyou shimasu.',
        exampleId: 'Setiap hari saya belajar satu jam.',
        audioText: 'じかん',
      },
      {
        levelCode: 'N5',
        lessonId: null,
        japanese: 'コーヒー',
        kanji: null,
        hiragana: 'こーひー',
        katakana: 'コーヒー',
        romaji: 'koohii',
        meaningId: 'Kopi',
        category: 'Makanan',
        partOfSpeech: 'Kata Benda',
        exampleJp: 'あつい コーヒーを ください。',
        exampleRomaji: 'Atsui koohii o kudasai.',
        exampleId: 'Tolong kopi panas.',
        audioText: 'コーヒー',
      },
      {
        levelCode: 'N5',
        lessonId: null,
        japanese: '病院',
        kanji: '病院',
        hiragana: 'びょういん',
        katakana: null,
        romaji: 'byouin',
        meaningId: 'Rumah sakit',
        category: 'Kesehatan',
        partOfSpeech: 'Kata Benda',
        exampleJp: 'ねつが あるので、びょういんへ いきます。',
        exampleRomaji: 'Netsu ga aru node, byouin e ikimasu.',
        exampleId: 'Karena demam, saya pergi ke rumah sakit.',
        audioText: 'びょういん',
      },
      {
        levelCode: 'N5',
        lessonId: null,
        japanese: '買い物',
        kanji: '買い物',
        hiragana: 'かいもの',
        katakana: null,
        romaji: 'kaimono',
        meaningId: 'Belanja',
        category: 'Belanja',
        partOfSpeech: 'Kata Benda',
        exampleJp: 'しゅうまつに スーパーで かいものを します。',
        exampleRomaji: 'Shuumatsu ni suupaa de kaimono o shimasu.',
        exampleId: 'Di akhir pekan saya berbelanja di supermarket.',
        audioText: 'かいもの',
      },
      {
        levelCode: 'N4',
        lessonId: lessonMap.get('n4-bab-1-bentuk-te')!,
        japanese: '約束',
        kanji: '約束',
        hiragana: 'やくそく',
        katakana: null,
        romaji: 'yakusoku',
        meaningId: 'Janji',
        category: 'Sosial',
        partOfSpeech: 'Kata Benda',
        exampleJp: 'ともだちとの やくそくを まもります。',
        exampleRomaji: 'Tomodachi to no yakusoku o mamorimasu.',
        exampleId: 'Menepati janji dengan teman.',
        audioText: 'やくそく',
      },
      {
        levelCode: 'N4',
        lessonId: lessonMap.get('n4-bab-1-bentuk-te')!,
        japanese: '準備',
        kanji: '準備',
        hiragana: 'じゅんび',
        katakana: null,
        romaji: 'junbi',
        meaningId: 'Persiapan',
        category: 'Aktivitas Sehari-hari',
        partOfSpeech: 'Kata Benda / Suru',
        exampleJp: 'りょこうの じゅんびを しています。',
        exampleRomaji: 'Ryokou no junbi o shite imasu.',
        exampleId: 'Sedang melakukan persiapan perjalanan.',
        audioText: 'じゅんび',
      },
      {
        levelCode: 'N4',
        lessonId: lessonMap.get('n4-bab-2-potensial-dan-keinginan')!,
        japanese: '経験',
        kanji: '経験',
        hiragana: 'けいけん',
        katakana: null,
        romaji: 'keiken',
        meaningId: 'Pengalaman',
        category: 'Pekerjaan',
        partOfSpeech: 'Kata Benda / Suru',
        exampleJp: 'にほんの かいしゃで はたらいた けいけんが あります。',
        exampleRomaji: 'Nihon no kaisha de hataraita keiken ga arimasu.',
        exampleId: 'Saya memiliki pengalaman bekerja di perusahaan Jepang.',
        audioText: 'けいけん',
      },
      {
        levelCode: 'N4',
        lessonId: null,
        japanese: '季節',
        kanji: '季節',
        hiragana: 'きせつ',
        katakana: null,
        romaji: 'kisetsu',
        meaningId: 'Musim',
        category: 'Alam',
        partOfSpeech: 'Kata Benda',
        exampleJp: 'にほんには よっつの きせつが あります。',
        exampleRomaji: 'Nihon ni wa yottsu no kisetsu ga arimasu.',
        exampleId: 'Di Jepang terdapat empat musim.',
        audioText: 'きせつ',
      },
      {
        levelCode: 'N3',
        lessonId: lessonMap.get('n3-bab-1-dugaan-dan-tujuan')!,
        japanese: '目標',
        kanji: '目標',
        hiragana: 'もくひょう',
        katakana: null,
        romaji: 'mokuhyou',
        meaningId: 'Target / Tujuan',
        category: 'Pekerjaan',
        partOfSpeech: 'Kata Benda',
        exampleJp: 'ことしの もくひょうは JLPT N3に ごうかくすることです。',
        exampleRomaji: 'Kotoshi no mokuhyou wa JLPT N3 ni goukaku suru koto desu.',
        exampleId: 'Target tahun ini adalah lulus JLPT N3.',
        audioText: 'もくひょう',
      },
      {
        levelCode: 'N3',
        lessonId: null,
        japanese: '環境',
        kanji: '環境',
        hiragana: 'かんきょう',
        katakana: null,
        romaji: 'kankyou',
        meaningId: 'Lingkungan',
        category: 'Alam',
        partOfSpeech: 'Kata Benda',
        exampleJp: 'しぜん かんきょうを まもることが たいせつです。',
        exampleRomaji: 'Shizen kankyou o mamoru koto ga taisetsu desu.',
        exampleId: 'Menjaga lingkungan alam adalah hal yang penting.',
        audioText: 'かんきょう',
      },
      {
        levelCode: 'N2',
        lessonId: lessonMap.get('n2-bab-1-bahasa-formal-berita')!,
        japanese: '改善',
        kanji: '改善',
        hiragana: 'かいぜん',
        katakana: null,
        romaji: 'kaizen',
        meaningId: 'Perbaikan berkelanjutan',
        category: 'Bisnis',
        partOfSpeech: 'Kata Benda / Suru',
        exampleJp: 'ぎょうむの こうりつを かいぜんする。',
        exampleRomaji: 'Gyoumu no kouritsu o kaizen suru.',
        exampleId: 'Meningkatkan/memperbaiki efisiensi kerja.',
        audioText: 'かいぜん',
      },
      {
        levelCode: 'N1',
        lessonId: lessonMap.get('n1-bab-1-ekspresi-akademis')!,
        japanese: '把握',
        kanji: '把握',
        hiragana: 'はあく',
        katakana: null,
        romaji: 'haaku',
        meaningId: 'Pemahaman menyeluruh / penguasaan situasi',
        category: 'Bisnis',
        partOfSpeech: 'Kata Benda / Suru',
        exampleJp: 'げんじょうを せいかくに はあくする ひつようがある。',
        exampleRomaji: 'Genjou o seikaku ni haaku suru hitsuyou ga aru.',
        exampleId: 'Perlu memahami situasi saat ini secara akurat.',
        audioText: 'はあく',
      },
    ])
    .returning();

  // 5. Kanji (18 essential kanji across N5 - N1)
  const insertedKanji = await db
    .insert(kanji)
    .values([
      {
        character: '日',
        meaningId: 'Matahari, Hari, Jepang',
        onyomi: 'ニチ, ジツ',
        kunyomi: 'ひ, -び, -か',
        strokeCount: 4,
        strokeOrderHint: '1. Garis vertikal kiri → 2. Atas & kanan → 3. Garis tengah horizontal → 4. Tutup bawah.',
        radical: '日 (Matahari)',
        levelCode: 'N5',
        exampleWords: [
          { word: '日本', reading: 'にほん', romaji: 'nihon', meaning: 'Jepang' },
          { word: '毎日', reading: 'まいにち', romaji: 'mainichi', meaning: 'Setiap hari' },
          { word: '日曜日', reading: 'にちようび', romaji: 'nichiyoubi', meaning: 'Hari Minggu' },
        ],
        exampleSentenceJp: '毎日 日本語を 勉強します。',
        exampleSentenceRomaji: 'Mainichi nihongo o benkyou shimasu.',
        exampleSentenceId: 'Setiap hari belajar bahasa Jepang.',
      },
      {
        character: '本',
        meaningId: 'Buku, Asal, Pokok',
        onyomi: 'ホン',
        kunyomi: 'もと',
        strokeCount: 5,
        strokeOrderHint: 'Tulis kanji 木 (pohon) 4 goresan terlebih dahulu, lalu tambahkan 1 garis pendek horizontal di pangkal batang.',
        radical: '木 (Pohon)',
        levelCode: 'N5',
        exampleWords: [
          { word: '本', reading: 'ほん', romaji: 'hon', meaning: 'Buku' },
          { word: '本屋', reading: 'ほんや', romaji: 'honya', meaning: 'Toko buku' },
        ],
        exampleSentenceJp: 'この本は とても おもしろいです。',
        exampleSentenceRomaji: 'Kono hon wa totemo omoshiroi desu.',
        exampleSentenceId: 'Buku ini sangat menarik.',
      },
      {
        character: '人',
        meaningId: 'Orang, Manusia',
        onyomi: 'ジン, ニン',
        kunyomi: 'ひと',
        strokeCount: 2,
        strokeOrderHint: '1. Goresan melengkung dari atas ke kiri bawah → 2. Goresan menopang dari tengah ke kanan bawah.',
        radical: '人 (Orang)',
        levelCode: 'N5',
        exampleWords: [
          { word: '日本人', reading: 'にほんじん', romaji: 'nihonjin', meaning: 'Orang Jepang' },
          { word: '一人', reading: 'ひとり', romaji: 'hitori', meaning: 'Satu orang / sendirian' },
        ],
        exampleSentenceJp: 'あの人は わたしの 友だちです。',
        exampleSentenceRomaji: 'Ano hito wa watashi no tomodachi desu.',
        exampleSentenceId: 'Orang itu adalah teman saya.',
      },
      {
        character: '学',
        meaningId: 'Belajar, Ilmu',
        onyomi: 'ガク',
        kunyomi: 'まな(ぶ)',
        strokeCount: 8,
        strokeOrderHint: '1-3. Tiga titik atas → 4-5. Atap → 6-8. Kanji 子 (anak) di bawah atap.',
        radical: '子 (Anak)',
        levelCode: 'N5',
        exampleWords: [
          { word: '学生', reading: 'がくせい', romaji: 'gakusei', meaning: 'Pelajar / mahasiswa' },
          { word: '大学', reading: 'だいがく', romaji: 'daigaku', meaning: 'Universitas' },
        ],
        exampleSentenceJp: '大学で 経済を 学んでいます。',
        exampleSentenceRomaji: 'Daigaku de keizai o manande imasu.',
        exampleSentenceId: 'Saya belajar ekonomi di universitas.',
      },
      {
        character: '生',
        meaningId: 'Hidup, Lahir, Mentah',
        onyomi: 'セイ, ショウ',
        kunyomi: 'い(きる), う(まれる), なま',
        strokeCount: 5,
        strokeOrderHint: '1. Garis miring kiri atas → 2. Horizontal atas → 3. Vertikal tengah → 4. Horizontal tengah → 5. Horizontal dasar terpanjang.',
        radical: '生 (Hidup)',
        levelCode: 'N5',
        exampleWords: [
          { word: '先生', reading: 'せんせい', romaji: 'sensei', meaning: 'Guru' },
          { word: '生活', reading: 'せいかつ', romaji: 'seikatsu', meaning: 'Kehidupan sehari-hari' },
        ],
        exampleSentenceJp: '日本での 生活に 慣れました。',
        exampleSentenceRomaji: 'Nihon de no seikatsu ni naremashita.',
        exampleSentenceId: 'Saya sudah terbiasa dengan kehidupan di Jepang.',
      },
      {
        character: '食',
        meaningId: 'Makan, Makanan',
        onyomi: 'ショク',
        kunyomi: 'た(べる), く(う)',
        strokeCount: 9,
        strokeOrderHint: '1-2. Atap 人 → 3. Titik atas → 4-6. Kotak tengah → 7. Garis vertikal berkait kiri → 8-9. Dua goresan penutup kanan.',
        radical: '食 (Makan)',
        levelCode: 'N5',
        exampleWords: [
          { word: '食べる', reading: 'たべる', romaji: 'taberu', meaning: 'Makan' },
          { word: '食事', reading: 'しょくじ', romaji: 'shokuji', meaning: 'Santapan / makan bersama' },
        ],
        exampleSentenceJp: 'みんなで 食事を しましょう。',
        exampleSentenceRomaji: 'Minna de shokuji o shimashou.',
        exampleSentenceId: 'Mari makan bersama semuanya.',
      },
      {
        character: '行',
        meaningId: 'Pergi, Baris, Melaksanakan',
        onyomi: 'コウ, ギョウ',
        kunyomi: 'い(く), おこな(う)',
        strokeCount: 6,
        strokeOrderHint: 'Sisi kiri 彳 (3 goresan langkah kaki) lalu sisi kanan 亍 (2 garis horizontal + 1 vertikal berkait).',
        radical: '行 (Berjalan)',
        levelCode: 'N5',
        exampleWords: [
          { word: '行く', reading: 'いく', romaji: 'iku', meaning: 'Pergi' },
          { word: '旅行', reading: 'りょこう', romaji: 'ryokou', meaning: 'Wisata / perjalanan' },
        ],
        exampleSentenceJp: '来月 京都へ 旅行に 行きます。',
        exampleSentenceRomaji: 'Raigetsu Kyouto e ryokou ni ikimasu.',
        exampleSentenceId: 'Bulan depan pergi berwisata ke Kyoto.',
      },
      {
        character: '語',
        meaningId: 'Bahasa, Kata',
        onyomi: 'ゴ',
        kunyomi: 'かた(る)',
        strokeCount: 14,
        strokeOrderHint: 'Kiri: radikal 言 (7 goresan ucapan). Kanan atas: 五 (lima), kanan bawah: 口 (mulut).',
        radical: '言 (Ucapan)',
        levelCode: 'N5',
        exampleWords: [
          { word: '日本語', reading: 'にほんご', romaji: 'nihongo', meaning: 'Bahasa Jepang' },
          { word: '外国語', reading: 'がいこくご', romaji: 'gaikokugo', meaning: 'Bahasa asing' },
        ],
        exampleSentenceJp: '日本語の 発音は きれいです。',
        exampleSentenceRomaji: 'Nihongo no hatsuon wa kirei desu.',
        exampleSentenceId: 'Pelafalan bahasa Jepang itu indah.',
      },
      {
        character: '駅',
        meaningId: 'Stasiun',
        onyomi: 'エキ',
        kunyomi: '-',
        strokeCount: 14,
        strokeOrderHint: 'Kiri: radikal 馬 (kuda, 10 goresan). Kanan: 尺 (4 goresan).',
        radical: '馬 (Kuda)',
        levelCode: 'N4',
        exampleWords: [
          { word: '駅前', reading: 'えきまえ', romaji: 'ekimae', meaning: 'Depan stasiun' },
          { word: '東京駅', reading: 'とうきょうえき', romaji: 'toukyou-eki', meaning: 'Stasiun Tokyo' },
        ],
        exampleSentenceJp: '駅の 近くに カフェが あります。',
        exampleSentenceRomaji: 'Eki no chikaku ni kafe ga arimasu.',
        exampleSentenceId: 'Di dekat stasiun ada kafe.',
      },
      {
        character: '働',
        meaningId: 'Bekerja',
        onyomi: 'ドウ',
        kunyomi: 'はたら(く)',
        strokeCount: 13,
        strokeOrderHint: 'Kiri: 亻(orang) + tengah: 重 (berat) + kanan: 力 (tenaga). Orang yang menggerakkan tenaga = bekerja.',
        radical: '亻 (Orang)',
        levelCode: 'N4',
        exampleWords: [
          { word: '働く', reading: 'はたらく', romaji: 'hataraku', meaning: 'Bekerja' },
          { word: '労働', reading: 'ろうどう', romaji: 'roudou', meaning: 'Tenaga kerja' },
        ],
        exampleSentenceJp: '将来 日本で 働きたいです。',
        exampleSentenceRomaji: 'Shourai Nihon de hatarakitai desu.',
        exampleSentenceId: 'Di masa depan saya ingin bekerja di Jepang.',
      },
      {
        character: '経',
        meaningId: 'Melewati, Pengalaman, Ekonomi',
        onyomi: 'ケイ, キョウ',
        kunyomi: 'へ(る)',
        strokeCount: 11,
        strokeOrderHint: 'Kiri: 糸 (benang, 6 goresan). Kanan: 又 di atas 土 (5 goresan).',
        radical: '糸 (Benang)',
        levelCode: 'N3',
        exampleWords: [
          { word: '経験', reading: 'けいけん', romaji: 'keiken', meaning: 'Pengalaman' },
          { word: '経済', reading: 'けいざい', romaji: 'keizai', meaning: 'Ekonomi' },
        ],
        exampleSentenceJp: 'いい 経験を しました。',
        exampleSentenceRomaji: 'Ii keiken o shimashita.',
        exampleSentenceId: 'Saya mendapatkan pengalaman yang baik.',
      },
      {
        character: '改',
        meaningId: 'Mengubah, Memperbaiki',
        onyomi: 'カイ',
        kunyomi: 'あらた(める)',
        strokeCount: 7,
        strokeOrderHint: 'Kiri: 己 (3 goresan). Kanan: 攵 (4 goresan).',
        radical: '攵 (Memukul/tindakan)',
        levelCode: 'N2',
        exampleWords: [
          { word: '改善', reading: 'かいぜん', romaji: 'kaizen', meaning: 'Perbaikan berkelanjutan' },
          { word: '改札', reading: 'かいさつ', romaji: 'kaisatsu', meaning: 'Gerbang tiket stasiun' },
        ],
        exampleSentenceJp: 'サービスの 質を 改善しました。',
        exampleSentenceRomaji: 'Saabisu no shitsu o kaizen shimashita.',
        exampleSentenceId: 'Kami telah meningkatkan kualitas layanan.',
      },
      {
        character: '把',
        meaningId: 'Menggenggam, Memahami penuh',
        onyomi: 'ハ',
        kunyomi: '-',
        strokeCount: 7,
        strokeOrderHint: 'Kiri: 扌 (tangan, 3 goresan). Kanan: 巴 (4 goresan).',
        radical: '扌 (Tangan)',
        levelCode: 'N1',
        exampleWords: [
          { word: '把握', reading: 'はあく', romaji: 'haaku', meaning: 'Penguasaan situasi / pemahaman penuh' },
        ],
        exampleSentenceJp: '問題点を すべて 把握しています。',
        exampleSentenceRomaji: 'Mondaiten o subete haaku shite imasu.',
        exampleSentenceId: 'Saya sudah memahami seluruh poin permasalahan.',
      },
    ])
    .returning();

  // 6. Flashcards linked to vocabularies
  await db.insert(flashcards).values(
    insertedVocabs.map((v) => ({
      vocabularyId: v.id,
      kanjiId: null,
      deckName: `${v.levelCode} · ${v.category}`,
      levelCode: v.levelCode,
      frontText: v.japanese,
      frontSubtext: `${v.hiragana} (${v.romaji})`,
      backMeaning: v.meaningId,
      backExample: `${v.exampleJp} — ${v.exampleId}`,
    }))
  );

  // 7. Grammar Patterns (Bunpou across N5 - N1)
  await db.insert(grammarPatterns).values([
    {
      levelCode: 'N5',
      lessonId: lessonMap.get('n5-bab-1-kalimat-nominal-desu')!,
      pattern: '〜は〜です',
      romaji: '~wa ~desu',
      formula: '[Kata Benda 1] は [Kata Benda 2] です',
      functionDesc: 'Menyatakan identitas, sifat, atau status suatu topik secara sopan.',
      explanationId:
        'Partikel は (dibaca "wa") menandai topik utama kalimat, sedangkan です menutup kalimat secara sopan layaknya "adalah" dalam bahasa Indonesia.',
      positiveExample: {
        jp: 'わたしは インドネシアじんです。',
        romaji: 'Watashi wa Indoneshiajin desu.',
        id: 'Saya adalah orang Indonesia.',
      },
      negativeExample: {
        jp: 'わたしは がくせいでは ありません。',
        romaji: 'Watashi wa gakusei dewa arimasen.',
        id: 'Saya bukan pelajar.',
      },
      pastExample: {
        jp: 'きのうは にちようびでした。',
        romaji: 'Kinou wa nichiyoubi deshita.',
        id: 'Kemarin adalah hari Minggu.',
      },
      usageNotes: 'Pada percakapan santai dengan teman dekat, です sering diganti だ atau dihilangkan.',
      comparisonNotes: 'Berbeda dengan partikel が yang menekankan subjek baru/spesifik, は menekankan topik yang menjadi konteks pembicaraan.',
    },
    {
      levelCode: 'N5',
      lessonId: lessonMap.get('n5-bab-2-kata-kerja-masu')!,
      pattern: '〜を〜ます',
      romaji: '~o ~masu',
      formula: '[Objek] を [Kata Kerja bentuk ます]',
      functionDesc: 'Menandai objek langsung dari kata kerja transitif.',
      explanationId:
        'Partikel を diletakkan tepat setelah kata benda yang dikenai tindakan langsung oleh kata kerja.',
      positiveExample: {
        jp: 'まいにち にほんごを べんきょうします。',
        romaji: 'Mainichi nihongo o benkyou shimasu.',
        id: 'Setiap hari saya belajar bahasa Jepang.',
      },
      negativeExample: {
        jp: 'よるは コーヒーを のみません。',
        romaji: 'Yoru wa koohii o nomimasen.',
        id: 'Malam hari saya tidak minum kopi.',
      },
      pastExample: {
        jp: 'さっき ラーメンを たべました。',
        romaji: 'Sakki raamen o tabemashita.',
        id: 'Tadi saya sudah makan ramen.',
      },
      usageNotes: 'Selalu ditulis menggunakan huruf を, bukan お, meskipun bunyinya sama dalam bahasa modern.',
      comparisonNotes: 'Jangan gunakan を dengan kata kerja keberadaan (あります・います) atau kata sifat suka/bisa (すき・わかります); gunakan が.',
    },
    {
      levelCode: 'N5',
      lessonId: lessonMap.get('n5-bab-3-partikel-tempat-ni-de-e')!,
      pattern: '〜で (Lokasi Aksi)',
      romaji: '~de',
      formula: '[Tempat] で [Kata Kerja Aktivitas]',
      functionDesc: 'Menunjukkan tempat berlangsungnya suatu aksi atau sarana/alat.',
      explanationId:
        'Gunakan で setiap kali menjelaskan di mana suatu kegiatan dinamis terjadi (belajar, makan, bekerja, membeli).',
      positiveExample: {
        jp: 'カフェで ともだちと はなします。',
        romaji: 'Kafe de tomodachi to hanashimasu.',
        id: 'Berbicara dengan teman di kafe.',
      },
      negativeExample: {
        jp: 'へやで たばこを すいません。',
        romaji: 'Heya de tabako o suimasen.',
        id: 'Tidak merokok di kamar.',
      },
      pastExample: {
        jp: 'スーパーで りんごを かいました。',
        romaji: 'Suupaa de ringo o kaimashita.',
        id: 'Membeli apel di supermarket.',
      },
      usageNotes: 'Partikel で juga digunakan untuk alat transportasi (でんしゃで = naik kereta) dan bahasa (にほんごで = dalam bahasa Jepang).',
      comparisonNotes: 'Bandingkan: へやにいます (berada di kamar → に) vs へやでねます (tidur di kamar → で).',
    },
    {
      levelCode: 'N4',
      lessonId: lessonMap.get('n4-bab-1-bentuk-te')!,
      pattern: '〜てください',
      romaji: '~te kudasai',
      formula: '[Kata Kerja bentuk て] + ください',
      functionDesc: 'Meminta tolong atau memberikan instruksi secara sopan.',
      explanationId:
        'Tambahkan ください setelah kata kerja bentuk て untuk meminta lawan bicara melakukan sesuatu dengan sopan.',
      positiveExample: {
        jp: 'ここに なまえを かいて ください。',
        romaji: 'Koko ni namae o kaite kudasai.',
        id: 'Tolong tuliskan nama Anda di sini.',
      },
      negativeExample: {
        jp: 'ここで しゃしんを とらないで ください。',
        romaji: 'Koko de shashin o toranaide kudasai.',
        id: 'Tolong jangan mengambil foto di sini.',
      },
      pastExample: null,
      usageNotes: 'Kepada atasan atau klien, pola yang lebih halus adalah 〜ていただけますか.',
      comparisonNotes: 'Untuk larangan sopan gunakan bentuk ない + でください (~naide kudasai).',
    },
    {
      levelCode: 'N4',
      lessonId: lessonMap.get('n4-bab-2-potensial-dan-keinginan')!,
      pattern: '〜たいです',
      romaji: '~tai desu',
      formula: '[Akar bentuk ます] + たいです',
      functionDesc: 'Menyatakan keinginan pembicara untuk melakukan suatu tindakan.',
      explanationId:
        'Hilangkan ます dari kata kerja lalu tambahkan たいです. Pola ini berubah seperti kata sifat golongan い.',
      positiveExample: {
        jp: 'にほんへ いきたいです。',
        romaji: 'Nihon e ikitai desu.',
        id: 'Saya ingin pergi ke Jepang.',
      },
      negativeExample: {
        jp: 'きょうは なにも したくないです。',
        romaji: 'Kyou wa nanimo shitakunai desu.',
        id: 'Hari ini saya tidak ingin melakukan apa pun.',
      },
      pastExample: {
        jp: 'こどもの とき、パイロットに なりたかったです。',
        romaji: 'Kodomo no toki, pairotto ni naritakatta desu.',
        id: 'Waktu kecil saya ingin menjadi pilot.',
      },
      usageNotes: 'Hanya digunakan untuk keinginan diri sendiri atau bertanya langsung kepada lawan bicara.',
      comparisonNotes: 'Untuk keinginan memiliki kata benda gunakan 〜がほしいです, bukan 〜たいです.',
    },
    {
      levelCode: 'N3',
      lessonId: lessonMap.get('n3-bab-1-dugaan-dan-tujuan')!,
      pattern: '〜ように (Tujuan)',
      romaji: '~you ni',
      formula: '[V-potensial / V-ない] + ように',
      functionDesc: 'Menyatakan tujuan berupa kondisi atau kemampuan yang ingin dicapai.',
      explanationId:
        'Digunakan untuk menghubungkan usaha di klausa belakang dengan kondisi ideal/kemampuan yang ingin terwujud di klausa depan.',
      positiveExample: {
        jp: 'はやく かんじが よめるように、まいにち かいています。',
        romaji: 'Hayaku kanji ga yomeru you ni, mainichi kaite imasu.',
        id: 'Agar cepat bisa membaca kanji, saya menulis setiap hari.',
      },
      negativeExample: {
        jp: 'わすれないように、メモを とります。',
        romaji: 'Wasurenai you ni, memo o torimasu.',
        id: 'Supaya tidak lupa, saya membuat catatan.',
      },
      pastExample: null,
      usageNotes: 'Selalu didahului kata kerja non-volisional (potensial, negatif, atau keadaan).',
      comparisonNotes: 'Gunakan 〜ために jika subjek mengendalikan penuh tindakan tujuannya (contoh: くるまをかうために ちょきんします).',
    },
    {
      levelCode: 'N2',
      lessonId: lessonMap.get('n2-bab-1-bahasa-formal-berita')!,
      pattern: '〜に伴って (にともなって)',
      romaji: '~ni tomonatte',
      formula: '[Kata Benda / V-kamus] + に伴って / に伴い',
      functionDesc: 'Menyatakan perubahan kedua yang terjadi seiring perubahan pertama.',
      explanationId:
        'Banyak ditemukan di teks berita, laporan ekonomi, dan presentasi resmi untuk menggambarkan korelasi perubahan berskala luas.',
      positiveExample: {
        jp: 'じんこうの ぞうかに ともなって、じゅうたくが ふそくしている。',
        romaji: 'Jinkou no zouka ni tomonatte, juutaku ga fusoku shite iru.',
        id: 'Seiring pertambahan penduduk, perumahan mengalami kekurangan.',
      },
      negativeExample: null,
      pastExample: null,
      usageNotes: 'Jika memodifikasi kata benda langsung, ubah menjadi 〜に伴う [Kata Benda].',
      comparisonNotes: 'Mirip dengan 〜につれて, tetapi 〜に伴って lebih sering dipakai untuk peristiwa resmi/sosial yang disertai tindakan penyesuaian.',
    },
    {
      levelCode: 'N1',
      lessonId: lessonMap.get('n1-bab-1-ekspresi-akademis')!,
      pattern: '〜ざるを得ない',
      romaji: '~zaru o enai',
      formula: '[V-ない stem] + ざるを得ない (する → せざるを得ない)',
      functionDesc: 'Menyatakan keterpaksaan logis ("mau tidak mau harus...").',
      explanationId:
        'Menunjukkan bahwa pembicara tidak punya pilihan lain selain mengambil tindakan tersebut akibat kondisi di luar kendali.',
      positiveExample: {
        jp: 'よさんが たりないため、けいかくを みなおさざるをえない。',
        romaji: 'Yosan ga tarinai tame, keikaku o minaosa-zaru o enai.',
        id: 'Karena anggaran kurang, rencana mau tidak mau harus ditinjau ulang.',
      },
      negativeExample: null,
      pastExample: {
        jp: 'びょうきの ため、しゅっちょうを キャンセル せざるをえなかった。',
        romaji: 'Byouki no tame, shucchou o kyanseru sezaru o enakatta.',
        id: 'Karena sakit, saya terpaksa membatalkan perjalanan dinas.',
      },
      usageNotes: 'Bernuansa tulisan formal atau pernyataan resmi.',
      comparisonNotes: 'Lebih formal dan menekan nuansa "terpaksa oleh keadaan" dibandingkan 〜なければならない.',
    },
  ]);

  // 8. Question Bank & Options (16 structured questions across L0 - N1)
  const questionSeeds = [
    {
      levelCode: 'L0',
      lessonId: lessonMap.get('l0-bab-1-sistem-penulisan')!,
      category: 'kana',
      questionType: 'multiple_choice',
      difficulty: 'dasar',
      prompt: 'Apa bacaan romaji yang tepat untuk kata Hiragana berikut?',
      japanesePrompt: 'ありがとう',
      correctAnswer: 'arigatou',
      explanationId: 'あ(a) り(ri) が(ga) と(to) う(u) dibaca "arigatou" dengan vokal o panjang di akhir.',
      options: [
        { key: 'A', label: 'arigatou', isCorrect: true },
        { key: 'B', label: 'arikato', isCorrect: false },
        { key: 'C', label: 'origatou', isCorrect: false },
        { key: 'D', label: 'arigado', isCorrect: false },
      ],
    },
    {
      levelCode: 'L0',
      lessonId: lessonMap.get('l0-bab-2-salam-dan-perkenalan')!,
      category: 'vocabulary',
      questionType: 'multiple_choice',
      difficulty: 'dasar',
      prompt: 'Ungkapan mana yang paling tepat diucapkan saat menyapa guru pada pukul 08.00 pagi?',
      japanesePrompt: '08:00 — せんせい',
      correctAnswer: 'おはようございます',
      explanationId: 'おはようございます digunakan untuk menyapa pagi hari secara sopan kepada guru atau orang yang lebih tua.',
      options: [
        { key: 'A', label: 'こんばんは', isCorrect: false },
        { key: 'B', label: 'おはようございます', isCorrect: true },
        { key: 'C', label: 'おやすみなさい', isCorrect: false },
        { key: 'D', label: 'さようなら', isCorrect: false },
      ],
    },
    {
      levelCode: 'N5',
      lessonId: lessonMap.get('n5-bab-1-kalimat-nominal-desu')!,
      category: 'particle',
      questionType: 'particle',
      difficulty: 'dasar',
      prompt: 'Pilih partikel yang tepat untuk melengkapi kalimat kepemilikan berikut:',
      japanesePrompt: 'これは わたし（　）ほんです。',
      correctAnswer: 'の',
      explanationId: 'Partikel の menghubungkan dua kata benda untuk menyatakan kepemilikan ("buku milik saya").',
      options: [
        { key: 'A', label: 'は', isCorrect: false },
        { key: 'B', label: 'を', isCorrect: false },
        { key: 'C', label: 'の', isCorrect: true },
        { key: 'D', label: 'で', isCorrect: false },
      ],
    },
    {
      levelCode: 'N5',
      lessonId: lessonMap.get('n5-bab-3-partikel-tempat-ni-de-e')!,
      category: 'particle',
      questionType: 'particle',
      difficulty: 'dasar',
      prompt: 'Pilih partikel yang benar untuk tempat berlangsungnya aktivitas membaca:',
      japanesePrompt: 'としょかん（　）ほんを よみます。',
      correctAnswer: 'で',
      explanationId: 'Karena "membaca buku" (よみます) adalah aktivitas dinamis yang terjadi di perpustakaan, gunakan partikel で.',
      options: [
        { key: 'A', label: 'に', isCorrect: false },
        { key: 'B', label: 'で', isCorrect: true },
        { key: 'C', label: 'へ', isCorrect: false },
        { key: 'D', label: 'を', isCorrect: false },
      ],
    },
    {
      levelCode: 'N5',
      lessonId: lessonMap.get('n5-bab-2-kata-kerja-masu')!,
      category: 'grammar',
      questionType: 'fill_blank',
      difficulty: 'dasar',
      prompt: 'Lengkapi kalimat lampau negatif berikut ("Kemarin tidak makan sushi"):',
      japanesePrompt: 'きのう すしを （　　　）。',
      correctAnswer: 'たべませんでした',
      explanationId: 'Bentuk lampau negatif sopan dari たべます adalah たべませんでした.',
      options: [
        { key: 'A', label: 'たべます', isCorrect: false },
        { key: 'B', label: 'たべました', isCorrect: false },
        { key: 'C', label: 'たべません', isCorrect: false },
        { key: 'D', label: 'たべませんでした', isCorrect: true },
      ],
    },
    {
      levelCode: 'N5',
      lessonId: null,
      category: 'kanji',
      questionType: 'kanji_reading',
      difficulty: 'dasar',
      prompt: 'Bagaimana cara membaca kata berkanji berikut?',
      japanesePrompt: '電車',
      correctAnswer: 'でんしゃ',
      explanationId: '電 (でん) + 車 (しゃ) dibaca でんしゃ (densha), yang berarti kereta listrik.',
      options: [
        { key: 'A', label: 'でんしゃ', isCorrect: true },
        { key: 'B', label: 'てんしゃ', isCorrect: false },
        { key: 'C', label: 'でんわ', isCorrect: false },
        { key: 'D', label: 'くるま', isCorrect: false },
      ],
    },
    {
      levelCode: 'N5',
      lessonId: null,
      category: 'vocabulary',
      questionType: 'translation',
      difficulty: 'dasar',
      prompt: 'Apa terjemahan bahasa Indonesia dari kalimat berikut?',
      japanesePrompt: 'まいあさ おちゃを のみます。',
      correctAnswer: 'Setiap pagi saya minum teh.',
      explanationId: 'まいあさ (setiap pagi) + おちゃ (teh) + のみます (minum).',
      options: [
        { key: 'A', label: 'Setiap malam saya minum kopi.', isCorrect: false },
        { key: 'B', label: 'Setiap pagi saya minum teh.', isCorrect: true },
        { key: 'C', label: 'Pagi tadi saya membeli teh.', isCorrect: false },
        { key: 'D', label: 'Besok pagi saya akan minum teh.', isCorrect: false },
      ],
    },
    {
      levelCode: 'N4',
      lessonId: lessonMap.get('n4-bab-1-bentuk-te')!,
      category: 'grammar',
      questionType: 'multiple_choice',
      difficulty: 'menengah',
      prompt: 'Bentuk て (Te-form) yang benar untuk kata kerja 行きます (pergi) adalah...',
      japanesePrompt: '行きます → ？',
      correctAnswer: '行って',
      explanationId: '行く adalah pengecualian khusus Golongan 1: meskipun berakhiran く, bentuk て-nya adalah 行って (itte), bukan いいて.',
      options: [
        { key: 'A', label: '行いて', isCorrect: false },
        { key: 'B', label: '行って', isCorrect: true },
        { key: 'C', label: '行んで', isCorrect: false },
        { key: 'D', label: '行して', isCorrect: false },
      ],
    },
    {
      levelCode: 'N4',
      lessonId: lessonMap.get('n4-bab-2-potensial-dan-keinginan')!,
      category: 'grammar',
      questionType: 'fill_blank',
      difficulty: 'menengah',
      prompt: 'Pilih bentuk yang benar untuk "Saya bisa berbicara bahasa Jepang":',
      japanesePrompt: 'わたしは にほんごが （　　　）。',
      correctAnswer: 'はなせます',
      explanationId: 'Kata kerja Golongan 1 はなす (berbicara) berubah ke bentuk potensial menjadi はなせる → bentuk sopan はなせます.',
      options: [
        { key: 'A', label: 'はなします', isCorrect: false },
        { key: 'B', label: 'はなせます', isCorrect: true },
        { key: 'C', label: 'はなしたいです', isCorrect: false },
        { key: 'D', label: 'はなしました', isCorrect: false },
      ],
    },
    {
      levelCode: 'N4',
      lessonId: null,
      category: 'kanji',
      questionType: 'kanji_reading',
      difficulty: 'menengah',
      prompt: 'Apa arti dari kata kanji 経験 (けいけん)?',
      japanesePrompt: '日本で 働いた 経験が あります。',
      correctAnswer: 'Pengalaman',
      explanationId: '経験 (けいけん / keiken) berarti pengalaman.',
      options: [
        { key: 'A', label: 'Persiapan', isCorrect: false },
        { key: 'B', label: 'Perjanjian', isCorrect: false },
        { key: 'C', label: 'Pengalaman', isCorrect: true },
        { key: 'D', label: 'Kesempatan', isCorrect: false },
      ],
    },
    {
      levelCode: 'N3',
      lessonId: lessonMap.get('n3-bab-1-dugaan-dan-tujuan')!,
      category: 'grammar',
      questionType: 'fill_blank',
      difficulty: 'menengah',
      prompt: 'Pilih pola tujuan yang tepat setelah bentuk negatif わすれない:',
      japanesePrompt: '大切な 約束を わすれない（　　　）、カレンダーに 書きました。',
      correctAnswer: 'ように',
      explanationId: 'Setelah kata kerja bentuk negatif (わすれない), pola tujuan yang tepat adalah ように ("agar tidak lupa").',
      options: [
        { key: 'A', label: 'ために', isCorrect: false },
        { key: 'B', label: 'ように', isCorrect: true },
        { key: 'C', label: 'はずだ', isCorrect: false },
        { key: 'D', label: 'らしい', isCorrect: false },
      ],
    },
    {
      levelCode: 'N3',
      lessonId: lessonMap.get('n3-bab-1-dugaan-dan-tujuan')!,
      category: 'vocabulary',
      questionType: 'multiple_choice',
      difficulty: 'menengah',
      prompt: 'Apa arti dari kosakata 目標 (もくひょう)?',
      japanesePrompt: '今年の 目標を 決めました。',
      correctAnswer: 'Target / Tujuan',
      explanationId: '目標 (もくひょう / mokuhyou) berarti target atau tujuan yang ingin dicapai.',
      options: [
        { key: 'A', label: 'Target / Tujuan', isCorrect: true },
        { key: 'B', label: 'Lingkungan', isCorrect: false },
        { key: 'C', label: 'Peraturan', isCorrect: false },
        { key: 'D', label: 'Keputusan', isCorrect: false },
      ],
    },
    {
      levelCode: 'N2',
      lessonId: lessonMap.get('n2-bab-1-bahasa-formal-berita')!,
      category: 'grammar',
      questionType: 'fill_blank',
      difficulty: 'lanjut',
      prompt: 'Lengkapi kalimat berita formal berikut:',
      japanesePrompt: 'AI技術の 発展（　　　）、新しい 仕事が 生まれている。',
      correctAnswer: 'に伴って',
      explanationId: '〜に伴って menyatakan perubahan paralel ("Seiring perkembangan teknologi AI, pekerjaan baru bermunculan").',
      options: [
        { key: 'A', label: 'に伴って', isCorrect: true },
        { key: 'B', label: 'にとって', isCorrect: false },
        { key: 'C', label: 'のおかげで', isCorrect: false },
        { key: 'D', label: 'わけにはいかない', isCorrect: false },
      ],
    },
    {
      levelCode: 'N1',
      lessonId: lessonMap.get('n1-bab-1-ekspresi-akademis')!,
      category: 'grammar',
      questionType: 'fill_blank',
      difficulty: 'lanjut',
      prompt: 'Pilih konjugasi resmi yang tepat untuk menyatakan keterpaksaan:',
      japanesePrompt: '安全上の 理由から、計画を 中止（　　　）。',
      correctAnswer: 'せざるを得ない',
      explanationId: 'Bentuk 〜ざるを得ない dari kata kerja する adalah pengecualian klasik: せざるを得ない.',
      options: [
        { key: 'A', label: 'しざるを得ない', isCorrect: false },
        { key: 'B', label: 'せざるを得ない', isCorrect: true },
        { key: 'C', label: 'すざるを得ない', isCorrect: false },
        { key: 'D', label: 'しないを得ない', isCorrect: false },
      ],
    },
  ];

  for (const q of questionSeeds) {
    const [insertedQ] = await db
      .insert(questions)
      .values({
        levelCode: q.levelCode,
        lessonId: q.lessonId,
        category: q.category,
        questionType: q.questionType,
        difficulty: q.difficulty,
        prompt: q.prompt,
        japanesePrompt: q.japanesePrompt,
        correctAnswer: q.correctAnswer,
        explanationId: q.explanationId,
        points: 10,
      })
      .returning();

    await db.insert(questionOptions).values(
      q.options.map((opt, idx) => ({
        questionId: insertedQ.id,
        optionKey: opt.key,
        label: opt.label,
        isCorrect: opt.isCorrect,
        orderIndex: idx,
      }))
    );
  }

  // 9. Listening Materials
  await db.insert(listeningMaterials).values([
    {
      levelCode: 'N5',
      category: 'Percakapan Sederhana',
      title: 'Memesan Minuman di Kafe Tokyo',
      speakerCount: 2,
      transcriptJp:
        '店員：いらっしゃいませ。ご注文はお決まりですか。\n客：はい、ホットコーヒーを一つと、チーズケーキを一つください。\n店員：かしこまりました。店内でお召し上がりですか。\n客：はい、ここで食べます。',
      furiganaText:
        '店員(てんいん)：いらっしゃいませ。ご注文(ちゅうもん)はお決(き)まりですか。\n客(きゃく)：はい、ホットコーヒーを一(ひと)つと、チーズケーキを一(ひと)つください。\n店員(てんいん)：かしこまりました。店内(てんない)でお召(め)し上(あ)がりですか。\n客(きゃく)：はい、ここで食(た)べます。',
      romajiText:
        'Tenin: Irasshaimase. Go-chuumon wa okimari desu ka.\nKyaku: Hai, hotto koohii o hitotsu to, chiizukeeki o hitotsu kudasai.\nTenin: Kashikomarimashita. Tennai de omeshiagari desu ka.\nKyaku: Hai, koko de tabemasu.',
      translationId:
        'Staf: Selamat datang. Apakah pesanan Anda sudah siap?\nPelanggan: Ya, tolong satu kopi panas dan satu cheesecake.\nStaf: Baik, mengerti. Apakah ingin dinikmati di dalam kafe?\nPelanggan: Ya, saya makan di sini.',
      questionsJson: [
        {
          prompt: 'Apa saja yang dipesan oleh pelanggan?',
          options: [
            'Satu kopi panas dan satu cheesecake',
            'Dua kopi dingin',
            'Teh hijau dan roti',
            'Hanya satu kopi panas',
          ],
          correctIndex: 0,
          explanation: 'Pelanggan menyebut ホットコーヒーを一つ (satu kopi panas) dan チーズケーキを一つ (satu cheesecake).',
        },
        {
          prompt: 'Di mana pelanggan akan menyantap pesanannya?',
          options: ['Dibawa pulang (take away)', 'Dimakan di dalam kafe', 'Di taman dekat kafe', 'Tidak disebutkan'],
          correctIndex: 1,
          explanation: 'Pelanggan menjawab はい、ここで食べます (Ya, saya makan di sini).',
        },
      ],
    },
    {
      levelCode: 'N4',
      category: 'Percakapan Sehari-hari',
      title: 'Menanyakan Jalan Menuju Stasiun',
      speakerCount: 2,
      transcriptJp:
        'リナ：すみません、新宿駅へ行きたいんですが、どう行けばいいですか。\n通行人：この道をまっすぐ行って、二つ目の信号を右に曲がってください。そうすると、左側に大きい駅が見えますよ。\nリナ：歩いてどのくらいかかりますか。\n通行人：だいたい五分くらいです。',
      furiganaText:
        'リナ：すみません、新宿駅(しんじゅくえき)へ行(い)きたいんですが、どう行(い)けばいいですか。\n通行人(つうこうにん)：この道(みち)をまっすぐ行(い)って、二(ふた)つ目(め)の信号(しんごう)を右(みぎ)に曲(ま)がってください。そうすると、左側(ひだりがわ)に大(おお)きい駅(えき)が見(み)えますよ。\nリナ：歩(ある)いてどのくらいかかりますか。\n通行人(つうこうにん)：だいたい五分(ごふん)くらいです。',
      romajiText:
        'Rina: Sumimasen, Shinjuku-eki e ikitai n desu ga, dou ikeba ii desu ka.\nTsuukounin: Kono michi o massugu itte, futatsume no shingou o migi ni magatte kudasai. Sou suru to, hidarigawa ni ookii eki ga miemasu yo.\nRina: Aruite dono kurai kakarimasu ka.\nTsuukounin: Daitai gofun kurai desu.',
      translationId:
        'Rina: Permisi, saya ingin pergi ke Stasiun Shinjuku, bagaimana cara ke sana?\nPejalan kaki: Jalan lurus di jalan ini, lalu belok kanan di lampu merah kedua. Setelah itu stasiun besar akan terlihat di sebelah kiri.\nRina: Kalau jalan kaki kira-kira berapa lama?\nPejalan kaki: Sekitar lima menit.',
      questionsJson: [
        {
          prompt: 'Di lampu merah ke berapa Rina harus belok kanan?',
          options: ['Lampu merah pertama', 'Lampu merah kedua', 'Lampu merah ketiga', 'Tidak perlu belok'],
          correctIndex: 1,
          explanation: '二つ目の信号を右に曲がってください berarti belok kanan di lampu merah kedua.',
        },
        {
          prompt: 'Berapa lama waktu tempuh dengan berjalan kaki?',
          options: ['Sekitar 2 menit', 'Sekitar 5 menit', 'Sekitar 15 menit', 'Sekitar 20 menit'],
          correctIndex: 1,
          explanation: 'Pejalan kaki menjawab だいたい五分くらいです (sekitar 5 menit).',
        },
      ],
    },
    {
      levelCode: 'N3',
      category: 'Pengumuman',
      title: 'Pengumuman Perubahan Jadwal Rapat Kantor',
      speakerCount: 1,
      transcriptJp:
        '社員の皆さんにお知らせします。明日午前十時から予定されていた営業会議ですが、会議室の工事のため、午後二時からに変更になりました。場所は三階の第二会議室です。資料は事前にメールで共有しますので、必ず確認しておいてください。',
      furiganaText:
        '社員(しゃいん)の皆(みな)さんにお知(し)らせします。明日(あした)午前(ごぜん)十時(じゅうじ)から予定(よてい)されていた営業会議(えいぎょうかいぎ)ですが、会議室(かいぎしつ)の工事(こうじ)のため、午後(ごご)二時(にじ)からに変更(へんこう)になりました。場所(ばしょ)は三階(さんがい)の第二会議室(だいにかいぎしつ)です。資料(しりょう)は事前(じぜん)にメールで共有(きょうゆう)しますので、必(かなら)ず確認(かくにん)しておいてください。',
      romajiText:
        'Shain no minasan ni oshirase shimasu. Ashita gozen juuji kara yotei sarete ita eigyou kaigi desu ga, kaigishitsu no kouji no tame, gogo niji kara ni henkou ni narimashita. Basho wa sangai no daini kaigishitsu desu. Shiryou wa jizen ni meeru de kyouyuu shimasu node, kanarazu kakunin shite oite kudasai.',
      translationId:
        'Pemberitahuan kepada seluruh karyawan. Rapat penjualan yang dijadwalkan besok pukul 10.00 pagi diubah menjadi pukul 14.00 siang karena renovasi ruang rapat. Lokasinya di Ruang Rapat 2 lantai 3. Materi akan dibagikan sebelumnya melalui email, jadi pastikan untuk memeriksanya.',
      questionsJson: [
        {
          prompt: 'Mengapa jadwal rapat diubah?',
          options: [
            'Karena manajer sedang dinas luar',
            'Karena ada pekerjaan konstruksi/renovasi ruang rapat',
            'Karena materi belum selesai dibuat',
            'Karena hari libur nasional',
          ],
          correctIndex: 1,
          explanation: '会議室の工事のため berarti karena perbaikan/renovasi ruang rapat.',
        },
      ],
    },
  ]);

  // 10. Reading Materials
  await db.insert(readingMaterials).values([
    {
      levelCode: 'N5',
      theme: 'Kehidupan Sehari-hari',
      title: 'Akhir Pekan Budi di Tokyo',
      japaneseTitle: 'ブディさんの しゅうまつ',
      contentJp:
        'わたしは ブディです。まいしゅう げつようびから きんようびまで かいしゃで はたらきます。どようびの あさは 八じに おきます。あさごはんを たべてから、ちかくの こうえんを さんぽします。ごごは ともだちと カフェで コーヒーを のみながら、にほんごを べんきょうします。にちようびは いえで ゆっくり やすみます。',
      furiganaText:
        'わたしは ブディです。毎週(まいしゅう) 月曜日(げつようび)から 金曜日(きんようび)まで 会社(かいしゃ)で 働(はたら)きます。土曜日(どようび)の 朝(あさ)は 八時(はちじ)に 起(お)きます。朝(あさ)ごはんを 食(た)べてから、近(ちか)くの 公園(こうえん)を 散歩(さんぽ)します。午後(ごご)は 友(とも)だちと カフェで コーヒーを 飲(の)みながら、日本語(にほんご)を 勉強(べんきょう)します。日曜日(にちようび)は 家(いえ)で ゆっくり 休(やす)みます。',
      glossaryJson: [
        { word: '週末 (しゅうまつ)', reading: 'shuumatsu', meaning: 'Akhir pekan' },
        { word: '散歩します (さんぽします)', reading: 'sanpo shimasu', meaning: 'Jalan-jalan santai' },
        { word: '〜ながら', reading: '~nagara', meaning: 'Sambil melakukan...' },
        { word: 'ゆっくり', reading: 'yukkuri', meaning: 'Dengan santai / perlahan' },
      ],
      translationId:
        'Saya Budi. Setiap minggu dari Senin hingga Jumat saya bekerja di perusahaan. Pada hari Sabtu pagi saya bangun pukul 8. Setelah sarapan, saya berjalan santai di taman dekat rumah. Siangnya saya belajar bahasa Jepang sambil minum kopi bersama teman di kafe. Hari Minggu saya beristirahat dengan santai di rumah.',
      questionsJson: [
        {
          prompt: 'Apa yang dilakukan Budi pada hari Sabtu siang?',
          options: [
            'Bekerja di kantor',
            'Belajar bahasa Jepang bersama teman di kafe',
            'Istirahat seharian di rumah',
            'Berbelanja di stasiun',
          ],
          correctIndex: 1,
          explanation: 'Tertulis: ごごは ともだちと カフェで コーヒーを のみながら、にほんごを べんきょうします.',
        },
        {
          prompt: 'Kapan Budi beristirahat santai di rumah?',
          options: ['Hari Jumat', 'Hari Sabtu pagi', 'Hari Minggu', 'Setiap hari'],
          correctIndex: 2,
          explanation: 'Tertulis: にちようびは いえで ゆっくり やすみます.',
        },
      ],
    },
    {
      levelCode: 'N4',
      theme: 'Budaya Jepang',
      title: 'Kebiasaan Tepat Waktu di Jepang',
      japaneseTitle: '日本の「時間を守る」文化',
      contentJp:
        '日本で 生活し始めて 一番 驚いたのは、電車が ほとんど 遅れないことです。会社や 学校の 約束も、五分前に 着くように 行動する 人が 多いです。もし どうしても 遅れそうな ときは、必ず 事前に 連絡します。時間を 守ることは、相手への 信頼を 大切にする 気持ちの 表れだと 感じました。',
      furiganaText:
        '日本(にほん)で 生活(せいかつ)し始(はじ)めて 一番(いちばん) 驚(おどろ)いたのは、電車(でんしゃ)が ほとんど 遅(おく)れないことです。会社(かいしゃ)や 学校(がっこう)の 約束(やくそく)も、五分前(ごふんまえ)に 着(つ)くように 行動(こうどう)する 人(ひと)が 多(おお)いです。もし どうしても 遅(おく)れそうな ときは、必(かなら)ず 事前(じぜん)に 連絡(れんらく)します。時間(じかん)を 守(まも)ることは、相手(あいて)への 信頼(しんらい)を 大切(たいせつ)にする 気持(きも)ちの 表(あらわ)れだと 感(かん)じました。',
      glossaryJson: [
        { word: '驚く (おどろく)', reading: 'odoroku', meaning: 'Terkejut / kagum' },
        { word: '遅れる (おくれる)', reading: 'okureru', meaning: 'Terlambat' },
        { word: '事前に (じぜんに)', reading: 'jizen ni', meaning: 'Sebelumnya / lebih awal' },
        { word: '信頼 (しんらい)', reading: 'shinrai', meaning: 'Kepercayaan' },
      ],
      translationId:
        'Hal yang paling mengejutkan ketika saya mulai tinggal di Jepang adalah kereta hampir tidak pernah terlambat. Untuk janji di kantor atau sekolah pun, banyak orang bertindak agar tiba lima menit sebelumnya. Jika benar-benar tampaknya akan terlambat, mereka pasti menghubungi sebelumnya. Saya merasa menepati waktu adalah wujud menghargai kepercayaan lawan bicara.',
      questionsJson: [
        {
          prompt: 'Apa yang dilakukan banyak orang di Jepang terkait janji di sekolah atau kantor?',
          options: [
            'Datang tepat 10 menit sesudah jadwal',
            'Berusaha tiba 5 menit lebih awal',
            'Tidak perlu memberi kabar jika terlambat',
            'Selalu naik taksi agar tidak terlambat',
          ],
          correctIndex: 1,
          explanation: 'Tertulis 五分前に着くように行動する人が多いです (banyak orang berusaha tiba 5 menit sebelumnya).',
        },
      ],
    },
    {
      levelCode: 'N3',
      theme: 'Pekerjaan',
      title: 'Keseimbangan Kerja dan Belajar Mandiri',
      japaneseTitle: '仕事と語学学習の両立',
      contentJp:
        '働きながら 外国語を 学び続けるのは 簡単ではない。平日は 残業で 疲れてしまい、机に向かう 気力が 湧かない日も あるだろう。しかし、毎日 十五分だけでも 音声を 聴いたり、通勤電車で 単語カードを 見直したりする 習慣を つければ、一年後には 大きな 差が 生まれる。大切なのは 完璧を 目指すことではなく、途切れずに 続けることである。',
      furiganaText:
        '働(はたら)きながら 外国語(がいこくご)を 学(まな)び続(つづ)けるのは 簡単(かんたん)ではない。平日(へいじつ)は 残業(ざんぎょう)で 疲(つか)れてしまい、机(つくえ)に向(む)かう 気力(きりょく)が 湧(わ)かない日(ひ)も あるだろう。しかし、毎日(まいにち) 十五分(じゅうごふん)だけでも 音声(おんせい)を 聴(き)いたり、通勤電車(つうきんでんしゃ)で 単語(たんご)カードを 見直(みなお)したりする 習慣(しゅうかん)を つければ、一年後(いちねんご)には 大(おお)きな 差(さ)が 生(う)まれる。大切(たいせつ)なのは 完璧(かんぺき)を 目指(めざ)すことではなく、途切(とぎ)れずに 続(つづ)けることである。',
      glossaryJson: [
        { word: '両立 (りょうりつ)', reading: 'ryouritsu', meaning: 'Menyeimbangkan dua hal sekaligus' },
        { word: '残業 (ざんぎょう)', reading: 'zangyou', meaning: 'Lembur' },
        { word: '習慣 (しゅうかん)', reading: 'shuukan', meaning: 'Kebiasaan' },
        { word: '途切れずに (とぎれずに)', reading: 'togirezu ni', meaning: 'Tanpa terputus' },
      ],
      translationId:
        'Terus belajar bahasa asing sambil bekerja bukanlah hal mudah. Pada hari kerja, mungkin ada hari-hari ketika tubuh lelah karena lembur sehingga tidak ada semangat untuk duduk di meja belajar. Namun, bila membangun kebiasaan sekadar mendengarkan audio 15 menit setiap hari atau meninjau kartu kosakata di kereta komuter, setelah satu tahun akan muncul perbedaan besar. Yang terpenting bukanlah mengejar kesempurnaan, melainkan terus berlanjut tanpa putus.',
      questionsJson: [
        {
          prompt: 'Menurut penulis, apa hal terpenting dalam belajar bahasa sambil bekerja?',
          options: [
            'Belajar 4 jam setiap malam tanpa henti',
            'Berhenti bekerja agar fokus belajar',
            'Terus konsisten tanpa terputus meskipun singkat setiap hari',
            'Menghafal kamus hingga sempurna sebelum berbicara',
          ],
          correctIndex: 2,
          explanation: 'Kalimat penutup menekankan 完璧を目指すことではなく、途切れずに続けることである (bukan kesempurnaan, melainkan konsistensi tanpa putus).',
        },
      ],
    },
  ]);

  // 11. JLPT Practice Exams
  await db.insert(jlptExams).values([
    {
      levelCode: 'N5',
      title: 'Simulasi Latihan JLPT N5 — Paket Inti',
      description:
        'Ujian simulasi berwaktu mencakup kosakata, kanji dasar, partikel, dan tata bahasa N5. Skor simulasi merupakan evaluasi latihan platform, bukan sertifikat resmi JLPT.',
      timeLimitMinutes: 15,
      passingPercent: 60,
      sectionsJson: [
        { key: 'vocabulary', title: 'Kosakata & Kanji', weight: 35 },
        { key: 'grammar', title: 'Tata Bahasa & Partikel', weight: 45 },
        { key: 'reading', title: 'Pemahaman Bacaan', weight: 20 },
      ],
      isPublished: true,
    },
    {
      levelCode: 'N4',
      title: 'Simulasi Latihan JLPT N4 — Paket Inti',
      description:
        'Evaluasi penguasaan konjugasi bentuk て, potensial, kosakata harian, dan kanji N4 dengan pembahasan lengkap per butir soal.',
      timeLimitMinutes: 20,
      passingPercent: 60,
      sectionsJson: [
        { key: 'vocabulary', title: 'Kosakata & Kanji', weight: 40 },
        { key: 'grammar', title: 'Tata Bahasa', weight: 60 },
      ],
      isPublished: true,
    },
    {
      levelCode: 'N3',
      title: 'Simulasi Latihan JLPT N3 — Evaluasi Menengah',
      description:
        'Uji pemahaman nuansa pola kalimat menengah dan kosakata abstrak tingkat N3.',
      timeLimitMinutes: 20,
      passingPercent: 65,
      sectionsJson: [
        { key: 'vocabulary', title: 'Kosakata', weight: 40 },
        { key: 'grammar', title: 'Tata Bahasa Menengah', weight: 60 },
      ],
      isPublished: true,
    },
    {
      levelCode: 'N2',
      title: 'Simulasi Latihan JLPT N2 — Evaluasi Formal',
      description: 'Latihan terfokus pada pola bahasa formal, berita, dan kosakata kerja N2.',
      timeLimitMinutes: 25,
      passingPercent: 65,
      sectionsJson: [{ key: 'grammar', title: 'Tata Bahasa Formal N2', weight: 100 }],
      isPublished: true,
    },
    {
      levelCode: 'N1',
      title: 'Simulasi Latihan JLPT N1 — Evaluasi Mahir',
      description: 'Latihan ekspresi akademis dan pemahaman nuansa tingkat lanjut N1.',
      timeLimitMinutes: 25,
      passingPercent: 70,
      sectionsJson: [{ key: 'grammar', title: 'Tata Bahasa Mahir N1', weight: 100 }],
      isPublished: true,
    },
  ]);

  // 12. Achievements
  await db.insert(achievements).values([
    {
      code: 'first_lesson',
      title: 'Langkah Pertama',
      description: 'Menyelesaikan bab pembelajaran pertama Anda di NIHONGO MASTER.',
      xpBonus: 50,
      conditionType: 'lessons_completed',
      conditionTarget: 1,
    },
    {
      code: 'dedicated_scholar',
      title: 'Pelajar Tekun',
      description: 'Menyelesaikan minimal 3 bab kurikulum terstruktur.',
      xpBonus: 120,
      conditionType: 'lessons_completed',
      conditionTarget: 3,
    },
    {
      code: 'vocab_builder',
      title: 'Kolektor Kosakata',
      description: 'Menguasai minimal 5 kosakata melalui sistem flashcard SM-2.',
      xpBonus: 80,
      conditionType: 'vocab_mastered',
      conditionTarget: 5,
    },
    {
      code: 'kanji_apprentice',
      title: 'Pengenal Kanji',
      description: 'Mempelajari minimal 3 karakter Kanji di modul Kanji.',
      xpBonus: 80,
      conditionType: 'kanji_mastered',
      conditionTarget: 3,
    },
    {
      code: 'quiz_achiever',
      title: 'Penakluk Evaluasi',
      description: 'Meraih skor minimal 80% pada latihan atau simulasi ujian.',
      xpBonus: 100,
      conditionType: 'quiz_high_score',
      conditionTarget: 80,
    },
    {
      code: 'streak_3',
      title: 'Konsistensi 3 Hari',
      description: 'Belajar aktif selama 3 hari berturut-turut.',
      xpBonus: 100,
      conditionType: 'streak_days',
      conditionTarget: 3,
    },
  ]);

  console.log(
    `[NIHONGO MASTER] Seed complete: ${insertedLevels.length} levels, ${insertedLessons.length} lessons, ${insertedVocabs.length} vocabularies, ${insertedKanji.length} kanji.`
  );
}

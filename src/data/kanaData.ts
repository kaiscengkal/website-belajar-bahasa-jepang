export interface KanaChar {
  char: string;
  romaji: string;
  row: string;
  group: 'basic' | 'dakuten' | 'handakuten' | 'yoon';
  strokeHint: string;
  exampleWord: string;
  exampleRomaji: string;
  exampleMeaning: string;
}

export const HIRAGANA_BASIC: KanaChar[] = [
  { char: 'あ', romaji: 'a', row: 'a', group: 'basic', strokeHint: '3 goresan: horizontal atas → vertikal lengkung → lengkung memutar.', exampleWord: 'あさ', exampleRomaji: 'asa', exampleMeaning: 'pagi' },
  { char: 'い', romaji: 'i', row: 'a', group: 'basic', strokeHint: '2 goresan: lengkung kiri berkait → lengkung kanan lebih pendek.', exampleWord: 'いぬ', exampleRomaji: 'inu', exampleMeaning: 'anjing' },
  { char: 'う', romaji: 'u', row: 'a', group: 'basic', strokeHint: '2 goresan: titik atas miring → lengkungan besar ke bawah.', exampleWord: 'うみ', exampleRomaji: 'umi', exampleMeaning: 'laut' },
  { char: 'え', romaji: 'e', row: 'a', group: 'basic', strokeHint: '2 goresan: titik atas → garis zig-zag seperti huruf Z melengkung.', exampleWord: 'えき', exampleRomaji: 'eki', exampleMeaning: 'stasiun' },
  { char: 'お', romaji: 'o', row: 'a', group: 'basic', strokeHint: '3 goresan: horizontal → vertikal memutar ke kanan → titik kanan atas.', exampleWord: 'おちゃ', exampleRomaji: 'ocha', exampleMeaning: 'teh hijau' },

  { char: 'か', romaji: 'ka', row: 'k', group: 'basic', strokeHint: '3 goresan: lengkung berkait → miring memotong → titik kanan.', exampleWord: 'かさ', exampleRomaji: 'kasa', exampleMeaning: 'payung' },
  { char: 'き', romaji: 'ki', row: 'k', group: 'basic', strokeHint: '4 goresan: dua garis sejajar → garis miring memotong → lengkung bawah.', exampleWord: 'きもの', exampleRomaji: 'kimono', exampleMeaning: 'kimono' },
  { char: 'く', romaji: 'ku', row: 'k', group: 'basic', strokeHint: '1 goresan tunggal berbentuk sudut "<".', exampleWord: 'くつ', exampleRomaji: 'kutsu', exampleMeaning: 'sepatu' },
  { char: 'け', romaji: 'ke', row: 'k', group: 'basic', strokeHint: '3 goresan: vertikal kiri → horizontal kanan → vertikal melengkung ke kiri.', exampleWord: 'けさ', exampleRomaji: 'kesa', exampleMeaning: 'tadi pagi' },
  { char: 'こ', romaji: 'ko', row: 'k', group: 'basic', strokeHint: '2 goresan horizontal melengkung atas dan bawah.', exampleWord: 'こども', exampleRomaji: 'kodomo', exampleMeaning: 'anak-anak' },

  { char: 'さ', romaji: 'sa', row: 's', group: 'basic', strokeHint: '3 goresan: horizontal → miring memotong → lengkung bawah.', exampleWord: 'さくら', exampleRomaji: 'sakura', exampleMeaning: 'bunga sakura' },
  { char: 'し', romaji: 'shi', row: 's', group: 'basic', strokeHint: '1 goresan vertikal turun lalu melengkung ke kanan atas seperti kail.', exampleWord: 'しお', exampleRomaji: 'shio', exampleMeaning: 'garam' },
  { char: 'す', romaji: 'su', row: 's', group: 'basic', strokeHint: '2 goresan: horizontal atas → vertikal membentuk simpul lalu turun.', exampleWord: 'すし', exampleRomaji: 'sushi', exampleMeaning: 'sushi' },
  { char: 'せ', romaji: 'se', row: 's', group: 'basic', strokeHint: '3 goresan: horizontal → vertikal kanan berkait → vertikal kiri melengkung.', exampleWord: 'せんせい', exampleRomaji: 'sensei', exampleMeaning: 'guru' },
  { char: 'そ', romaji: 'so', row: 's', group: 'basic', strokeHint: '1 goresan zig-zag atas lalu lengkung C di bawah.', exampleWord: 'そら', exampleRomaji: 'sora', exampleMeaning: 'langit' },

  { char: 'た', romaji: 'ta', row: 't', group: 'basic', strokeHint: '4 goresan: tanda silang kiri + dua garis lengkung kanan (seperti こ).', exampleWord: 'たべる', exampleRomaji: 'taberu', exampleMeaning: 'makan' },
  { char: 'ち', romaji: 'chi', row: 't', group: 'basic', strokeHint: '2 goresan: horizontal → turun lalu melengkung lebar ke kanan seperti angka 5.', exampleWord: 'ちず', exampleRomaji: 'chizu', exampleMeaning: 'peta' },
  { char: 'つ', romaji: 'tsu', row: 't', group: 'basic', strokeHint: '1 goresan melengkung luas ke kanan lalu ke bawah kiri.', exampleWord: 'つき', exampleRomaji: 'tsuki', exampleMeaning: 'bulan' },
  { char: 'て', romaji: 'te', row: 't', group: 'basic', strokeHint: '1 goresan horizontal ke kanan lalu melengkung kembali ke bawah kanan.', exampleWord: 'てがみ', exampleRomaji: 'tegami', exampleMeaning: 'surat' },
  { char: 'と', romaji: 'to', row: 't', group: 'basic', strokeHint: '2 goresan: garis pendek miring atas → lengkung C bawah.', exampleWord: 'とけい', exampleRomaji: 'tokei', exampleMeaning: 'jam' },

  { char: 'な', romaji: 'na', row: 'n', group: 'basic', strokeHint: '4 goresan: silang kiri → titik kanan atas → simpul di bawah.', exampleWord: 'なつ', exampleRomaji: 'natsu', exampleMeaning: 'musim panas' },
  { char: 'に', romaji: 'ni', row: 'n', group: 'basic', strokeHint: '3 goresan: vertikal kiri + dua garis kanan (seperti こ).', exampleWord: 'にほん', exampleRomaji: 'nihon', exampleMeaning: 'Jepang' },
  { char: 'ぬ', romaji: 'nu', row: 'n', group: 'basic', strokeHint: '2 goresan: miring kiri → lengkung melingkar besar dengan simpul akhir.', exampleWord: 'ぬの', exampleRomaji: 'nuno', exampleMeaning: 'kain' },
  { char: 'ね', romaji: 'ne', row: 'n', group: 'basic', strokeHint: '2 goresan: vertikal kiri → zig-zag lalu lengkung berakhir simpul.', exampleWord: 'ねこ', exampleRomaji: 'neko', exampleMeaning: 'kucing' },
  { char: 'の', romaji: 'no', row: 'n', group: 'basic', strokeHint: '1 goresan tunggal melingkar searah jarum jam.', exampleWord: 'のむ', exampleRomaji: 'nomu', exampleMeaning: 'minum' },

  { char: 'は', romaji: 'ha', row: 'h', group: 'basic', strokeHint: '3 goresan: vertikal kiri → horizontal kanan → vertikal berakhir simpul.', exampleWord: 'はな', exampleRomaji: 'hana', exampleMeaning: 'bunga' },
  { char: 'ひ', romaji: 'hi', row: 'h', group: 'basic', strokeHint: '1 goresan melengkung U lebar lalu turun pendek di kanan.', exampleWord: 'ひと', exampleRomaji: 'hito', exampleMeaning: 'orang' },
  { char: 'ふ', romaji: 'fu', row: 'h', group: 'basic', strokeHint: '4 goresan: titik atas → lengkung tengah → dua titik kiri kanan.', exampleWord: 'ふゆ', exampleRomaji: 'fuyu', exampleMeaning: 'musim dingin' },
  { char: 'へ', romaji: 'he', row: 'h', group: 'basic', strokeHint: '1 goresan naik pendek lalu turun panjang seperti gunung.', exampleWord: 'へや', exampleRomaji: 'heya', exampleMeaning: 'kamar' },
  { char: 'ほ', romaji: 'ho', row: 'h', group: 'basic', strokeHint: '4 goresan seperti は tetapi memiliki dua garis horizontal di kanan.', exampleWord: 'ほん', exampleRomaji: 'hon', exampleMeaning: 'buku' },

  { char: 'ま', romaji: 'ma', row: 'm', group: 'basic', strokeHint: '3 goresan: dua garis horizontal → garis vertikal memotong berakhir simpul.', exampleWord: 'まど', exampleRomaji: 'mado', exampleMeaning: 'jendela' },
  { char: 'み', romaji: 'mi', row: 'm', group: 'basic', strokeHint: '2 goresan: garis menyerupai angka 2 melengkung → garis potong vertikal kanan.', exampleWord: 'みず', exampleRomaji: 'mizu', exampleMeaning: 'air' },
  { char: 'む', romaji: 'mu', row: 'm', group: 'basic', strokeHint: '3 goresan: horizontal → vertikal simpul naik ke kanan → titik kanan atas.', exampleWord: 'むし', exampleRomaji: 'mushi', exampleMeaning: 'serangga' },
  { char: 'め', romaji: 'me', row: 'm', group: 'basic', strokeHint: '2 goresan seperti ぬ tanpa simpul di akhir.', exampleWord: 'めがね', exampleRomaji: 'megane', exampleMeaning: 'kacamata' },
  { char: 'も', romaji: 'mo', row: 'm', group: 'basic', strokeHint: '3 goresan: lengkung kail vertikal → dua garis horizontal memotong.', exampleWord: 'もり', exampleRomaji: 'mori', exampleMeaning: 'hutan' },

  { char: 'や', romaji: 'ya', row: 'y', group: 'basic', strokeHint: '3 goresan: lengkung atas → titik kanan → garis miring kiri.', exampleWord: 'やま', exampleRomaji: 'yama', exampleMeaning: 'gunung' },
  { char: 'ゆ', romaji: 'yu', row: 'y', group: 'basic', strokeHint: '2 goresan: vertikal memutar lingkaran → garis miring memotong tengah.', exampleWord: 'ゆき', exampleRomaji: 'yuki', exampleMeaning: 'salju' },
  { char: 'よ', romaji: 'yo', row: 'y', group: 'basic', strokeHint: '2 goresan: horizontal pendek kanan → vertikal turun berakhir simpul.', exampleWord: 'よる', exampleRomaji: 'yoru', exampleMeaning: 'malam' },

  { char: 'ら', romaji: 'ra', row: 'r', group: 'basic', strokeHint: '2 goresan: titik atas → vertikal turun lalu melengkung ke kanan bawah.', exampleWord: 'らいねん', exampleRomaji: 'rainen', exampleMeaning: 'tahun depan' },
  { char: 'り', romaji: 'ri', row: 'r', group: 'basic', strokeHint: '2 goresan vertikal sejajar, garis kanan lebih panjang melengkung.', exampleWord: 'りんご', exampleRomaji: 'ringo', exampleMeaning: 'apel' },
  { char: 'る', romaji: 'ru', row: 'r', group: 'basic', strokeHint: '1 goresan seperti angka 3 dengan simpul kecil di ujung bawah.', exampleWord: 'るす', exampleRomaji: 'rusu', exampleMeaning: 'tidak di rumah' },
  { char: 'れ', romaji: 're', row: 'r', group: 'basic', strokeHint: '2 goresan: vertikal kiri → zig-zag lalu mengayun lepas ke kanan.', exampleWord: 'れきし', exampleRomaji: 'rekishi', exampleMeaning: 'sejarah' },
  { char: 'ろ', romaji: 'ro', row: 'r', group: 'basic', strokeHint: '1 goresan seperti る tanpa simpul di akhir.', exampleWord: 'ろく', exampleRomaji: 'roku', exampleMeaning: 'enam' },

  { char: 'わ', romaji: 'wa', row: 'w', group: 'basic', strokeHint: '2 goresan: vertikal kiri → zig-zag lalu melengkung lebar seperti ね tanpa simpul.', exampleWord: 'わたし', exampleRomaji: 'watashi', exampleMeaning: 'saya' },
  { char: 'を', romaji: 'o (wo)', row: 'w', group: 'basic', strokeHint: '3 goresan: dipakai khusus sebagai partikel penanda objek.', exampleWord: 'ほんをよむ', exampleRomaji: 'hon o yomu', exampleMeaning: 'membaca buku' },
  { char: 'ん', romaji: 'n', row: 'w', group: 'basic', strokeHint: '1 goresan miring kiri lalu naik melengkung seperti huruf h.', exampleWord: 'にほん', exampleRomaji: 'nihon', exampleMeaning: 'Jepang' },
];

export const HIRAGANA_DAKUTEN: KanaChar[] = [
  { char: 'が', romaji: 'ga', row: 'g', group: 'dakuten', strokeHint: 'か + tanda dakuten (゛)', exampleWord: 'がくせい', exampleRomaji: 'gakusei', exampleMeaning: 'pelajar' },
  { char: 'ぎ', romaji: 'gi', row: 'g', group: 'dakuten', strokeHint: 'き + ゛', exampleWord: 'ぎんこう', exampleRomaji: 'ginkou', exampleMeaning: 'bank' },
  { char: 'ぐ', romaji: 'gu', row: 'g', group: 'dakuten', strokeHint: 'く + ゛', exampleWord: 'ぐあい', exampleRomaji: 'guai', exampleMeaning: 'kondisi' },
  { char: 'げ', romaji: 'ge', row: 'g', group: 'dakuten', strokeHint: 'け + ゛', exampleWord: 'げんき', exampleRomaji: 'genki', exampleMeaning: 'sehat / semangat' },
  { char: 'ご', romaji: 'go', row: 'g', group: 'dakuten', strokeHint: 'こ + ゛', exampleWord: 'ごはん', exampleRomaji: 'gohan', exampleMeaning: 'nasi / makan' },

  { char: 'ざ', romaji: 'za', row: 'z', group: 'dakuten', strokeHint: 'さ + ゛', exampleWord: 'ざっし', exampleRomaji: 'zasshi', exampleMeaning: 'majalah' },
  { char: 'じ', romaji: 'ji', row: 'z', group: 'dakuten', strokeHint: 'し + ゛', exampleWord: 'じかん', exampleRomaji: 'jikan', exampleMeaning: 'waktu' },
  { char: 'ず', romaji: 'zu', row: 'z', group: 'dakuten', strokeHint: 'す + ゛', exampleWord: 'ちず', exampleRomaji: 'chizu', exampleMeaning: 'peta' },
  { char: 'ぜ', romaji: 'ze', row: 'z', group: 'dakuten', strokeHint: 'せ + ゛', exampleWord: 'かぜ', exampleRomaji: 'kaze', exampleMeaning: 'angin / flu' },
  { char: 'ぞ', romaji: 'zo', row: 'z', group: 'dakuten', strokeHint: 'そ + ゛', exampleWord: 'かぞく', exampleRomaji: 'kazoku', exampleMeaning: 'keluarga' },

  { char: 'だ', romaji: 'da', row: 'd', group: 'dakuten', strokeHint: 'た + ゛', exampleWord: 'だいがく', exampleRomaji: 'daigaku', exampleMeaning: 'universitas' },
  { char: 'ぢ', romaji: 'ji (di)', row: 'd', group: 'dakuten', strokeHint: 'ち + ゛ (jarang dipakai)', exampleWord: 'はなぢ', exampleRomaji: 'hanaji', exampleMeaning: 'mimisan' },
  { char: 'づ', romaji: 'zu (du)', row: 'd', group: 'dakuten', strokeHint: 'つ + ゛', exampleWord: 'つづく', exampleRomaji: 'tsuzuku', exampleMeaning: 'berlanjut' },
  { char: 'で', romaji: 'de', row: 'd', group: 'dakuten', strokeHint: 'て + ゛', exampleWord: 'でんしゃ', exampleRomaji: 'densha', exampleMeaning: 'kereta listrik' },
  { char: 'ど', romaji: 'do', row: 'd', group: 'dakuten', strokeHint: 'と + ゛', exampleWord: 'どこ', exampleRomaji: 'doko', exampleMeaning: 'di mana' },

  { char: 'ば', romaji: 'ba', row: 'b', group: 'dakuten', strokeHint: 'は + ゛', exampleWord: 'ばんごう', exampleRomaji: 'bangou', exampleMeaning: 'nomor' },
  { char: 'び', romaji: 'bi', row: 'b', group: 'dakuten', strokeHint: 'ひ + ゛', exampleWord: 'びょういん', exampleRomaji: 'byouin', exampleMeaning: 'rumah sakit' },
  { char: 'ぶ', romaji: 'bu', row: 'b', group: 'dakuten', strokeHint: 'ふ + ゛', exampleWord: 'ぶんぽう', exampleRomaji: 'bunpou', exampleMeaning: 'tata bahasa' },
  { char: 'べ', romaji: 'be', row: 'b', group: 'dakuten', strokeHint: 'へ + ゛', exampleWord: 'べんきょう', exampleRomaji: 'benkyou', exampleMeaning: 'belajar' },
  { char: 'ぼ', romaji: 'bo', row: 'b', group: 'dakuten', strokeHint: 'ほ + ゛', exampleWord: 'ぼうし', exampleRomaji: 'boushi', exampleMeaning: 'topi' },

  { char: 'ぱ', romaji: 'pa', row: 'p', group: 'handakuten', strokeHint: 'は + lingkaran kecil (゜)', exampleWord: 'いっぱい', exampleRomaji: 'ippai', exampleMeaning: 'penuh' },
  { char: 'ぴ', romaji: 'pi', row: 'p', group: 'handakuten', strokeHint: 'ひ + ゜', exampleWord: 'えんぴつ', exampleRomaji: 'enpitsu', exampleMeaning: 'pensil' },
  { char: 'ぷ', romaji: 'pu', row: 'p', group: 'handakuten', strokeHint: 'ふ + ゜', exampleWord: 'てんぷら', exampleRomaji: 'tenpura', exampleMeaning: 'tempura' },
  { char: 'ぺ', romaji: 'pe', row: 'p', group: 'handakuten', strokeHint: 'へ + ゜', exampleWord: 'ぺらぺら', exampleRomaji: 'perapera', exampleMeaning: 'fasih' },
  { char: 'ぽ', romaji: 'po', row: 'p', group: 'handakuten', strokeHint: 'ほ + ゜', exampleWord: 'さんぽ', exampleRomaji: 'sanpo', exampleMeaning: 'jalan santai' },
];

export const HIRAGANA_YOON: KanaChar[] = [
  { char: 'きゃ', romaji: 'kya', row: 'ky', group: 'yoon', strokeHint: 'き + ゃ kecil (dibaca 1 ketukan)', exampleWord: 'きゃく', exampleRomaji: 'kyaku', exampleMeaning: 'tamu / pelanggan' },
  { char: 'きゅ', romaji: 'kyu', row: 'ky', group: 'yoon', strokeHint: 'き + ゅ kecil', exampleWord: 'きゅう', exampleRomaji: 'kyuu', exampleMeaning: 'sembilan' },
  { char: 'きょ', romaji: 'kyo', row: 'ky', group: 'yoon', strokeHint: 'き + ょ kecil', exampleWord: 'きょう', exampleRomaji: 'kyou', exampleMeaning: 'hari ini' },
  { char: 'しゃ', romaji: 'sha', row: 'sh', group: 'yoon', strokeHint: 'し + ゃ kecil', exampleWord: 'しゃしん', exampleRomaji: 'shashin', exampleMeaning: 'foto' },
  { char: 'しゅ', romaji: 'shu', row: 'sh', group: 'yoon', strokeHint: 'し + ゅ kecil', exampleWord: 'しゅみ', exampleRomaji: 'shumi', exampleMeaning: 'hobi' },
  { char: 'しょ', romaji: 'sho', row: 'sh', group: 'yoon', strokeHint: 'し + ょ kecil', exampleWord: 'としょかん', exampleRomaji: 'toshokan', exampleMeaning: 'perpustakaan' },
  { char: 'ちゃ', romaji: 'cha', row: 'ch', group: 'yoon', strokeHint: 'ち + ゃ kecil', exampleWord: 'おちゃ', exampleRomaji: 'ocha', exampleMeaning: 'teh' },
  { char: 'ちゅ', romaji: 'chu', row: 'ch', group: 'yoon', strokeHint: 'ち + ゅ kecil', exampleWord: 'ちゅうい', exampleRomaji: 'chuui', exampleMeaning: 'perhatian' },
  { char: 'ちょ', romaji: 'cho', row: 'ch', group: 'yoon', strokeHint: 'ち + ょ kecil', exampleWord: 'ちょっと', exampleRomaji: 'chotto', exampleMeaning: 'sebentar / sedikit' },
  { char: 'じゃ', romaji: 'ja', row: 'j', group: 'yoon', strokeHint: 'じ + ゃ kecil', exampleWord: 'じゃあね', exampleRomaji: 'jaa ne', exampleMeaning: 'sampai jumpa' },
  { char: 'じゅ', romaji: 'ju', row: 'j', group: 'yoon', strokeHint: 'じ + ゅ kecil', exampleWord: 'じゅぎょう', exampleRomaji: 'jugyou', exampleMeaning: 'pelajaran kelas' },
  { char: 'じょ', romaji: 'jo', row: 'j', group: 'yoon', strokeHint: 'じ + ょ kecil', exampleWord: 'じょうず', exampleRomaji: 'jouzu', exampleMeaning: 'pandai / mahir' },
];

export const KATAKANA_BASIC: KanaChar[] = [
  { char: 'ア', romaji: 'a', row: 'a', group: 'basic', strokeHint: '2 goresan tegas: horizontal berkait tajam → garis miring kiri.', exampleWord: 'アメリカ', exampleRomaji: 'amerika', exampleMeaning: 'Amerika' },
  { char: 'イ', romaji: 'i', row: 'a', group: 'basic', strokeHint: '2 goresan: miring kiri → vertikal lurus.', exampleWord: 'インドネシア', exampleRomaji: 'indoneshia', exampleMeaning: 'Indonesia' },
  { char: 'ウ', romaji: 'u', row: 'a', group: 'basic', strokeHint: '3 goresan: vertikal pendek atas → vertikal kiri → horizontal turun lengkung.', exampleWord: 'ウェブ', exampleRomaji: 'webu', exampleMeaning: 'web' },
  { char: 'エ', romaji: 'e', row: 'a', group: 'basic', strokeHint: '3 goresan seperti huruf kapital I berserif.', exampleWord: 'エアコン', exampleRomaji: 'eakon', exampleMeaning: 'AC / pendingin ruangan' },
  { char: 'オ', romaji: 'o', row: 'a', group: 'basic', strokeHint: '3 goresan: horizontal → vertikal berkait → miring kiri bawah.', exampleWord: 'オレンジ', exampleRomaji: 'orenji', exampleMeaning: 'jeruk' },

  { char: 'カ', romaji: 'ka', row: 'k', group: 'basic', strokeHint: '2 goresan tajam mirip ひらがな か tanpa titik.', exampleWord: 'カメラ', exampleRomaji: 'kamera', exampleMeaning: 'kamera' },
  { char: 'キ', romaji: 'ki', row: 'k', group: 'basic', strokeHint: '3 goresan: dua garis sejajar → satu garis miring memotong.', exampleWord: 'キッチン', exampleRomaji: 'kicchin', exampleMeaning: 'dapur' },
  { char: 'ク', romaji: 'ku', row: 'k', group: 'basic', strokeHint: '2 goresan: miring pendek kiri → horizontal turun melengkung.', exampleWord: 'クラス', exampleRomaji: 'kurasu', exampleMeaning: 'kelas' },
  { char: 'ケ', romaji: 'ke', row: 'k', group: 'basic', strokeHint: '3 goresan: miring kiri → horizontal → miring panjang ke kiri bawah.', exampleWord: 'ケーキ', exampleRomaji: 'keeki', exampleMeaning: 'kue' },
  { char: 'コ', romaji: 'ko', row: 'k', group: 'basic', strokeHint: '2 goresan membentuk kotak terbuka di sisi kiri.', exampleWord: 'コーヒー', exampleRomaji: 'koohii', exampleMeaning: 'kopi' },

  { char: 'サ', romaji: 'sa', row: 's', group: 'basic', strokeHint: '3 goresan: horizontal → vertikal kiri pendek → vertikal kanan melengkung.', exampleWord: 'サラダ', exampleRomaji: 'sarada', exampleMeaning: 'salad' },
  { char: 'シ', romaji: 'shi', row: 's', group: 'basic', strokeHint: '3 goresan: dua titik mendatar + sapuan naik ke kanan atas (bedakan dari ツ).', exampleWord: 'シャツ', exampleRomaji: 'shatsu', exampleMeaning: 'kemeja' },
  { char: 'ス', romaji: 'su', row: 's', group: 'basic', strokeHint: '2 goresan: sudut tajam turun → garis kaki kanan.', exampleWord: 'スーパー', exampleRomaji: 'suupaa', exampleMeaning: 'supermarket' },
  { char: 'セ', romaji: 'se', row: 's', group: 'basic', strokeHint: '2 goresan: horizontal berkait → bentuk L.', exampleWord: 'セーター', exampleRomaji: 'seetaa', exampleMeaning: 'sweter' },
  { char: 'ソ', romaji: 'so', row: 's', group: 'basic', strokeHint: '2 goresan: titik atas kiri + sapuan turun miring (bedakan dari ン).', exampleWord: 'ソファ', exampleRomaji: 'sofa', exampleMeaning: 'sofa' },

  { char: 'タ', romaji: 'ta', row: 't', group: 'basic', strokeHint: '3 goresan seperti ク dengan satu garis pendek di dalam.', exampleWord: 'タクシー', exampleRomaji: 'takushii', exampleMeaning: 'taksi' },
  { char: 'チ', romaji: 'chi', row: 't', group: 'basic', strokeHint: '3 goresan: miring atas → horizontal tengah → vertikal melengkung ke kiri.', exampleWord: 'チーズ', exampleRomaji: 'chiizu', exampleMeaning: 'keju' },
  { char: 'ツ', romaji: 'tsu', row: 't', group: 'basic', strokeHint: '3 goresan: dua titik vertikal atas + sapuan turun dari kanan atas.', exampleWord: 'ツアー', exampleRomaji: 'tsuaa', exampleMeaning: 'tur wisata' },
  { char: 'テ', romaji: 'te', row: 't', group: 'basic', strokeHint: '3 goresan: dua horizontal → vertikal melengkung ke kiri.', exampleWord: 'テスト', exampleRomaji: 'tesuto', exampleMeaning: 'ujian / tes' },
  { char: 'ト', romaji: 'to', row: 't', group: 'basic', strokeHint: '2 goresan: vertikal lurus + garis miring ke kanan bawah.', exampleWord: 'トイレ', exampleRomaji: 'toire', exampleMeaning: 'toilet' },

  { char: 'ナ', romaji: 'na', row: 'n', group: 'basic', strokeHint: '2 goresan: horizontal → vertikal melengkung ke kiri bawah.', exampleWord: 'ナイフ', exampleRomaji: 'naifu', exampleMeaning: 'pisau' },
  { char: 'ニ', romaji: 'ni', row: 'n', group: 'basic', strokeHint: '2 garis horizontal sejajar, garis bawah lebih panjang.', exampleWord: 'ニュース', exampleRomaji: 'nyuusu', exampleMeaning: 'berita' },
  { char: 'ヌ', romaji: 'nu', row: 'n', group: 'basic', strokeHint: '2 goresan: seperti ス tetapi garis kedua menyilang.', exampleWord: 'カヌー', exampleRomaji: 'kanuu', exampleMeaning: 'kano' },
  { char: 'ネ', romaji: 'ne', row: 'n', group: 'basic', strokeHint: '4 goresan: titik atas → sudut turun → vertikal bawah → titik kanan.', exampleWord: 'ネクタイ', exampleRomaji: 'nekutai', exampleMeaning: 'dasi' },
  { char: 'ノ', romaji: 'no', row: 'n', group: 'basic', strokeHint: '1 garis miring tunggal dari kanan atas ke kiri bawah.', exampleWord: 'ノート', exampleRomaji: 'nooto', exampleMeaning: 'buku catatan' },

  { char: 'ハ', romaji: 'ha', row: 'h', group: 'basic', strokeHint: '2 goresan miring melebar kiri dan kanan.', exampleWord: 'ハンバーガー', exampleRomaji: 'hanbaagaa', exampleMeaning: 'hamburger' },
  { char: 'ヒ', romaji: 'hi', row: 'h', group: 'basic', strokeHint: '2 goresan: miring horizontal → bentuk L.', exampleWord: 'ヒント', exampleRomaji: 'hinto', exampleMeaning: 'petunjuk' },
  { char: 'フ', romaji: 'fu', row: 'h', group: 'basic', strokeHint: '1 goresan horizontal lalu melengkung turun tajam.', exampleWord: 'フォーク', exampleRomaji: 'fooku', exampleMeaning: 'garpu' },
  { char: 'ヘ', romaji: 'he', row: 'h', group: 'basic', strokeHint: '1 goresan berbentuk gunung (identik dengan Hiragana へ).', exampleWord: 'ヘルメット', exampleRomaji: 'herumetto', exampleMeaning: 'helm' },
  { char: 'ホ', romaji: 'ho', row: 'h', group: 'basic', strokeHint: '4 goresan: tanda tambah besar + dua titik di kaki kiri kanan.', exampleWord: 'ホテル', exampleRomaji: 'hoteru', exampleMeaning: 'hotel' },

  { char: 'マ', romaji: 'ma', row: 'm', group: 'basic', strokeHint: '2 goresan: horizontal turun tajam → titik bawah.', exampleWord: 'マスク', exampleRomaji: 'masuku', exampleMeaning: 'masker' },
  { char: 'ミ', romaji: 'mi', row: 'm', group: 'basic', strokeHint: '3 garis miring sejajar dari atas ke bawah.', exampleWord: 'ミルク', exampleRomaji: 'miruku', exampleMeaning: 'susu' },
  { char: 'ム', romaji: 'mu', row: 'm', group: 'basic', strokeHint: '2 goresan membentuk segitiga miring.', exampleWord: 'チーム', exampleRomaji: 'chiimu', exampleMeaning: 'tim' },
  { char: 'メ', romaji: 'me', row: 'm', group: 'basic', strokeHint: '2 goresan menyilang seperti huruf X miring.', exampleWord: 'メニュー', exampleRomaji: 'menyuu', exampleMeaning: 'menu' },
  { char: 'モ', romaji: 'mo', row: 'm', group: 'basic', strokeHint: '3 goresan: dua horizontal + bentuk L memotong.', exampleWord: 'モニター', exampleRomaji: 'monitaa', exampleMeaning: 'monitor' },

  { char: 'ヤ', romaji: 'ya', row: 'y', group: 'basic', strokeHint: '2 goresan tajam seperti versi bersudut dari や.', exampleWord: 'タイヤ', exampleRomaji: 'taiya', exampleMeaning: 'ban' },
  { char: 'ユ', romaji: 'yu', row: 'y', group: 'basic', strokeHint: '2 goresan: sudut siku atas → alas horizontal panjang.', exampleWord: 'ユニーク', exampleRomaji: 'yuniiku', exampleMeaning: 'unik' },
  { char: 'ヨ', romaji: 'yo', row: 'y', group: 'basic', strokeHint: '3 goresan seperti huruf E terbalik.', exampleWord: 'ヨーロッパ', exampleRomaji: 'yooroppa', exampleMeaning: 'Eropa' },

  { char: 'ラ', romaji: 'ra', row: 'r', group: 'basic', strokeHint: '2 goresan: garis pendek atas → garis bawah melengkung turun.', exampleWord: 'ラーメン', exampleRomaji: 'raamen', exampleMeaning: 'ramen' },
  { char: 'リ', romaji: 'ri', row: 'r', group: 'basic', strokeHint: '2 garis vertikal tegas, kanan lebih panjang melengkung.', exampleWord: 'リスト', exampleRomaji: 'risuto', exampleMeaning: 'daftar' },
  { char: 'ル', romaji: 'ru', row: 'r', group: 'basic', strokeHint: '2 goresan: vertikal kiri melengkung + vertikal kanan naik tajam.', exampleWord: 'ルール', exampleRomaji: 'ruuru', exampleMeaning: 'aturan' },
  { char: 'レ', romaji: 're', row: 'r', group: 'basic', strokeHint: '1 goresan vertikal turun lalu mengayun ke kanan atas.', exampleWord: 'レストラン', exampleRomaji: 'resutoran', exampleMeaning: 'restoran' },
  { char: 'ロ', romaji: 'ro', row: 'r', group: 'basic', strokeHint: '3 goresan membentuk kotak persegi.', exampleWord: 'ロボット', exampleRomaji: 'robotto', exampleMeaning: 'robot' },

  { char: 'ワ', romaji: 'wa', row: 'w', group: 'basic', strokeHint: '2 goresan seperti ウ tanpa garis pendek di atas.', exampleWord: 'ワイン', exampleRomaji: 'wain', exampleMeaning: 'anggur / wine' },
  { char: 'ヲ', romaji: 'o (wo)', row: 'w', group: 'basic', strokeHint: '3 goresan (jarang digunakan pada teks modern).', exampleWord: 'ヲ', exampleRomaji: 'o', exampleMeaning: 'partikel objek (katakana)' },
  { char: 'ン', romaji: 'n', row: 'w', group: 'basic', strokeHint: '2 goresan: satu titik kiri + sapuan naik ke kanan atas.', exampleWord: 'パン', exampleRomaji: 'pan', exampleMeaning: 'roti' },
];

export const KATAKANA_DAKUTEN: KanaChar[] = [
  { char: 'ガ', romaji: 'ga', row: 'g', group: 'dakuten', strokeHint: 'カ + ゛', exampleWord: 'ガス', exampleRomaji: 'gasu', exampleMeaning: 'gas' },
  { char: 'ギ', romaji: 'gi', row: 'g', group: 'dakuten', strokeHint: 'キ + ゛', exampleWord: 'ギター', exampleRomaji: 'gitaa', exampleMeaning: 'gitar' },
  { char: 'グ', romaji: 'gu', row: 'g', group: 'dakuten', strokeHint: 'ク + ゛', exampleWord: 'グループ', exampleRomaji: 'guruupu', exampleMeaning: 'grup' },
  { char: 'ゲ', romaji: 'ge', row: 'g', group: 'dakuten', strokeHint: 'ケ + ゛', exampleWord: 'ゲーム', exampleRomaji: 'geemu', exampleMeaning: 'permainan' },
  { char: 'ゴ', romaji: 'go', row: 'g', group: 'dakuten', strokeHint: 'コ + ゛', exampleWord: 'ゴルフ', exampleRomaji: 'gorufu', exampleMeaning: 'golf' },

  { char: 'ザ', romaji: 'za', row: 'z', group: 'dakuten', strokeHint: 'サ + ゛', exampleWord: 'ピザ', exampleRomaji: 'piza', exampleMeaning: 'pizza' },
  { char: 'ジ', romaji: 'ji', row: 'z', group: 'dakuten', strokeHint: 'シ + ゛', exampleWord: 'ジュース', exampleRomaji: 'juusu', exampleMeaning: 'jus' },
  { char: 'ズ', romaji: 'zu', row: 'z', group: 'dakuten', strokeHint: 'ス + ゛', exampleWord: 'ズボン', exampleRomaji: 'zubon', exampleMeaning: 'celana panjang' },
  { char: 'ゼ', romaji: 'ze', row: 'z', group: 'dakuten', strokeHint: 'セ + ゛', exampleWord: 'ゼロ', exampleRomaji: 'zero', exampleMeaning: 'nol' },
  { char: 'ゾ', romaji: 'zo', row: 'z', group: 'dakuten', strokeHint: 'ソ + ゛', exampleWord: 'リゾート', exampleRomaji: 'rizooto', exampleMeaning: 'resor' },

  { char: 'ダ', romaji: 'da', row: 'd', group: 'dakuten', strokeHint: 'タ + ゛', exampleWord: 'ダンス', exampleRomaji: 'dansu', exampleMeaning: 'tarian' },
  { char: 'デ', romaji: 'de', row: 'd', group: 'dakuten', strokeHint: 'テ + ゛', exampleWord: 'デパート', exampleRomaji: 'depaato', exampleMeaning: 'toserba' },
  { char: 'ド', romaji: 'do', row: 'd', group: 'dakuten', strokeHint: 'ト + ゛', exampleWord: 'ドア', exampleRomaji: 'doa', exampleMeaning: 'pintu' },

  { char: 'バ', romaji: 'ba', row: 'b', group: 'dakuten', strokeHint: 'ハ + ゛', exampleWord: 'バス', exampleRomaji: 'basu', exampleMeaning: 'bus' },
  { char: 'ビ', romaji: 'bi', row: 'b', group: 'dakuten', strokeHint: 'ヒ + ゛', exampleWord: 'ビル', exampleRomaji: 'biru', exampleMeaning: 'gedung' },
  { char: 'ブ', romaji: 'bu', row: 'b', group: 'dakuten', strokeHint: 'フ + ゛', exampleWord: 'ブログ', exampleRomaji: 'burogu', exampleMeaning: 'blog' },
  { char: 'ベ', romaji: 'be', row: 'b', group: 'dakuten', strokeHint: 'ヘ + ゛', exampleWord: 'ベッド', exampleRomaji: 'beddo', exampleMeaning: 'tempat tidur' },
  { char: 'ボ', romaji: 'bo', row: 'b', group: 'dakuten', strokeHint: 'ホ + ゛', exampleWord: 'ボール', exampleRomaji: 'booru', exampleMeaning: 'bola' },

  { char: 'パ', romaji: 'pa', row: 'p', group: 'handakuten', strokeHint: 'ハ + ゜', exampleWord: 'パソコン', exampleRomaji: 'pasokon', exampleMeaning: 'komputer pribadi' },
  { char: 'ピ', romaji: 'pi', row: 'p', group: 'handakuten', strokeHint: 'ヒ + ゜', exampleWord: 'ピアノ', exampleRomaji: 'piano', exampleMeaning: 'piano' },
  { char: 'プ', romaji: 'pu', row: 'p', group: 'handakuten', strokeHint: 'フ + ゜', exampleWord: 'プレゼント', exampleRomaji: 'purezento', exampleMeaning: 'hadiah' },
  { char: 'ペ', romaji: 'pe', row: 'p', group: 'handakuten', strokeHint: 'ヘ + ゜', exampleWord: 'ペン', exampleRomaji: 'pen', exampleMeaning: 'pulpen' },
  { char: 'ポ', romaji: 'po', row: 'p', group: 'handakuten', strokeHint: 'ホ + ゜', exampleWord: 'ポスト', exampleRomaji: 'posuto', exampleMeaning: 'kotak pos' },
];

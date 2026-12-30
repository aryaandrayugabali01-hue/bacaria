export type Pillar = 'baca' | 'tulis' | 'bermain';
export type SkillKey = 'sounds' | 'letters' | 'syllables' | 'words' | 'sentences' | 'stories' | 'motor' | 'writeLetters' | 'writeSyllables' | 'writeWords' | 'writeSentences' | 'games';

export const letters = [
  { letter: 'A', lower: 'a', word: 'AYAM', emoji: '🐔', sound: 'a' },
  { letter: 'B', lower: 'b', word: 'BOLA', emoji: '⚽', sound: 'be' },
  { letter: 'C', lower: 'c', word: 'CICAK', emoji: '🦎', sound: 'ce' },
  { letter: 'D', lower: 'd', word: 'DADU', emoji: '🎲', sound: 'de' },
  { letter: 'E', lower: 'e', word: 'ELANG', emoji: '🦅', sound: 'e' },
  { letter: 'F', lower: 'f', word: 'FOTO', emoji: '📷', sound: 'ef' },
  { letter: 'G', lower: 'g', word: 'GAJAH', emoji: '🐘', sound: 'ge' },
  { letter: 'H', lower: 'h', word: 'HATI', emoji: '❤️', sound: 'ha' },
  { letter: 'I', lower: 'i', word: 'IKAN', emoji: '🐟', sound: 'i' },
  { letter: 'J', lower: 'j', word: 'JERUK', emoji: '🍊', sound: 'je' },
  { letter: 'K', lower: 'k', word: 'KUCING', emoji: '🐱', sound: 'ka' },
  { letter: 'L', lower: 'l', word: 'LILIN', emoji: '🕯️', sound: 'el' },
  { letter: 'M', lower: 'm', word: 'MATA', emoji: '👀', sound: 'em' },
  { letter: 'N', lower: 'n', word: 'NASI', emoji: '🍚', sound: 'en' },
  { letter: 'O', lower: 'o', word: 'OBAT', emoji: '🧴', sound: 'o' },
  { letter: 'P', lower: 'p', word: 'PISANG', emoji: '🍌', sound: 'pe' },
  { letter: 'Q', lower: 'q', word: 'QURAN', emoji: '📖', sound: 'ki' },
  { letter: 'R', lower: 'r', word: 'ROTI', emoji: '🍞', sound: 'er' },
  { letter: 'S', lower: 's', word: 'SAPI', emoji: '🐮', sound: 'es' },
  { letter: 'T', lower: 't', word: 'TOPI', emoji: '🧢', sound: 'te' },
  { letter: 'U', lower: 'u', word: 'ULAR', emoji: '🐍', sound: 'u' },
  { letter: 'V', lower: 'v', word: 'VAS', emoji: '🏺', sound: 've' },
  { letter: 'W', lower: 'w', word: 'WAJAN', emoji: '🍳', sound: 'we' },
  { letter: 'X', lower: 'x', word: 'XILOFON', emoji: '🎼', sound: 'eks' },
  { letter: 'Y', lower: 'y', word: 'YOYO', emoji: '🪀', sound: 'ye' },
  { letter: 'Z', lower: 'z', word: 'ZEBRA', emoji: '🦓', sound: 'zet' },
];

export const syllableRows = [
  ['BA', 'BI', 'BU', 'BE', 'BO'],
  ['CA', 'CI', 'CU', 'CE', 'CO'],
  ['DA', 'DI', 'DU', 'DE', 'DO'],
  ['MA', 'MI', 'MU', 'ME', 'MO'],
  ['PA', 'PI', 'PU', 'PE', 'PO'],
  ['SA', 'SI', 'SU', 'SE', 'SO'],
];

export const wordCards = [
  { word: 'BU-KU', plain: 'BUKU', emoji: '📘', syllables: ['BU', 'KU'], clue: 'Benda untuk dibaca' },
  { word: 'BO-LA', plain: 'BOLA', emoji: '⚽', syllables: ['BO', 'LA'], clue: 'Benda untuk ditendang' },
  { word: 'BA-JU', plain: 'BAJU', emoji: '👕', syllables: ['BA', 'JU'], clue: 'Pakaian di badan' },
  { word: 'SA-PI', plain: 'SAPI', emoji: '🐮', syllables: ['SA', 'PI'], clue: 'Hewan yang menghasilkan susu' },
  { word: 'MA-TA', plain: 'MATA', emoji: '👀', syllables: ['MA', 'TA'], clue: 'Untuk melihat' },
  { word: 'NA-SI', plain: 'NASI', emoji: '🍚', syllables: ['NA', 'SI'], clue: 'Makanan pokok' },
  { word: 'KU-DA', plain: 'KUDA', emoji: '🐴', syllables: ['KU', 'DA'], clue: 'Hewan yang bisa ditunggangi' },
  { word: 'ME-JA', plain: 'MEJA', emoji: '🪑', syllables: ['ME', 'JA'], clue: 'Tempat meletakkan buku' },
  { word: 'RU-MAH', plain: 'RUMAH', emoji: '🏠', syllables: ['RU', 'MAH'], clue: 'Tempat kita tinggal' },
  { word: 'KA-PAL', plain: 'KAPAL', emoji: '🚢', syllables: ['KA', 'PAL'], clue: 'Kendaraan di laut' },
  { word: 'SE-PE-DA', plain: 'SEPEDA', emoji: '🚲', syllables: ['SE', 'PE', 'DA'], clue: 'Kendaraan beroda dua' },
  { word: 'KE-LA-PA', plain: 'KELAPA', emoji: '🥥', syllables: ['KE', 'LA', 'PA'], clue: 'Buah dengan air segar' },
];

export const games = [
  { id: 'listen', title: 'Dengar & Pilih', description: 'Dengarkan kata, lalu pilih gambarnya.', emoji: '🎧', color: 'peach', kind: 'listen', pillar: 'baca' as Pillar, level: 'Mudah', duration: '2 menit' },
  { id: 'find', title: 'Pemburu Huruf', description: 'Temukan huruf yang dipanggil Piko.', emoji: '🔎', color: 'lavender', kind: 'find', pillar: 'baca' as Pillar, level: 'Mudah', duration: '2 menit' },
  { id: 'catch', title: 'Tangkap Huruf', description: 'Ketuk huruf yang cocok sebelum terbang.', emoji: '🦋', color: 'mint', kind: 'catch', pillar: 'baca' as Pillar, level: 'Mudah', duration: '3 menit' },
  { id: 'match', title: 'Pasang Pasangan', description: 'Pasangkan gambar dengan tulisannya.', emoji: '🧩', color: 'yellow', kind: 'match', pillar: 'baca' as Pillar, level: 'Sedang', duration: '3 menit' },
  { id: 'syllable', title: 'Susun Suku Kata', description: 'Rangkai suku kata menjadi kata.', emoji: '🧱', color: 'blue', kind: 'syllable', pillar: 'baca' as Pillar, level: 'Sedang', duration: '3 menit' },
  { id: 'build', title: 'Pembangun Kata', description: 'Pilih huruf untuk membentuk kata.', emoji: '🔤', color: 'pink', kind: 'build', pillar: 'baca' as Pillar, level: 'Sedang', duration: '3 menit' },
  { id: 'missing', title: 'Huruf Hilang', description: 'Lengkapi kata yang belum selesai.', emoji: '🕵️', color: 'peach', kind: 'missing', pillar: 'baca' as Pillar, level: 'Mudah', duration: '2 menit' },
  { id: 'sentence', title: 'Perakit Kalimat', description: 'Susun kata menjadi kalimat utuh.', emoji: '📝', color: 'lavender', kind: 'sentence', pillar: 'baca' as Pillar, level: 'Lanjutan', duration: '4 menit' },
  { id: 'trace', title: 'Ikuti Jejak', description: 'Telusuri garis dengan ujung jari.', emoji: '✏️', color: 'mint', kind: 'trace', pillar: 'tulis' as Pillar, level: 'Mudah', duration: '3 menit' },
  { id: 'draw', title: 'Gambar Huruf', description: 'Kenali bentuk huruf lewat gerakan.', emoji: '🎨', color: 'yellow', kind: 'draw', pillar: 'tulis' as Pillar, level: 'Mudah', duration: '3 menit' },
  { id: 'wordwrite', title: 'Tulis Kata', description: 'Tulis nama benda dari gambarnya.', emoji: '✍️', color: 'blue', kind: 'wordwrite', pillar: 'tulis' as Pillar, level: 'Sedang', duration: '4 menit' },
  { id: 'color', title: 'Warna Kata', description: 'Warnai huruf dan hias kata.', emoji: '🖍️', color: 'pink', kind: 'color', pillar: 'tulis' as Pillar, level: 'Mudah', duration: '3 menit' },
];

export const stories = [
  { id: 'cat', title: 'Mimi si Kucing', emoji: '🐱', minutes: '3 menit', level: 'Mulai membaca', pages: ['Mimi punya bola.', 'Bola Mimi berwarna merah.', 'Mimi bermain di taman.', 'Mimi senang sekali!'], question: 'Apa warna bola Mimi?', answers: ['Merah', 'Biru', 'Hijau'], correct: 'Merah' },
  { id: 'garden', title: 'Kebun Ibu', emoji: '🌻', minutes: '4 menit', level: 'Mulai lancar', pages: ['Ibu punya kebun.', 'Ada bunga dan kupu-kupu.', 'Budi membantu menyiram.', 'Bunga tumbuh dengan indah.'], question: 'Siapa yang menyiram bunga?', answers: ['Mimi', 'Budi', 'Ayah'], correct: 'Budi' },
  { id: 'boat', title: 'Kapal Kertas', emoji: '⛵', minutes: '5 menit', level: 'Lancar membaca', pages: ['Rani membuat kapal kertas.', 'Ia meletakkannya di atas air.', 'Kapal kecil itu berlayar pelan.', 'Rani tersenyum melihatnya.'], question: 'Dari apa kapal dibuat?', answers: ['Kayu', 'Kertas', 'Daun'], correct: 'Kertas' },
];

export const skillLabels: Record<SkillKey, string> = {
  sounds: 'Mengenal bunyi', letters: 'Mengenal huruf', syllables: 'Membaca suku kata', words: 'Membaca kata', sentences: 'Membaca kalimat', stories: 'Memahami cerita', games: 'Aktivitas bermain', motor: 'Gerak jari', writeLetters: 'Menulis huruf', writeSyllables: 'Menulis suku kata', writeWords: 'Menulis kata', writeSentences: 'Menulis kalimat',
};

export const initialProgress: Record<SkillKey, number> = {
  sounds: 0, letters: 0, syllables: 0, words: 0, sentences: 0, stories: 0,
  motor: 0, writeLetters: 0, writeSyllables: 0, writeWords: 0, writeSentences: 0, games: 0,
};

export function normalizeWord(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z]/g, '');
}

export function isWordBuilt(tiles: string[], answer: string) {
  return normalizeWord(tiles.join('')) === normalizeWord(answer);
}

PRAGMA foreign_keys = ON;

CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL COLLATE NOCASE UNIQUE,
  password_hash TEXT NOT NULL,
  display_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'parent' CHECK (role IN ('parent','admin')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE parent_accounts (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  consent_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE auth_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_sessions_user ON auth_sessions(user_id);
CREATE INDEX idx_sessions_expiry ON auth_sessions(expires_at);

CREATE TABLE child_profiles (
  id TEXT PRIMARY KEY,
  parent_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  nickname TEXT NOT NULL,
  avatar TEXT NOT NULL DEFAULT '🐻',
  age_band TEXT,
  placement_level INTEGER NOT NULL DEFAULT 1 CHECK (placement_level BETWEEN 1 AND 7),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_children_parent ON child_profiles(parent_user_id);

CREATE TABLE content_categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE learning_levels (
  id TEXT PRIMARY KEY,
  pillar TEXT NOT NULL CHECK (pillar IN ('baca','tulis','bermain')),
  level_number INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  UNIQUE(pillar, level_number)
);
CREATE TABLE lessons (
  id TEXT PRIMARY KEY,
  category_id TEXT REFERENCES content_categories(id) ON DELETE SET NULL,
  level_id TEXT REFERENCES learning_levels(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  objective TEXT NOT NULL DEFAULT '',
  pillar TEXT NOT NULL CHECK (pillar IN ('baca','tulis','bermain')),
  level_number INTEGER NOT NULL DEFAULT 1,
  instruction TEXT NOT NULL DEFAULT '',
  image_asset_id TEXT,
  audio_asset_id TEXT,
  activity_json TEXT NOT NULL DEFAULT '{}',
  rubric_json TEXT NOT NULL DEFAULT '{}',
  sort_order INTEGER NOT NULL DEFAULT 0,
  access_tier TEXT NOT NULL DEFAULT 'free' CHECK (access_tier IN ('free','premium')),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_lessons_pillar_level ON lessons(pillar, level_number, sort_order);
CREATE INDEX idx_lessons_status ON lessons(status, access_tier);
CREATE TABLE lesson_steps (
  id TEXT PRIMARY KEY,
  lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  step_number INTEGER NOT NULL,
  instruction TEXT NOT NULL,
  audio_asset_id TEXT,
  image_asset_id TEXT,
  interaction_json TEXT NOT NULL DEFAULT '{}',
  UNIQUE(lesson_id, step_number)
);

CREATE TABLE letters (
  id TEXT PRIMARY KEY,
  letter TEXT NOT NULL UNIQUE,
  lowercase TEXT NOT NULL,
  letter_name TEXT NOT NULL,
  phoneme TEXT NOT NULL,
  example_word TEXT NOT NULL,
  example_emoji TEXT NOT NULL DEFAULT '⭐',
  audio_name_id TEXT,
  audio_phoneme_id TEXT,
  sort_order INTEGER NOT NULL
);
CREATE TABLE syllables (
  id TEXT PRIMARY KEY,
  consonant TEXT NOT NULL,
  vowel TEXT NOT NULL,
  spelling TEXT NOT NULL UNIQUE,
  audio_asset_id TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE vocabulary (
  id TEXT PRIMARY KEY,
  word TEXT NOT NULL UNIQUE,
  syllable_break TEXT NOT NULL,
  meaning TEXT NOT NULL DEFAULT '',
  emoji TEXT NOT NULL DEFAULT '⭐',
  image_asset_id TEXT,
  audio_asset_id TEXT,
  difficulty INTEGER NOT NULL DEFAULT 1,
  is_published INTEGER NOT NULL DEFAULT 1 CHECK (is_published IN (0,1))
);
CREATE TABLE sentences (
  id TEXT PRIMARY KEY,
  body TEXT NOT NULL UNIQUE,
  token_json TEXT NOT NULL DEFAULT '[]',
  meaning TEXT NOT NULL DEFAULT '',
  image_asset_id TEXT,
  audio_asset_id TEXT,
  difficulty INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE stories (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  body_json TEXT NOT NULL DEFAULT '[]',
  cover_asset_id TEXT,
  narration_asset_id TEXT,
  difficulty INTEGER NOT NULL DEFAULT 1,
  access_tier TEXT NOT NULL DEFAULT 'free' CHECK (access_tier IN ('free','premium')),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE story_questions (
  id TEXT PRIMARY KEY,
  story_id TEXT NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  options_json TEXT NOT NULL DEFAULT '[]',
  answer_key TEXT NOT NULL,
  explanation TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE games (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  pillar TEXT NOT NULL CHECK (pillar IN ('baca','tulis','bermain')),
  mechanic TEXT NOT NULL,
  level_number INTEGER NOT NULL DEFAULT 1,
  config_json TEXT NOT NULL DEFAULT '{}',
  instruction_audio_id TEXT,
  access_tier TEXT NOT NULL DEFAULT 'free' CHECK (access_tier IN ('free','premium')),
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft','published','archived'))
);
CREATE TABLE game_questions (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  prompt TEXT NOT NULL,
  options_json TEXT NOT NULL DEFAULT '[]',
  answer_key TEXT NOT NULL,
  feedback_json TEXT NOT NULL DEFAULT '{}',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE media_assets (
  id TEXT PRIMARY KEY,
  asset_key TEXT NOT NULL UNIQUE,
  media_type TEXT NOT NULL CHECK (media_type IN ('image','audio','video','illustration')),
  storage_key TEXT NOT NULL,
  public_url TEXT,
  alt_text TEXT NOT NULL DEFAULT '',
  duration_ms INTEGER,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE writing_templates (
  id TEXT PRIMARY KEY,
  target TEXT NOT NULL UNIQUE,
  target_type TEXT NOT NULL CHECK (target_type IN ('pattern','letter','syllable','word','sentence')),
  guide_svg TEXT,
  guide_json TEXT NOT NULL DEFAULT '{}',
  sample_text TEXT,
  audio_asset_id TEXT,
  difficulty INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE writing_strokes (
  id TEXT PRIMARY KEY,
  template_id TEXT NOT NULL REFERENCES writing_templates(id) ON DELETE CASCADE,
  stroke_order INTEGER NOT NULL,
  points_json TEXT NOT NULL,
  start_hint TEXT,
  end_hint TEXT,
  UNIQUE(template_id, stroke_order)
);
CREATE TABLE writing_exercises (
  id TEXT PRIMARY KEY,
  lesson_id TEXT REFERENCES lessons(id) ON DELETE SET NULL,
  template_id TEXT REFERENCES writing_templates(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  instruction TEXT NOT NULL DEFAULT '',
  target TEXT NOT NULL,
  level_number INTEGER NOT NULL DEFAULT 1,
  rubric_json TEXT NOT NULL DEFAULT '{}'
);
CREATE TABLE writing_attempts (
  id TEXT PRIMARY KEY,
  child_id TEXT NOT NULL REFERENCES child_profiles(id) ON DELETE CASCADE,
  exercise_id TEXT REFERENCES writing_exercises(id) ON DELETE SET NULL,
  target TEXT NOT NULL,
  trace_score REAL NOT NULL DEFAULT 0,
  coverage_score REAL NOT NULL DEFAULT 0,
  stroke_order_score REAL NOT NULL DEFAULT 0,
  completed INTEGER NOT NULL DEFAULT 0 CHECK (completed IN (0,1)),
  drawing_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_writing_attempts_child ON writing_attempts(child_id, created_at);
CREATE TABLE drawing_activities (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  instruction TEXT NOT NULL DEFAULT '',
  canvas_background TEXT,
  guide_json TEXT NOT NULL DEFAULT '{}',
  level_number INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'published'
);

CREATE TABLE learning_progress (
  child_id TEXT NOT NULL REFERENCES child_profiles(id) ON DELETE CASCADE,
  skill_key TEXT NOT NULL,
  mastery INTEGER NOT NULL DEFAULT 0 CHECK (mastery BETWEEN 0 AND 100),
  completed_count INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY(child_id, skill_key)
);
CREATE TABLE reading_progress (
  id TEXT PRIMARY KEY,
  child_id TEXT NOT NULL REFERENCES child_profiles(id) ON DELETE CASCADE,
  content_type TEXT NOT NULL,
  content_id TEXT NOT NULL,
  correct_count INTEGER NOT NULL DEFAULT 0,
  attempt_count INTEGER NOT NULL DEFAULT 0,
  mastered INTEGER NOT NULL DEFAULT 0 CHECK (mastered IN (0,1)),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(child_id, content_type, content_id)
);
CREATE TABLE writing_progress (
  id TEXT PRIMARY KEY,
  child_id TEXT NOT NULL REFERENCES child_profiles(id) ON DELETE CASCADE,
  target_type TEXT NOT NULL,
  target TEXT NOT NULL,
  attempt_count INTEGER NOT NULL DEFAULT 0,
  best_score REAL NOT NULL DEFAULT 0,
  completed INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(child_id, target_type, target)
);
CREATE TABLE question_attempts (
  id TEXT PRIMARY KEY,
  child_id TEXT NOT NULL REFERENCES child_profiles(id) ON DELETE CASCADE,
  game_id TEXT REFERENCES games(id) ON DELETE SET NULL,
  question_id TEXT,
  was_correct INTEGER NOT NULL CHECK (was_correct IN (0,1)),
  response_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_question_attempts_child ON question_attempts(child_id, created_at);
CREATE TABLE learning_sessions (
  id TEXT PRIMARY KEY,
  child_id TEXT NOT NULL REFERENCES child_profiles(id) ON DELETE CASCADE,
  pillar TEXT NOT NULL CHECK (pillar IN ('baca','tulis','bermain')),
  activity_id TEXT,
  started_at TEXT NOT NULL DEFAULT (datetime('now')),
  ended_at TEXT,
  duration_seconds INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE rewards (
  id TEXT PRIMARY KEY,
  reward_type TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  visual_asset_id TEXT,
  points_required INTEGER NOT NULL DEFAULT 0,
  UNIQUE(reward_type, title)
);
CREATE TABLE child_rewards (
  child_id TEXT NOT NULL REFERENCES child_profiles(id) ON DELETE CASCADE,
  reward_id TEXT NOT NULL REFERENCES rewards(id) ON DELETE CASCADE,
  earned_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY(child_id, reward_id)
);
CREATE TABLE subscriptions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan_code TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending','active','expired','cancelled')),
  starts_at TEXT,
  ends_at TEXT,
  provider_reference TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_subscriptions_user ON subscriptions(user_id, status);
CREATE TABLE payment_transactions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subscription_id TEXT REFERENCES subscriptions(id) ON DELETE SET NULL,
  provider TEXT NOT NULL,
  provider_reference TEXT,
  idempotency_key TEXT NOT NULL UNIQUE,
  amount_idr INTEGER NOT NULL CHECK (amount_idr > 0),
  status TEXT NOT NULL CHECK (status IN ('pending','paid','failed','expired','refunded')),
  checkout_url TEXT,
  callback_verified_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE app_settings (
  setting_key TEXT PRIMARY KEY,
  setting_value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE admin_activity_logs (
  id TEXT PRIMARY KEY,
  admin_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_admin_logs_created ON admin_activity_logs(created_at);

INSERT INTO content_categories (id,name,slug,sort_order) VALUES
('cat-reading','Baca','baca',1),('cat-writing','Tulis','tulis',2),('cat-play','Bermain','bermain',3);
INSERT INTO learning_levels (id,pillar,level_number,title,description,sort_order) VALUES
('read-1','baca',1,'Kenal Bunyi','Mengenal dan membedakan bunyi.',1),
('read-2','baca',2,'Taman Huruf','Mengenal huruf dan bunyinya.',2),
('read-3','baca',3,'Hutan Suku Kata','Merangkai suku kata terbuka.',3),
('read-4','baca',4,'Desa Kata','Membaca kata sehari-hari.',4),
('write-1','tulis',1,'Jari Hebat','Melatih koordinasi dan pola.',1),
('write-2','tulis',2,'Jejak Huruf','Menulis huruf kapital dan kecil.',2),
('play-1','bermain',1,'Taman Bermain','Belajar melalui permainan.',1);
INSERT INTO letters (id,letter,lowercase,letter_name,phoneme,example_word,example_emoji,sort_order) VALUES
('letter-a','A','a','A','a','AYAM','🐔',1),('letter-b','B','b','BE','b','BOLA','⚽',2),('letter-c','C','c','CE','c','CICAK','🦎',3),('letter-d','D','d','DE','d','DADU','🎲',4),('letter-e','E','e','E','e','ELANG','🦅',5),('letter-f','F','f','EF','f','FOTO','📷',6),('letter-g','G','g','GE','g','GAJAH','🐘',7),('letter-h','H','h','HA','h','HATI','❤️',8),('letter-i','I','i','I','i','IKAN','🐟',9),('letter-j','J','j','JE','j','JERUK','🍊',10),('letter-k','K','k','KA','k','KUCING','🐱',11),('letter-l','L','l','EL','l','LILIN','🕯️',12),('letter-m','M','m','EM','m','MATA','👀',13),('letter-n','N','n','EN','n','NASI','🍚',14),('letter-o','O','o','O','o','OBAT','🧴',15),('letter-p','P','p','PE','p','PISANG','🍌',16),('letter-q','Q','q','KI','q','QURAN','📖',17),('letter-r','R','r','ER','r','ROTI','🍞',18),('letter-s','S','s','ES','s','SAPI','🐮',19),('letter-t','T','t','TE','t','TOPI','🧢',20),('letter-u','U','u','U','u','ULAR','🐍',21),('letter-v','V','v','VE','v','VAS','🏺',22),('letter-w','W','w','WE','w','WAJAN','🍳',23),('letter-x','X','x','EKS','ks','XILOFON','🎼',24),('letter-y','Y','y','YE','y','YOYO','🪀',25),('letter-z','Z','z','ZET','z','ZEBRA','🦓',26);
INSERT INTO vocabulary (id,word,syllable_break,meaning,emoji,difficulty) VALUES
('word-buku','BUKU','BU-KU','Benda untuk dibaca.','📘',1),('word-bola','BOLA','BO-LA','Benda untuk ditendang.','⚽',1),('word-baju','BAJU','BA-JU','Pakaian yang dikenakan.','👕',1),('word-sapi','SAPI','SA-PI','Hewan yang menghasilkan susu.','🐮',1),('word-mata','MATA','MA-TA','Untuk melihat.','👀',1),('word-nasi','NASI','NA-SI','Makanan pokok.','🍚',1),('word-kuda','KUDA','KU-DA','Hewan yang dapat ditunggangi.','🐴',1),('word-meja','MEJA','ME-JA','Tempat meletakkan benda.','🪑',1),('word-rumah','RUMAH','RU-MAH','Tempat kita tinggal.','🏠',2),('word-kapal','KAPAL','KA-PAL','Kendaraan di laut.','🚢',2),('word-sepeda','SEPEDA','SE-PE-DA','Kendaraan beroda dua.','🚲',2),('word-kelapa','KELAPA','KE-LA-PA','Buah yang memiliki air.','🥥',2);
INSERT INTO games (id,title,description,pillar,mechanic,level_number) VALUES
('listen','Dengar & Pilih','Dengarkan kata, lalu pilih gambarnya.','baca','audio-choice',1),
('find','Pemburu Huruf','Temukan huruf yang dipanggil.','baca','tap-target',1),
('catch','Tangkap Huruf','Ketuk huruf yang benar.','baca','timed-tap',1),
('match','Pasang Pasangan','Pasangkan gambar dengan kata.','baca','pair-match',2),
('syllable','Susun Suku Kata','Rangkai suku kata menjadi kata.','baca','sequence',2),
('build','Pembangun Kata','Pilih huruf untuk membentuk kata.','baca','letter-build',2),
('missing','Huruf Hilang','Lengkapi kata yang belum selesai.','baca','fill-blank',1),
('sentence','Perakit Kalimat','Susun kata menjadi kalimat.','baca','sentence-order',3),
('trace','Ikuti Jejak','Telusuri garis dengan jari.','tulis','trace-path',1),
('wordwrite','Tulis Kata','Tulis nama benda dari gambarnya.','tulis','canvas-write',2),
('draw','Gambar Huruf','Kenali bentuk huruf lewat gerakan.','tulis','free-draw',1),
('color','Warna Kata','Warnai huruf dan hias kata.','tulis','creative-color',1);

INSERT INTO syllables (id,consonant,vowel,spelling,sort_order) VALUES
('sy-ba','B','A','BA',1),('sy-bi','B','I','BI',2),('sy-bu','B','U','BU',3),('sy-be','B','E','BE',4),('sy-bo','B','O','BO',5),
('sy-ca','C','A','CA',6),('sy-ci','C','I','CI',7),('sy-cu','C','U','CU',8),('sy-ce','C','E','CE',9),('sy-co','C','O','CO',10),
('sy-da','D','A','DA',11),('sy-di','D','I','DI',12),('sy-du','D','U','DU',13),('sy-de','D','E','DE',14),('sy-do','D','O','DO',15),
('sy-ma','M','A','MA',16),('sy-mi','M','I','MI',17),('sy-mu','M','U','MU',18),('sy-me','M','E','ME',19),('sy-mo','M','O','MO',20),
('sy-pa','P','A','PA',21),('sy-pi','P','I','PI',22),('sy-pu','P','U','PU',23),('sy-pe','P','E','PE',24),('sy-po','P','O','PO',25),
('sy-sa','S','A','SA',26),('sy-si','S','I','SI',27),('sy-su','S','U','SU',28),('sy-se','S','E','SE',29),('sy-so','S','O','SO',30);
INSERT INTO sentences (id,body,token_json,meaning,difficulty) VALUES
('sentence-bola','INI BOLA.','["INI","BOLA"]','Ini sebuah bola.',1),
('sentence-ibu','IBU MEMASAK.','["IBU","MEMASAK"]','Ibu sedang memasak.',1),
('sentence-susu','ADIK MINUM SUSU.','["ADIK","MINUM","SUSU"]','Adik minum susu.',2),
('sentence-buku','SAYA SUKA BUKU.','["SAYA","SUKA","BUKU"]','Saya suka membaca buku.',2);
INSERT INTO stories (id,title,summary,body_json,difficulty,status) VALUES
('story-mimi','Mimi si Kucing','Mimi bermain dengan bola merah.','["Mimi punya bola.","Bola Mimi berwarna merah.","Mimi bermain di taman.","Mimi senang sekali!"]',1,'published'),
('story-kebun','Kebun Ibu','Budi membantu ibu menyiram bunga.','["Ibu punya kebun.","Ada bunga dan kupu-kupu.","Budi membantu menyiram.","Bunga tumbuh dengan indah."]',2,'published'),
('story-kapal','Kapal Kertas','Rani membuat kapal dari kertas.','["Rani membuat kapal kertas.","Ia meletakkannya di atas air.","Kapal kecil itu berlayar pelan.","Rani tersenyum melihatnya."]',3,'published');
INSERT INTO story_questions (id,story_id,question,options_json,answer_key,sort_order) VALUES
('story-mimi-q1','story-mimi','Apa warna bola Mimi?','["Merah","Biru","Hijau"]','Merah',1),
('story-kebun-q1','story-kebun','Siapa yang menyiram bunga?','["Mimi","Budi","Ayah"]','Budi',1),
('story-kapal-q1','story-kapal','Dari apa kapal dibuat?','["Kayu","Kertas","Daun"]','Kertas',1);

INSERT INTO rewards (id,reward_type,title,description,points_required) VALUES
('star-1','sticker','Bintang Ceria','Untuk setiap usaha belajar.',1),('badge-1','badge','Penjelajah Huruf','Selesaikan tiga aktivitas huruf.',3),('badge-2','badge','Jago Menulis','Selesaikan tiga latihan menulis.',5);
INSERT INTO app_settings (setting_key,setting_value) VALUES
('free_child_profile_limit','1'),('premium_enabled','false'),('app_name','BacaRia');

-- ============================================================
--  DATABASE: sisdesa_kalasey
--  Sistem Informasi Desa Kalasey Satu, Kab. Minahasa
--  Jalankan file ini di phpMyAdmin atau MySQL CLI
-- ============================================================

CREATE DATABASE IF NOT EXISTS sisdesa_kalasey
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE sisdesa_kalasey;

-- ── TABEL ADMIN ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS admin (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  nama       VARCHAR(100)  NOT NULL,
  email      VARCHAR(100)  NOT NULL UNIQUE,
  password   VARCHAR(255)  NOT NULL,
  created_at TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);

-- Password default: admin123 (bcrypt hash)
INSERT INTO admin (nama, email, password) VALUES
('Solafide Dylan', 'admin@kalasey.id',
 '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lHHi');

-- ── TABEL PENDUDUK ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS penduduk (
  id                INT AUTO_INCREMENT PRIMARY KEY,
  nik               VARCHAR(16)   NOT NULL UNIQUE,
  nama              VARCHAR(100)  NOT NULL,
  tempat_lahir      VARCHAR(50),
  tanggal_lahir     DATE,
  gender            ENUM('L','P') NOT NULL,
  agama             VARCHAR(20),
  pekerjaan         VARCHAR(50),
  rt_rw             VARCHAR(10),
  alamat            TEXT,
  status_perkawinan ENUM('Belum Kawin','Kawin','Cerai Hidup','Cerai Mati') DEFAULT 'Belum Kawin',
  created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO penduduk (nik, nama, tempat_lahir, tanggal_lahir, gender, agama, pekerjaan, rt_rw, alamat, status_perkawinan) VALUES
('7107010203970001','Jonathan Mokoagow','Manado','1997-03-02','L','Kristen','Petani','01/01','Jl. Kalasey No. 1','Kawin'),
('7107016505980002','Maria Rumengan','Tomohon','1998-05-25','P','Kristen','Guru','01/01','Jl. Kalasey No. 2','Kawin'),
('7107011204990003','Benny Tulandi','Manado','1999-04-12','L','Kristen','Nelayan','02/01','Jl. Mandolang No. 5','Belum Kawin'),
('7107014508000004','Siska Warouw','Minahasa','2000-08-05','P','Kristen','Ibu Rumah Tangga','02/01','Jl. Mandolang No. 7','Kawin'),
('7107011001980005','Daniel Kalangi','Manado','1998-01-10','L','Kristen','PNS','01/02','Jl. Desa No. 3','Kawin');

-- ── TABEL BERITA ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS berita (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  judul     VARCHAR(255)  NOT NULL,
  isi       LONGTEXT      NOT NULL,
  kategori  VARCHAR(50),
  thumbnail VARCHAR(255),
  penulis   VARCHAR(100),
  status    ENUM('published','draft','arsip') DEFAULT 'draft',
  tanggal   DATETIME      DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO berita (judul, isi, kategori, thumbnail, penulis, status, tanggal) VALUES
('Pembagian BLT Dana Desa Tahap 2 2025','Pemerintah Desa Kalasey Satu resmi memulai pembagian BLT Dana Desa Tahap 2. Sebanyak 87 KPM akan mendapatkan bantuan Rp 300.000/bulan.','Pemerintahan','🌿','Admin','published',NOW()),
('Gotong Royong Perbaikan Jalan Desa RW 03','Warga desa bersama perangkat desa melaksanakan gotong royong perbaikan jalan di wilayah RW 03.','Infrastruktur','🏗','Admin','published',DATE_SUB(NOW(), INTERVAL 1 DAY)),
('Jadwal Posyandu Bulan Juni 2025','Posyandu balita dan lansia dijadwalkan setiap Selasa ketiga, mulai pukul 08:00 di Balai Desa.','Kesehatan','🏥','Admin','published',DATE_SUB(NOW(), INTERVAL 3 DAY)),
('Rekrutmen Perangkat Desa 2025','Desa Kalasey Satu membuka pendaftaran calon perangkat desa. Persyaratan: WNI, min. SMA/sederajat, usia 20-42 tahun.','Pengumuman','📢','Admin','draft',DATE_SUB(NOW(), INTERVAL 5 DAY));

-- ── TABEL WISATA ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS wisata (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  nama        VARCHAR(100)  NOT NULL,
  deskripsi   TEXT,
  kategori    VARCHAR(50),
  jam_buka    VARCHAR(50),
  harga_tiket VARCHAR(50),
  fasilitas   JSON,
  foto        VARCHAR(255),
  latitude    DECIMAL(10,7),
  longitude   DECIMAL(10,7),
  status      ENUM('aktif','draft') DEFAULT 'aktif',
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO wisata (nama, deskripsi, kategori, jam_buka, harga_tiket, fasilitas, foto, latitude, longitude, status) VALUES
('Pantai Kalasey','Pantai indah dengan pasir putih dan pemandangan laut yang menakjubkan di pesisir Minahasa.','Alam & Bahari','08:00 - 18:00','Rp 10.000/orang','["Toilet","Parkir","Warung","Spot Foto"]','🌊',1.4500000,124.8000000,'aktif'),
('Kebun Cengkeh Panorama','Kebun cengkeh dengan pemandangan indah dan udara segar khas pegunungan Minahasa.','Agrowisata','07:00 - 17:00','Rp 5.000/orang','["Toilet","Parkir","Gazebo"]','🌿',1.4520000,124.8050000,'aktif'),
('Situs Waruga Kalasey','Situs purbakala berisi kuburan batu leluhur Minahasa yang bernilai sejarah dan budaya tinggi.','Budaya & Sejarah','08:00 - 17:00','Gratis','["Toilet","Parkir","Pemandu"]','🏺',1.4480000,124.7950000,'aktif');

-- ── TABEL KONSULTASI ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS konsultasi (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  nama          VARCHAR(100) NOT NULL,
  telepon       VARCHAR(20),
  email         VARCHAR(100),
  kategori      VARCHAR(50),
  rt_rw         VARCHAR(10),
  pesan         TEXT         NOT NULL,
  balasan       TEXT,
  status        ENUM('pending','selesai') DEFAULT 'pending',
  tanggal       DATETIME     DEFAULT CURRENT_TIMESTAMP,
  tanggal_balas DATETIME
);

INSERT INTO konsultasi (nama, telepon, email, kategori, rt_rw, pesan, status, tanggal) VALUES
('Joko Mokoagow','08123456789','joko@email.com','Administrasi Kependudukan','01/01','Kapan pengurusan KTP baru bisa dilakukan? Apa persyaratannya?','pending',NOW()),
('Sari Rumengan','08234567890',NULL,'Administrasi Kependudukan','01/01','Permohonan surat domisili untuk keperluan kuliah.','pending',DATE_SUB(NOW(), INTERVAL 1 HOUR));

-- ── TABEL ANGGARAN ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS anggaran (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  bidang     VARCHAR(100) NOT NULL,
  pagu       BIGINT       NOT NULL DEFAULT 0,
  realisasi  BIGINT       NOT NULL DEFAULT 0,
  tahun      YEAR         NOT NULL,
  created_at TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO anggaran (bidang, pagu, realisasi, tahun) VALUES
('Infrastruktur & Tata Ruang',    400000000, 288000000, 2025),
('Pemberdayaan Masyarakat',       250000000, 145000000, 2025),
('Kesehatan Masyarakat',          200000000,  90000000, 2025),
('Pendidikan & Budaya',           180000000,  68000000, 2025),
('Pemerintahan Desa',             120000000,  98000000, 2025),
('Ketahanan Pangan',               50000000,  67000000, 2025);

-- ── TABEL PENGATURAN ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS pengaturan (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  nama_desa       VARCHAR(100),
  kecamatan       VARCHAR(100),
  kabupaten       VARCHAR(100),
  provinsi        VARCHAR(100),
  kode_pos        VARCHAR(10),
  telepon         VARCHAR(20),
  email           VARCHAR(100),
  nama_kepala     VARCHAR(100),
  nik_kepala      VARCHAR(16),
  periode_jabatan VARCHAR(20),
  logo            VARCHAR(255),
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO pengaturan (nama_desa, kecamatan, kabupaten, provinsi, kode_pos, telepon, email, nama_kepala, nik_kepala, periode_jabatan) VALUES
('Kalasey Satu','Mandolang','Minahasa','Sulawesi Utara','95373','0431-8888-999','info@kalasey.id','Petrus Mokoagow, S.Sos','710701000001','2022 - 2028');

-- ── SELESAI ─────────────────────────────────────────────────
SELECT '✅ Database sisdesa_kalasey berhasil dibuat!' AS status;

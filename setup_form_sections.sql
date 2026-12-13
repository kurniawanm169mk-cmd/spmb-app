-- 1. Tambah kolom section pada tabel form_config
ALTER TABLE form_config
ADD COLUMN IF NOT EXISTS section TEXT DEFAULT 'Data Siswa';

-- 2. Bersihkan field lama (opsional, hapus baris DELETE jika ingin mempertahankan field lama)
-- DELETE FROM form_config;

-- 3. Insert field Data Siswa, Data Ayah Kandung, dan Data Ibu Kandung
INSERT INTO form_config (field_name, field_label, field_type, is_required, order_index, section) VALUES
-- DATA SISWA
('nama_siswa', 'Nama Lengkap Siswa', 'text', true, 1, 'Data Siswa'),
('ttl_siswa', 'Tempat, Tanggal Lahir', 'text', true, 2, 'Data Siswa'),
('nisn', 'NISN', 'text', true, 3, 'Data Siswa'),
('alamat_siswa', 'Alamat', 'textarea', true, 4, 'Data Siswa'),
('email_siswa', 'Email', 'text', false, 5, 'Data Siswa'),
('nik_siswa', 'NIK', 'text', true, 6, 'Data Siswa'),
('no_kk', 'No KK', 'text', true, 7, 'Data Siswa'),
('anak_ke', 'Anak ke -', 'number', true, 8, 'Data Siswa'),
('berat_badan', 'Berat Badan (kg)', 'number', false, 9, 'Data Siswa'),
('tinggi_badan', 'Tinggi Badan (cm)', 'number', false, 10, 'Data Siswa'),
('lingkar_kepala', 'Lingkar Kepala (cm)', 'number', false, 11, 'Data Siswa'),
('jarak_sekolah', 'Jarak Rumah ke Sekolah (km)', 'text', false, 12, 'Data Siswa'),
('berkebutuhan_khusus', 'Berkebutuhan Khusus (Ya / Tidak)', 'text', true, 13, 'Data Siswa'),
('keluarga_mampu', 'Kategori Keluarga Mampu (Ya / Tidak)', 'text', true, 14, 'Data Siswa'),
('bantuan_sosial', 'Terima KIP/PIP/KPS/PKH atau Bantuan Sosial Lainnya', 'text', false, 15, 'Data Siswa'),

-- DATA AYAH KANDUNG
('nama_ayah', 'Nama Ayah', 'text', true, 16, 'Data Ayah Kandung'),
('ttl_ayah', 'Tempat, Tanggal Lahir Ayah', 'text', false, 17, 'Data Ayah Kandung'),
('pekerjaan_ayah', 'Pekerjaan Ayah', 'text', true, 18, 'Data Ayah Kandung'),
('penghasilan_ayah', 'Penghasilan per Bulan Ayah', 'text', false, 19, 'Data Ayah Kandung'),
('hp_ayah', 'No. HP Ayah', 'text', true, 20, 'Data Ayah Kandung'),
('nik_ayah', 'NIK Ayah', 'text', false, 21, 'Data Ayah Kandung'),
('email_ayah', 'Email Ayah', 'text', false, 22, 'Data Ayah Kandung'),
('pendidikan_ayah', 'Pendidikan Terakhir Ayah', 'text', false, 23, 'Data Ayah Kandung'),

-- DATA IBU KANDUNG
('nama_ibu', 'Nama Ibu', 'text', true, 24, 'Data Ibu Kandung'),
('ttl_ibu', 'Tempat, Tanggal Lahir Ibu', 'text', false, 25, 'Data Ibu Kandung'),
('pekerjaan_ibu', 'Pekerjaan Ibu', 'text', true, 26, 'Data Ibu Kandung'),
('penghasilan_ibu', 'Penghasilan per Bulan Ibu', 'text', false, 27, 'Data Ibu Kandung'),
('hp_ibu', 'No. HP Ibu', 'text', true, 28, 'Data Ibu Kandung'),
('nik_ibu', 'NIK Ibu', 'text', false, 29, 'Data Ibu Kandung'),
('email_ibu', 'Email Ibu', 'text', false, 30, 'Data Ibu Kandung'),
('pendidikan_ibu', 'Pendidikan Terakhir Ibu', 'text', false, 31, 'Data Ibu Kandung');

-- 1. Hapus field alamat lama yang double (jika ada)
DELETE FROM form_config WHERE field_name IN ('address', 'alamat') AND field_name != 'alamat_siswa';

-- 2. Pastikan Jenis Kelamin ada dan berupa pilihan
INSERT INTO form_config (field_name, field_label, field_type, is_required, order_index, section, options)
VALUES ('jenis_kelamin', 'Jenis Kelamin', 'select', true, 2, 'Data Siswa', '["Laki-laki", "Perempuan"]'::jsonb)
ON CONFLICT (field_name) DO UPDATE SET
  field_type = 'select',
  options = '["Laki-laki", "Perempuan"]'::jsonb,
  section = 'Data Siswa';

-- 3. Jarak rumah ke sekolah -> angka
UPDATE form_config
SET field_type = 'number', field_label = 'Jarak Rumah ke Sekolah (km)'
WHERE field_name = 'jarak_sekolah';

-- 4. Berkebutuhan khusus -> pilihan Ya / Tidak
UPDATE form_config
SET field_type = 'select',
    field_label = 'Berkebutuhan Khusus',
    options = '["Tidak", "Ya"]'::jsonb
WHERE field_name = 'berkebutuhan_khusus';

-- 5. Kategori keluarga -> pilihan
UPDATE form_config
SET field_type = 'select',
    field_label = 'Kategori Keluarga',
    options = '["Mampu", "Kurang Mampu"]'::jsonb
WHERE field_name = 'keluarga_mampu';

-- 6. Penghasilan per bulan Ayah -> rentang
UPDATE form_config
SET field_type = 'select',
    options = '["< Rp 1.000.000", "Rp 1.000.000 - Rp 3.000.000", "Rp 3.000.000 - Rp 5.000.000", "> Rp 5.000.000"]'::jsonb
WHERE field_name = 'penghasilan_ayah';

-- Tambah kolom pengaturan berkas di formulir pendaftaran awal
ALTER TABLE school_settings
ADD COLUMN IF NOT EXISTS reg_doc_label TEXT DEFAULT 'Surat Keterangan Aktif / Kartu Pelajar',
ADD COLUMN IF NOT EXISTS reg_doc_accept TEXT DEFAULT 'image/*,.pdf';

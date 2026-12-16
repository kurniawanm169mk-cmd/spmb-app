
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { PDFDocument } from 'pdf-lib';
import { supabase } from '../lib/supabase';

// Helper to fetch file as ArrayBuffer
async function fetchFile(url) {
    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Network response was not ok');
        return await response.arrayBuffer();
    } catch (error) {
        console.error('Error fetching file:', url, error);
        return null;
    }
}

// Generate Single Student PDF
export async function generateStudentPDF(student) {
    // 1. Create Base PDF (Form Data)
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const fd = student.form_data || {};

    // Kop Surat Resmi
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(15, 23, 42);
    doc.text('YAYASAN IBNU SINA KABUPATEN NUNUKAN', pageWidth / 2, 15, { align: 'center' });

    doc.setFontSize(12);
    doc.text('Sekolah Menengah Pertama Islam Terpadu Ibnu Sina Nunukan', pageWidth / 2, 21, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text('Jl. Pattimura RT 02 RW 01 Selisun, Nunukan Selatan, Kabupaten Nunukan.', pageWidth / 2, 26, { align: 'center' });

    doc.setTextColor(29, 78, 216);
    doc.text('E-mail : smpitibnusinanunukan@gmail.com', pageWidth / 2, 30.5, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text('Terakreditasi B', pageWidth / 2, 35, { align: 'center' });

    doc.setFontSize(8.5);
    doc.text('NSS : 20.2.16.08.04.009', 14, 40);
    doc.text('NPSN : 69725854', pageWidth - 14, 40, { align: 'right' });

    doc.setDrawColor(100, 116, 139);
    doc.setLineWidth(0.6);
    doc.line(14, 42.5, pageWidth - 14, 42.5);

    // Judul Formulir
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(27, 54, 93);
    doc.text('FORMULIR BIODATA PESERTA DIDIK BARU', pageWidth / 2, 50, { align: 'center' });

    const tableTheme = {
        theme: 'grid',
        headStyles: { fillColor: [27, 54, 93], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8.5, halign: 'left' },
        bodyStyles: { fontSize: 8.5, textColor: [30, 41, 59], cellPadding: 2.2 },
        alternateRowStyles: { fillColor: [248, 250, 252] },
        columnStyles: {
            0: { cellWidth: 62 },
            1: { cellWidth: 6, halign: 'center' },
            2: { cellWidth: 'auto' }
        },
        margin: { left: 14, right: 14 }
    };

    // A. DATA SISWA
    const ttlSiswa = fd.ttl_siswa || fd.tempat_tanggal_lahir || (fd.birth_place && fd.birth_date ? `${fd.birth_place}, ${fd.birth_date}` : fd.birth_place || fd.birth_date) || '-';
    const jenisKelamin = fd.jenis_kelamin || fd.gender || fd.jk || '-';

    const dataSiswa = [
        ['Nama Lengkap', ':', fd.nama_siswa || fd.full_name || student.profiles?.full_name || '-'],
        ['Tempat, Tanggal Lahir', ':', ttlSiswa],
        ['Jenis Kelamin', ':', jenisKelamin],
        ['NISN', ':', fd.nisn || '-'],
        ['Alamat Lengkap', ':', fd.alamat_siswa || fd.address || fd.alamat || '-'],
        ['Email', ':', fd.email_siswa || student.profiles?.email || '-'],
        ['NIK', ':', fd.nik_siswa || '-'],
        ['No. Kartu Keluarga (KK)', ':', fd.no_kk || '-'],
        ['Anak ke-', ':', fd.anak_ke ? `${fd.anak_ke}` : '-'],
        ['Berat Badan', ':', fd.berat_badan ? `${fd.berat_badan} kg` : '-'],
        ['Tinggi Badan', ':', fd.tinggi_badan ? `${fd.tinggi_badan} cm` : '-'],
        ['Lingkar Kepala', ':', fd.lingkar_kepala ? `${fd.lingkar_kepala} cm` : '-'],
        ['Jarak Rumah ke Sekolah', ':', fd.jarak_sekolah ? `${fd.jarak_sekolah} km` : '-'],
        ['Berkebutuhan Khusus', ':', fd.berkebutuhan_khusus || '-'],
        ['Kategori Keluarga Mampu', ':', fd.keluarga_mampu || '-'],
        ['Terima KIP/PIP/KPS/PKH/Bansos', ':', fd.bantuan_sosial || '-'],
        ['Program / Jalur', ':', `${student.boarding_type || 'Fullday'} (${student.registration_method || 'Online'})`]
    ];

    autoTable(doc, {
        ...tableTheme,
        startY: 55,
        head: [['A. DATA SISWA', '', '']],
        body: dataSiswa
    });

    // B. DATA AYAH KANDUNG
    const dataAyah = [
        ['Nama Ayah Kandung', ':', fd.nama_ayah || fd.father_name || '-'],
        ['Tempat, Tanggal Lahir', ':', fd.ttl_ayah || fd.tempat_tanggal_lahir_ayah || '-'],
        ['Pekerjaan', ':', fd.pekerjaan_ayah || '-'],
        ['Penghasilan per Bulan', ':', fd.penghasilan_ayah || '-'],
        ['No. HP / WhatsApp Ayah', ':', fd.hp_ayah || fd.parent_phone || '-'],
        ['NIK Ayah', ':', fd.nik_ayah || '-'],
        ['Email Ayah', ':', fd.email_ayah || '-'],
        ['Pendidikan Terakhir', ':', fd.pendidikan_ayah || '-']
    ];

    autoTable(doc, {
        ...tableTheme,
        startY: doc.lastAutoTable.finalY + 6,
        head: [['B. DATA AYAH KANDUNG', '', '']],
        body: dataAyah
    });

    // C. DATA IBU KANDUNG
    const dataIbu = [
        ['Nama Ibu Kandung', ':', fd.nama_ibu || fd.mother_name || '-'],
        ['Tempat, Tanggal Lahir', ':', fd.ttl_ibu || fd.tempat_tanggal_lahir_ibu || '-'],
        ['Pekerjaan', ':', fd.pekerjaan_ibu || '-'],
        ['Penghasilan per Bulan', ':', fd.penghasilan_ibu || '-'],
        ['No. HP / WhatsApp Ibu', ':', fd.hp_ibu || '-'],
        ['NIK Ibu', ':', fd.nik_ibu || '-'],
        ['Email Ibu', ':', fd.email_ibu || '-'],
        ['Pendidikan Terakhir', ':', fd.pendidikan_ibu || '-']
    ];

    autoTable(doc, {
        ...tableTheme,
        startY: doc.lastAutoTable.finalY + 6,
        head: [['C. DATA IBU KANDUNG', '', '']],
        body: dataIbu
    });

    // 2. Prepare for Merging
    const pdfDoc = await PDFDocument.create();

    // Copy all JS PDF pages (Form Data)
    const formPdfBytes = doc.output('arraybuffer');
    const formPdf = await PDFDocument.load(formPdfBytes);
    const copiedPages = await pdfDoc.copyPages(formPdf, formPdf.getPageIndices());
    copiedPages.forEach((p) => pdfDoc.addPage(p));

    // 3. Process Payment Proof
    if (student.payment_proof_url) {
        try {
            const { data } = await supabase.storage.from('payment_proofs').createSignedUrl(student.payment_proof_url, 3600);
            if (data?.signedUrl) {
                const imgBuffer = await fetchFile(data.signedUrl);
                if (imgBuffer) {
                    const isPng = student.payment_proof_url.toLowerCase().endsWith('.png');
                    const image = isPng ? await pdfDoc.embedPng(imgBuffer) : await pdfDoc.embedJpg(imgBuffer);

                    const page = pdfDoc.addPage();
                    const { width, height } = image.scaleToFit(page.getWidth() - 40, page.getHeight() - 100);

                    page.drawText('Bukti Pembayaran', { x: 20, y: page.getHeight() - 40, size: 16 });
                    page.drawImage(image, {
                        x: 20,
                        y: page.getHeight() - 50 - height,
                        width,
                        height,
                    });
                }
            }
        } catch (err) {
            console.error('Error adding payment proof:', err);
        }
    }

    // 4. Process Documents
    if (student.documents && student.documents.length > 0) {
        for (const doc of student.documents) {
            try {
                const { data } = await supabase.storage.from('private-docs').createSignedUrl(doc.file_url, 3600);
                if (data?.signedUrl) {
                    const docBuffer = await fetchFile(data.signedUrl);
                    if (docBuffer) {
                        if (doc.file_url.toLowerCase().endsWith('.pdf')) {
                            // Merge PDF
                            const loadedDoc = await PDFDocument.load(docBuffer);
                            const copiedPages = await pdfDoc.copyPages(loadedDoc, loadedDoc.getPageIndices());
                            copiedPages.forEach((page) => pdfDoc.addPage(page));
                        } else {
                            // Embed Image
                            const isPng = doc.file_url.toLowerCase().endsWith('.png');
                            const image = isPng ? await pdfDoc.embedPng(docBuffer) : await pdfDoc.embedJpg(docBuffer);

                            const page = pdfDoc.addPage();
                            const { width, height } = image.scaleToFit(page.getWidth() - 40, page.getHeight() - 100);

                            page.drawText(`Dokumen: ${doc.document_type} `, { x: 20, y: page.getHeight() - 40, size: 16 });
                            page.drawImage(image, {
                                x: 20,
                                y: page.getHeight() - 50 - height,
                                width,
                                height,
                            });
                        }
                    }
                }
            } catch (err) {
                console.error(`Error adding doc ${doc.document_type}: `, err);
            }
        }
    }

    // 5. Save
    const pdfBytes = await pdfDoc.save();
    return new Blob([pdfBytes], { type: 'application/pdf' });
}

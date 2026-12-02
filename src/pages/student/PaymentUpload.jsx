import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Upload, Check, Image as ImageIcon } from 'lucide-react';
import { toast } from 'sonner';

export default function PaymentUpload({ registration, settings, onUpdate }) {
    const [file, setFile] = useState(null);
    const [localPreview, setLocalPreview] = useState(null);
    const [uploadedUrl, setUploadedUrl] = useState(null);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        if (!file) {
            setLocalPreview(null);
            return;
        }
        const objectUrl = URL.createObjectURL(file);
        setLocalPreview(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [file]);

    useEffect(() => {
        const fetchUploadedProof = async () => {
            if (!registration?.payment_proof_url) {
                setUploadedUrl(null);
                return;
            }
            const { data: dataPrivate } = await supabase.storage
                .from('private-docs')
                .createSignedUrl(registration.payment_proof_url, 3600);
            if (dataPrivate?.signedUrl) {
                setUploadedUrl(dataPrivate.signedUrl);
                return;
            }
            const { data: dataLegacy } = await supabase.storage
                .from('payment_proofs')
                .createSignedUrl(registration.payment_proof_url, 3600);
            if (dataLegacy?.signedUrl) {
                setUploadedUrl(dataLegacy.signedUrl);
            }
        };
        fetchUploadedProof();
    }, [registration?.payment_proof_url]);

    // Format currency
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount || 0);
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleUpload = async () => {
        if (!file) return;
        setUploading(true);

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('User not found');

            const fileExt = file.name.split('.').pop();
            const fileName = `${user.id}/${registration.id}_payment_proof.${fileExt}`;
            const filePath = fileName;

            // Upload to Supabase Storage
            const { error: uploadError } = await supabase.storage
                .from('private-docs') // Ensure this bucket exists!
                .upload(filePath, file, { upsert: true });

            if (uploadError) throw uploadError;

            // Update registration status
            const { error: updateError } = await supabase
                .from('registrations')
                .update({
                    payment_proof_url: filePath,
                    status: 'payment_submitted',
                    payment_submitted_at: new Date().toISOString()
                })
                .eq('id', registration.id);

            if (updateError) throw updateError;

            toast.success('Bukti pembayaran berhasil diupload!');
            onUpdate(); // Refresh dashboard
        } catch (error) {
            console.error('Error uploading payment:', error);
            alert('Gagal mengupload bukti pembayaran: ' + error.message);
        } finally {
            setUploading(false);
        }
    };

    if (registration.status !== 'registered' && registration.status !== 'payment_submitted') {
        return (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
                <Check size={48} color="var(--success)" style={{ margin: '0 auto 1rem' }} />
                <h3>Pembayaran Selesai</h3>
                <p>Bukti pembayaran anda sudah diterima/diverifikasi.</p>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: '500px', margin: '0 auto' }}>
            <h2 style={{ marginBottom: '1rem' }}>Upload Bukti Pembayaran</h2>
            <div style={{ marginBottom: '1.5rem', padding: '1rem', backgroundColor: '#f8fafc', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Silahkan transfer pembayaran pendaftaran ke:</p>
                <div style={{ fontWeight: 'bold', fontSize: '1.1rem', marginBottom: '0.25rem' }}>
                    {settings?.bank_name || 'Bank ...'} - {settings?.bank_account_number || '...'}
                </div>
                <div style={{ fontWeight: '500', marginBottom: '0.75rem' }}>
                    a.n {settings?.bank_account_holder || '...'}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)' }}>
                    <span>Nominal:</span>
                    <span style={{ fontWeight: 'bold', color: 'var(--primary-color)', fontSize: '1.2rem' }}>
                        {formatCurrency(settings?.registration_fee || 0)}
                    </span>
                </div>
            </div>

            <div style={{ border: '2px dashed var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '2rem', textAlign: 'center', marginBottom: '1.5rem' }}>
                <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                    id="payment-upload"
                />
                <label htmlFor="payment-upload" style={{ cursor: 'pointer', display: 'block' }}>
                    <Upload size={32} style={{ color: 'var(--primary-color)', marginBottom: '0.5rem' }} />
                    <p style={{ fontWeight: 500 }}>
                        {file ? file.name : (uploadedUrl ? 'Klik untuk mengganti file bukti pembayaran' : 'Klik untuk memilih file')}
                    </p>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>JPG, PNG (Max 2MB)</p>
                </label>

                {(localPreview || uploadedUrl) && (
                    <div style={{ marginTop: '1.25rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border-color)' }}>
                        <p style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.75rem', color: localPreview ? 'var(--primary-color)' : 'var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
                            <ImageIcon size={16} />
                            {localPreview ? 'Preview File yang Akan Dikirim:' : 'Bukti Pembayaran Sudah Terupload:'}
                        </p>
                        <img
                            src={localPreview || uploadedUrl}
                            alt="Preview Bukti Pembayaran"
                            style={{ maxWidth: '100%', maxHeight: '300px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', objectFit: 'contain', margin: '0 auto', display: 'block' }}
                        />
                    </div>
                )}
            </div>

            <button
                onClick={handleUpload}
                disabled={!file || uploading}
                className="btn btn-primary"
                style={{ width: '100%' }}
            >
                {uploading ? 'Mengupload...' : 'Kirim Bukti Pembayaran'}
            </button>
        </div>
    );
}

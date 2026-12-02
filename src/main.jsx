import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import './typography-cta.css';

import { Toaster } from 'sonner';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError() {
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        console.error('App ErrorBoundary caught:', error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem', textAlign: 'center' }}>
                    <div className="card" style={{ maxWidth: '400px', width: '100%' }}>
                        <h2 style={{ marginBottom: '0.5rem', color: 'var(--primary-color)' }}>Terjadi Kendala Tampilan</h2>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem', fontSize: '0.95rem' }}>
                            Halaman gagal dimuat (biasanya karena cache browser atau koneksi tidak stabil).
                        </p>
                        <button
                            onClick={() => window.location.reload()}
                            className="btn btn-primary"
                            style={{ width: '100%' }}
                        >
                            Muat Ulang Halaman
                        </button>
                    </div>
                </div>
            );
        }
        return this.props.children;
    }
}

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <ErrorBoundary>
            <Toaster position="top-center" richColors />
            <App />
        </ErrorBoundary>
    </React.StrictMode>,
);

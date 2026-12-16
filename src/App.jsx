import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { supabase } from './lib/supabase';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import StudentDashboard from './pages/student/StudentDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';

const ProtectedRoute = ({ children, role }) => {
    const { user, profile, loading } = useAuth();

    if (loading) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Memuat...</div>;
    if (!user) return <Navigate to="/login" />;

    if (role === 'admin') {
        if (!profile) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Memuat Profil...</div>;
        if (profile?.role !== 'admin') return <Navigate to="/" />;
    }
    if (role === 'student' && profile?.role === 'admin') return <Navigate to="/admin" />;

    return children;
};

function App() {
    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const { data } = await supabase.from('school_settings').select('*').maybeSingle();
                if (data) {
                    const root = document.documentElement;

                    // Update Favicon
                    if (data.logo_url) {
                        const link = document.querySelector("link[rel~='icon']") || document.createElement('link');
                        link.type = 'image/png';
                        link.rel = 'icon';
                        link.href = data.logo_url;
                        document.getElementsByTagName('head')[0].appendChild(link);
                    }

                    // Update Font Family
                    if (data.font_family) {
                        root.style.setProperty('--font-primary', `'${data.font_family}', sans-serif`);

                        // Dynamically load Google Font
                        const fontName = data.font_family.replace(/\s+/g, '+');
                        const linkId = 'dynamic-font-link';
                        let link = document.getElementById(linkId);

                        if (!link) {
                            link = document.createElement('link');
                            link.id = linkId;
                            link.rel = 'stylesheet';
                            document.head.appendChild(link);
                        }

                        link.href = `https://fonts.googleapis.com/css2?family=${fontName}:wght@300;400;500;600;700&display=swap`;
                    }

                    // Update Border Radius
                    if (data.border_radius) {
                        root.style.setProperty('--radius-global', data.border_radius);
                    }

                    // Typography - Header Title
                    if (data.header_title_size_pc) root.style.setProperty('--header-title-size-pc', data.header_title_size_pc);
                    if (data.header_title_size_mobile) root.style.setProperty('--header-title-size-mobile', data.header_title_size_mobile);

                    // Typography - Hero Title
                    if (data.hero_title_size_pc) root.style.setProperty('--hero-title-size-pc', data.hero_title_size_pc);
                    if (data.hero_title_size_mobile) root.style.setProperty('--hero-title-size-mobile', data.hero_title_size_mobile);
                    if (data.hero_title_spacing_pc) root.style.setProperty('--hero-title-spacing-pc', data.hero_title_spacing_pc);
                    if (data.hero_title_spacing_mobile) root.style.setProperty('--hero-title-spacing-mobile', data.hero_title_spacing_mobile);

                    // Typography - Schedule
                    if (data.schedule_size_pc) root.style.setProperty('--schedule-size-pc', data.schedule_size_pc);
                    if (data.schedule_size_mobile) root.style.setProperty('--schedule-size-mobile', data.schedule_size_mobile);
                    if (data.schedule_spacing_pc) root.style.setProperty('--schedule-spacing-pc', data.schedule_spacing_pc);
                    if (data.schedule_spacing_mobile) root.style.setProperty('--schedule-spacing-mobile', data.schedule_spacing_mobile);

                    // Typography - CTA Title
                    if (data.cta_title_size_pc) root.style.setProperty('--cta-title-size-pc', data.cta_title_size_pc);
                    if (data.cta_title_size_mobile) root.style.setProperty('--cta-title-size-mobile', data.cta_title_size_mobile);
                    if (data.cta_title_spacing_pc) root.style.setProperty('--cta-title-spacing-pc', data.cta_title_spacing_pc);
                    if (data.cta_title_spacing_mobile) root.style.setProperty('--cta-title-spacing-mobile', data.cta_title_spacing_mobile);

                    // CTA Title Styles
                    root.style.setProperty('--cta-title-weight', data.cta_title_bold ? 'bold' : 'normal');
                    root.style.setProperty('--cta-title-style', data.cta_title_italic ? 'italic' : 'normal');
                    root.style.setProperty('--cta-title-decoration', data.cta_title_underline ? 'underline' : 'none');

                    // Typography - CTA Description
                    if (data.cta_description_size_pc) root.style.setProperty('--cta-desc-size-pc', data.cta_description_size_pc);
                    if (data.cta_description_size_mobile) root.style.setProperty('--cta-desc-size-mobile', data.cta_description_size_mobile);

                    // CTA Section
                    if (data.cta_image_url) {
                        root.style.setProperty('--cta-bg-image', `url('${data.cta_image_url}')`);
                    } else {
                        root.style.setProperty('--cta-bg-image', 'none');
                    }
                    if (data.cta_overlay_opacity !== undefined && data.cta_overlay_opacity !== null) {
                        const opacity = parseInt(data.cta_overlay_opacity) / 100;
                        root.style.setProperty('--cta-overlay-opacity', opacity);
                    }
                }
            } catch (error) {
                console.error('Error fetching settings:', error);
            }
        };
        fetchSettings();
    }, []);

    return (
        <AuthProvider>
            <Router>
                <Routes>
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/admin/login" element={<AdminLoginPage />} />

                    <Route path="/student/*" element={
                        <ProtectedRoute role="student">
                            <StudentDashboard />
                        </ProtectedRoute>
                    } />

                    <Route path="/admin/*" element={
                        <ProtectedRoute role="admin">
                            <AdminDashboard />
                        </ProtectedRoute>
                    } />
                </Routes>
            </Router>
        </AuthProvider>
    );
}

export default App;

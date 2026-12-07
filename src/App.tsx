import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { EventDataProvider } from './context/EventDataContext';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { LandingPage } from './pages/LandingPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (pathname === '/' || pathname === '/admin') {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [pathname]);
  return null;
}

function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <EventDataProvider>
        <AdminAuthProvider>
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
              <Route
                path="/"
                element={
                  <PublicLayout>
                    <LandingPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/about"
                element={
                  <PublicLayout>
                    <LandingPage initialSection="tentang" />
                  </PublicLayout>
                }
              />
              <Route
                path="/speakers"
                element={
                  <PublicLayout>
                    <LandingPage initialSection="pembicara" />
                  </PublicLayout>
                }
              />
              <Route
                path="/agenda"
                element={
                  <PublicLayout>
                    <LandingPage initialSection="agenda" />
                  </PublicLayout>
                }
              />
              <Route
                path="/exhibition"
                element={
                  <PublicLayout>
                    <LandingPage initialSection="pameran" />
                  </PublicLayout>
                }
              />
              <Route
                path="/register"
                element={
                  <PublicLayout>
                    <LandingPage initialSection="daftar" />
                  </PublicLayout>
                }
              />
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AdminAuthProvider>
      </EventDataProvider>
    </LanguageProvider>
  );
}

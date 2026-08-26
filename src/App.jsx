import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate, Link } from 'react-router-dom';
import Lenis from 'lenis';
import { AnimatePresence } from 'framer-motion';
import Navbar from './components/Layout/Navbar';
import Footer from './components/Layout/Footer';
import Home from './pages/Home';
import About from './pages/About';
import Academics from './pages/Academics';
import Admission from './pages/Admission';
import AdmissionHub from './pages/AdmissionHub';
import Faculty from './pages/Faculty';
import Placement from './pages/Placement';
import Contact from './pages/Contact';
import DynamicPage from './pages/DynamicPage';
import Research from './pages/Research';
import IQAC from './pages/IQAC';
import Committees from './pages/Committees';
import Infrastructure from './pages/Infrastructure';
import Library from './pages/Library';
import HealthFacilities from './pages/HealthFacilities';
import NSS from './pages/NSS';
import IIC from './pages/IIC';
import Gallery from './pages/Gallery';
import Feedback from './pages/Feedback';
import Alumni from './pages/Alumni';
import News from './pages/News';
import StudyInIndia from './pages/StudyInIndia';
import Admin from './pages/Admin';
import { HiChevronRight } from 'react-icons/hi';
import { useState } from 'react';
import { ThemeProvider } from './contexts/ThemeContext';
import { initErrorLogger } from './utils/ErrorLogger';
import ErrorBoundary from './components/UI/ErrorBoundary';
import FloatingBackground from './components/UI/FloatingBackground';
import RouteTransition from './components/UI/RouteTransition';
import GlobalPopup from './components/UI/GlobalPopup';

// Initialize global Javascript/Promise crash logger once on load
initErrorLogger();

// Global fetch interceptor to append CSRF token and credentials to requests
const originalFetch = window.fetch;
window.fetch = async function (url, options = {}) {
  options.credentials = options.credentials || 'include';
  const method = (options.method || 'GET').toUpperCase();
  if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(method)) {
    const token = window.csrfToken || sessionStorage.getItem('csrf_token') || '';
    if (token) {
      options.headers = {
        ...options.headers,
        'X-CSRF-Token': token
      };
    }
  }
  return originalFetch(url, options);
};

// Scroll to top helper on route change
function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const element = document.querySelector(hash);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

function AppRoutes() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  if (isAdmin) {
    return (
      <Routes>
        <Route path="/admin/*" element={<Admin />} />
      </Routes>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <FloatingBackground />
      <GlobalPopup />
      <Navbar />
      {/* Main Content Area */}
      <main className="flex-grow pt-24">
        <RouteTransition>
          <Routes>
            <Route path="/" element={<Home />} />
            
            {/* About subroutes */}
            <Route path="/about" element={<Navigate to="/about/vision-mission" replace />} />
            <Route path="/about/:tab" element={<About />} />
            
            {/* Academics subroutes */}
            <Route path="/academics" element={<Navigate to="/academics/programs" replace />} />
            <Route path="/academics/:tab" element={<Academics />} />
            
            <Route path="/admission" element={<Admission />} />
            <Route path="/admission-hub" element={<AdmissionHub />} />
            <Route path="/faculty" element={<Navigate to="/academics/faculty" replace />} />
            <Route path="/placement" element={<Placement />} />
            
            {/* Research subroutes */}
            <Route path="/research" element={<Navigate to="/research/rd-cell" replace />} />
            <Route path="/research/iic" element={<IIC />} />
            <Route path="/research/:tab" element={<Research />} />
            
            {/* IQAC and NIRF */}
            <Route path="/iqac" element={<Navigate to="/iqac/iqac" replace />} />
            <Route path="/iqac/:tab" element={<IQAC />} />
            <Route path="/nirf" element={<IQAC />} />
            
            {/* Committees */}
            <Route path="/committees" element={<Navigate to="/committees/anti-ragging" replace />} />
            <Route path="/committees/health-facilities" element={<HealthFacilities />} />
            <Route path="/committees/:tab" element={<Committees />} />
            <Route path="/nss" element={<NSS />} />
            <Route path="/health-facilities" element={<HealthFacilities />} />
            
            {/* Infrastructure */}
            <Route path="/infrastructure" element={<Navigate to="/infrastructure/hostels" replace />} />
            <Route path="/infrastructure/library" element={<Library />} />
            <Route path="/infrastructure/:tab" element={<Infrastructure />} />
            
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/feedback" element={<Feedback />} />
            <Route path="/alumni" element={<Alumni />} />
            
            <Route path="/news" element={<News />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/study-in-india" element={<StudyInIndia />} />
            {/* Dynamic User Created Pages & Catch-all Fallback */}
            <Route path="*" element={<DynamicPage />} />
          </Routes>
        </RouteTransition>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  // One-time reload on first session entry, and set up client deterrents
  useEffect(() => {
    if (!sessionStorage.getItem('first_session_reloaded')) {
      sessionStorage.setItem('first_session_reloaded', 'true');
      window.location.reload();
    }

    // Client-side inspection deterrents (casual protection only)
    const handleContextMenu = (e) => {
      // Allow context menu only if not on sensitive panels (or globally for deterrent)
      e.preventDefault();
    };

    const handleKeyDown = (e) => {
      // Block F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+Shift+C, Ctrl+U
      if (
        e.key === 'F12' ||
        (e.ctrlKey && e.shiftKey && ['I', 'J', 'C'].includes(e.key.toUpperCase())) ||
        (e.ctrlKey && e.key.toUpperCase() === 'U') ||
        (e.ctrlKey && e.key.toUpperCase() === 'S')
      ) {
        e.preventDefault();
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Initialize Lenis smooth scroll globally
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, []);

  return (
    <ThemeProvider>
      <ErrorBoundary>
        <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <ScrollToTop />
          <AppRoutes />
        </Router>
      </ErrorBoundary>
    </ThemeProvider>
  );
}

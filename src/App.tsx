import React, { useEffect } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { AppProvider, useApp } from './contexts/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppShell } from './components/AppShell';
import { HAVRE_EASE } from './components/MotionPrimitives';
import { HomePage } from './pages/HomePage';
import { AwarenessPage } from './pages/AwarenessPage';
import { EventsPage } from './pages/EventsPage';
import { SchoolsPage } from './pages/SchoolsPage';
import { LibraryPage } from './pages/LibraryPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminDashboard } from './pages/AdminDashboard';
import { trackWebsiteVisit } from './lib/analyticsService';

const RouterView: React.FC = () => {
  const { route, authReady, isStaff } = useApp();

  useEffect(() => {
    if (!authReady) return;
    trackWebsiteVisit({ isStaff, route }).catch(() => {});
  }, [authReady, isStaff, route]);

  const renderPage = () => {
    switch (route) {
      case 'awareness':
        return <AwarenessPage />;
      case 'events':
        return <EventsPage />;
      case 'schools':
        return <SchoolsPage />;
      case 'library':
        return <LibraryPage />;
      case 'about':
        return <AboutPage />;
      case 'contact':
        return <ContactPage />;
      case 'profile':
        return <ProfilePage />;
      case 'admin':
        return <AdminDashboard />;
      case 'home':
      default:
        return <HomePage />;
    }
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={route}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.24, ease: HAVRE_EASE }}
      >
        {renderPage()}
      </motion.div>
    </AnimatePresence>
  );
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ErrorBoundary>
        <AppProvider>
          <AppShell>
            <RouterView />
          </AppShell>
        </AppProvider>
      </ErrorBoundary>
    </MotionConfig>
  );
}

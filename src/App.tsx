import React, { Suspense, useEffect } from 'react';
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
import { trackWebsiteVisit } from './lib/analyticsService';

const AdminDashboard = React.lazy(() =>
  import('./pages/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);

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
        return (
          <Suspense
            fallback={
              <div className="min-h-[40vh] flex items-center justify-center">
                <div className="w-8 h-8 rounded-full border-2 border-[#0A264C]/20 border-t-[#F6AA20] animate-spin" />
              </div>
            }
          >
            <AdminDashboard />
          </Suspense>
        );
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
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <AppProvider>
          <AppShell>
            <RouterView />
          </AppShell>
        </AppProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}

import React, { useEffect } from 'react';
import { AppProvider, useApp } from './contexts/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppShell } from './components/AppShell';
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

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppShell>
          <RouterView />
        </AppShell>
      </AppProvider>
    </ErrorBoundary>
  );
}

import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

if (typeof window !== 'undefined') {
  registerSW({
    immediate: true,
    onRegisteredSW() {
      // Service worker registered for offline app-shell caching
    },
    onRegisterError(err) {
      console.warn('Service worker registration error:', err);
    },
  });
}

createRoot(document.getElementById('root')!).render(<App />);

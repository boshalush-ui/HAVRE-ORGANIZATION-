import '@fontsource/ibm-plex-sans-arabic/arabic-400.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-500.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-600.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-700.css';
import '@fontsource/ibm-plex-sans-arabic/latin-400.css';
import '@fontsource/ibm-plex-sans-arabic/latin-500.css';
import '@fontsource/ibm-plex-sans-arabic/latin-600.css';
import '@fontsource/ibm-plex-sans-arabic/latin-700.css';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

const RELOAD_GUARD_KEY = 'havre_chunk_reload_at';

function reloadOnceForUpdate(): void {
  try {
    const last = Number(sessionStorage.getItem(RELOAD_GUARD_KEY) || '0');
    if (Date.now() - last < 15000) return;
    sessionStorage.setItem(RELOAD_GUARD_KEY, String(Date.now()));
  } catch {
    // ignore storage errors
  }
  window.location.reload();
}

function renderBootFallback(): void {
  const rootEl = document.getElementById('root');
  if (!rootEl) return;
  rootEl.textContent = '';

  const wrap = document.createElement('div');
  wrap.style.cssText =
    "min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:#F5F7FA;font-family:'IBM Plex Sans Arabic',system-ui,sans-serif;text-align:center;color:#0A264C;";

  const card = document.createElement('div');
  card.style.cssText =
    'max-width:380px;width:100%;background:#fff;border:1px solid #e2e8f0;border-radius:18px;padding:28px;box-shadow:0 12px 30px rgba(10,38,76,0.08);';

  const title = document.createElement('h1');
  title.textContent = 'HAVRE – هەڤرێ';
  title.style.cssText = 'font-size:20px;font-weight:800;margin:0 0 10px;';

  const msg = document.createElement('p');
  msg.textContent = 'تعذر تحميل الصفحة. يرجى الضغط على زر إعادة المحاولة.';
  msg.dir = 'rtl';
  msg.style.cssText = 'font-size:14px;color:#475569;margin:0 0 18px;line-height:1.6;';

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = 'إعادة التحميل / Reload';
  btn.style.cssText =
    'background:#0A264C;color:#fff;border:none;border-radius:10px;padding:10px 20px;font-size:14px;font-weight:700;cursor:pointer;';
  btn.onclick = () => {
    void (async () => {
      try {
        if ('serviceWorker' in navigator) {
          const regs = await navigator.serviceWorker.getRegistrations();
          await Promise.all(regs.map((r) => r.unregister()));
        }
        if ('caches' in window) {
          const keys = await caches.keys();
          await Promise.all(keys.map((k) => caches.delete(k)));
        }
      } catch {
        // ignore cleanup errors
      }
      window.location.reload();
    })();
  };

  card.appendChild(title);
  card.appendChild(msg);
  card.appendChild(btn);
  wrap.appendChild(card);
  rootEl.appendChild(wrap);
}

if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault();
    reloadOnceForUpdate();
  });

  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    try {
      registerSW({
        immediate: true,
        onNeedReload() {
          reloadOnceForUpdate();
        },
        onRegisteredSW(_swUrl, registration) {
          if (registration) {
            registration.update().catch(() => {});
          }
        },
        onRegisterError(err) {
          console.warn('Service worker registration error:', err);
        },
      });
    } catch (err) {
      console.warn('Service worker setup skipped:', err);
    }
  }
}

try {
  const rootEl = document.getElementById('root');
  if (!rootEl) {
    throw new Error('Root element missing');
  }
  createRoot(rootEl).render(<App />);
} catch (err) {
  console.error('Boot error:', err);
  renderBootFallback();
}


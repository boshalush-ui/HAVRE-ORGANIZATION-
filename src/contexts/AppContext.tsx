import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_SUPER_ADMIN_EMAILS,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import { getTranslations, type TranslationDict } from '../i18n/translations';
import type { Language, RouteId, UserProfile } from '../types';
import { sanitizeHttpsUrl } from '../types';

type Theme = 'light' | 'dark';

interface ToastState {
  message: string;
  tone: 'success' | 'error' | 'info';
}

interface AppContextValue {
  lang: Language;
  isRTL: boolean;
  t: TranslationDict;
  setLanguage: (next: Language) => void;
  theme: Theme;
  toggleTheme: () => void;
  route: RouteId;
  navigate: (next: RouteId, params?: { articleId?: string; categoryId?: string }) => void;
  routeParams: { articleId?: string; categoryId?: string };
  authReady: boolean;
  firebaseUser: User | null;
  profile: UserProfile | null;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  updateOwnPreferences: (updates: {
    displayName: string;
    preferredLanguage: Language;
    emailNotifications: boolean;
    eventAlerts: boolean;
  }) => Promise<void>;
  refreshProfile: () => Promise<void>;
  isSuperAdmin: boolean;
  isAdminOrSuper: boolean;
  isContentManager: boolean;
  isStaff: boolean;
  toast: ToastState | null;
  showToast: (message: string, tone?: 'success' | 'error' | 'info') => void;
  clearToast: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const LANG_KEY = 'havre_lang';
const THEME_KEY = 'havre_theme';

function getInitialLang(): Language {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'ku' || saved === 'ar' || saved === 'en') return saved;
  } catch {
    // ignore storage errors
  }
  return 'ku';
}

function getInitialTheme(): Theme {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore storage errors
  }
  return 'light';
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLang] = useState<Language>(getInitialLang);
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const [route, setRoute] = useState<RouteId>('home');
  const [routeParams, setRouteParams] = useState<{ articleId?: string; categoryId?: string }>({});
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const isRTL = lang === 'ku' || lang === 'ar';
  const t = useMemo(() => getTranslations(lang), [lang]);

  useEffect(() => {
    document.documentElement.lang = lang === 'ku' ? 'ckb' : lang;
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore
    }
  }, [lang, isRTL]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const showToast = useCallback((message: string, tone: 'success' | 'error' | 'info' = 'info') => {
    setToast({ message, tone });
  }, []);

  const clearToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setProfile(null);
        setAuthReady(true);
        return;
      }

      const path = `users/${user.uid}`;
      try {
        const ref = doc(db, 'users', user.uid);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          const data = snap.data() as UserProfile;
          const isBootstrapAdmin =
            Boolean(user.emailVerified) &&
            Boolean(user.email) &&
            BOOTSTRAPPED_SUPER_ADMIN_EMAILS.includes(user.email!.toLowerCase());
          if (isBootstrapAdmin && data.role !== 'super_admin') {
            setProfile({ ...data, role: 'super_admin', isActive: true });
            updateDoc(ref, {
              role: 'super_admin',
              isActive: true,
              updatedAt: serverTimestamp(),
            }).catch((syncErr) => {
              console.error('Failed to sync bootstrapped super_admin role:', syncErr);
            });
          } else {
            setProfile(data);
          }
          if (data.preferredLanguage === 'ku' || data.preferredLanguage === 'ar' || data.preferredLanguage === 'en') {
            setLang(data.preferredLanguage);
          }
        } else {
          const isBootstrapAdmin =
            Boolean(user.emailVerified) &&
            Boolean(user.email) &&
            BOOTSTRAPPED_SUPER_ADMIN_EMAILS.includes(user.email!.toLowerCase());
          const newProfile: UserProfile = {
            uid: user.uid,
            email: user.email || '',
            displayName: (user.displayName || user.email?.split('@')[0] || 'User').slice(0, 120),
            photoURL: sanitizeHttpsUrl(user.photoURL || '').slice(0, 500),
            role: isBootstrapAdmin ? 'super_admin' : 'user',
            preferredLanguage: getInitialLang(),
            emailNotifications: true,
            eventAlerts: true,
            isActive: true,
          };
          await setDoc(ref, {
            ...newProfile,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setProfile(newProfile);
        }
      } catch (err) {
        console.error('Failed to load or initialize user profile:', err);
        setProfile(null);
      } finally {
        setAuthReady(true);
      }
    });
    return () => unsub();
  }, []);

  const setLanguage = useCallback(
    (next: Language) => {
      setLang(next);
      if (firebaseUser && profile) {
        updateDoc(doc(db, 'users', firebaseUser.uid), {
          preferredLanguage: next,
          updatedAt: serverTimestamp(),
        })
          .then(() => {
            setProfile((prev) => (prev ? { ...prev, preferredLanguage: next } : prev));
          })
          .catch(() => {
            // non-fatal preference sync error
          });
      }
    },
    [firebaseUser, profile]
  );

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const navigate = useCallback((next: RouteId, params?: { articleId?: string; categoryId?: string }) => {
    setRoute(next);
    setRouteParams(params || {});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const signInWithGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return;
      if (code === 'auth/internal-error') {
        const msg =
          lang === 'ku'
            ? 'خزمەتگوزاریا چوونا ژوور دەمکی خاڤ بوو. هیڤیە چەند چرکەیان چاڤەڕێ بە و دوبارە هەولبدە.'
            : lang === 'ar'
            ? 'حدث تأخير مؤقت من خوادم تسجيل الدخول. يرجى الانتظار بضع ثوانٍ والمحاولة مرة أخرى.'
            : 'Temporary sign-in server timeout. Please wait a few seconds and try again.';
        showToast(msg, 'error');
        return;
      }
      showToast(err instanceof Error ? err.message : 'Sign-in failed', 'error');
    }
  }, [lang, showToast]);

  const logout = useCallback(async () => {
    await signOut(auth);
    setProfile(null);
    if (route === 'admin') {
      setRoute('home');
    }
  }, [route]);

  const updateOwnPreferences = useCallback(
    async (updates: {
      displayName: string;
      preferredLanguage: Language;
      emailNotifications: boolean;
      eventAlerts: boolean;
    }) => {
      if (!firebaseUser) return;
      const path = `users/${firebaseUser.uid}`;
      try {
        await updateDoc(doc(db, 'users', firebaseUser.uid), {
          displayName: updates.displayName.trim().slice(0, 120),
          preferredLanguage: updates.preferredLanguage,
          emailNotifications: updates.emailNotifications,
          eventAlerts: updates.eventAlerts,
          updatedAt: serverTimestamp(),
        });
        setLang(updates.preferredLanguage);
        setProfile((prev) =>
          prev
            ? {
                ...prev,
                displayName: updates.displayName.trim().slice(0, 120),
                preferredLanguage: updates.preferredLanguage,
                emailNotifications: updates.emailNotifications,
                eventAlerts: updates.eventAlerts,
              }
            : prev
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [firebaseUser]
  );

  const refreshProfile = useCallback(async () => {
    if (!firebaseUser) return;
    try {
      const snap = await getDoc(doc(db, 'users', firebaseUser.uid));
      if (snap.exists()) {
        setProfile(snap.data() as UserProfile);
      }
    } catch (err) {
      console.error('Failed to refresh user profile:', err);
    }
  }, [firebaseUser]);

  const role = profile?.role || 'user';
  const isBootstrappedEmail =
    Boolean(firebaseUser?.emailVerified) &&
    Boolean(firebaseUser?.email) &&
    BOOTSTRAPPED_SUPER_ADMIN_EMAILS.includes(firebaseUser!.email!.toLowerCase());

  const isSuperAdmin = isBootstrappedEmail || role === 'super_admin';
  const isAdminOrSuper = isSuperAdmin || role === 'admin';
  const isContentManager = isAdminOrSuper || role === 'editor';
  const isStaff = isContentManager || role === 'member';

  const value = useMemo<AppContextValue>(
    () => ({
      lang,
      isRTL,
      t,
      setLanguage,
      theme,
      toggleTheme,
      route,
      navigate,
      routeParams,
      authReady,
      firebaseUser,
      profile,
      signInWithGoogle,
      logout,
      updateOwnPreferences,
      refreshProfile,
      isSuperAdmin,
      isAdminOrSuper,
      isContentManager,
      isStaff,
      toast,
      showToast,
      clearToast,
    }),
    [
      lang,
      isRTL,
      t,
      setLanguage,
      theme,
      toggleTheme,
      route,
      navigate,
      routeParams,
      authReady,
      firebaseUser,
      profile,
      signInWithGoogle,
      logout,
      updateOwnPreferences,
      refreshProfile,
      isSuperAdmin,
      isAdminOrSuper,
      isContentManager,
      isStaff,
      toast,
      showToast,
      clearToast,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

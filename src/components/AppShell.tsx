import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Brain,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  Globe,
  Home,
  Info,
  LogIn,
  LogOut,
  Mail,
  Menu,
  Moon,
  School,
  ShieldCheck,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { HavreLogo } from './HavreLogo';
import { PWAInstallButton } from './PWAInstallButton';
import { OfflineIndicator } from './OfflineIndicator';
import { HAVRE_EASE, ScrollProgressBar } from './MotionPrimitives';
import type { Language, RouteId } from '../types';

const LANG_OPTIONS: { code: Language; label: string; short: string }[] = [
  { code: 'ku', label: 'کوردی بادینی', short: 'کو' },
  { code: 'ar', label: 'العربية', short: 'ع' },
  { code: 'en', label: 'English', short: 'EN' },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    lang,
    setLanguage,
    theme,
    toggleTheme,
    route,
    navigate,
    t,
    firebaseUser,
    profile,
    signInWithGoogle,
    logout,
    isStaff,
    toast,
    clearToast,
  } = useApp();

  const [moreOpen, setMoreOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const langRef = useRef<HTMLDivElement | null>(null);
  const accountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLangMenuOpen(false);
        setAccountMenuOpen(false);
        setMoreOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  // Logical top-bar order: Overview -> Content Pillars -> Identity (6 concise links)
  const primaryDesktopNav: { id: RouteId; label: string }[] = [
    { id: 'home', label: t.nav.home },
    { id: 'awareness', label: t.nav.awareness },
    { id: 'events', label: t.nav.events },
    { id: 'schools', label: t.nav.schools },
    { id: 'library', label: t.nav.library },
    { id: 'about', label: t.nav.about },
  ];

  // Mobile bottom navigation prioritizes the 4 core actions + More sheet
  const mobileTabs: { id: RouteId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'awareness', label: t.nav.awareness, icon: Brain },
    { id: 'events', label: t.nav.events, icon: CalendarDays },
    { id: 'schools', label: t.nav.schools, icon: School },
  ];

  const handleNavigate = (next: RouteId) => {
    navigate(next);
    setMoreOpen(false);
    setAccountMenuOpen(false);
  };

  const currentLangShort = LANG_OPTIONS.find((o) => o.code === lang)?.short || 'EN';
  const shortSignInLabel =
    lang === 'ku' ? 'چوونا ژوور' : lang === 'ar' ? 'تسجيل الدخول' : 'Sign in';

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA] dark:bg-[#061325] text-[#0A264C] dark:text-slate-100 transition-colors duration-200">
      <ScrollProgressBar />
      {/* Clean 3-Zone Sticky Header */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#081A33]/95 backdrop-blur-md border-b border-slate-200/85 dark:border-white/[0.09] pt-safe shadow-[0_1px_2px_rgba(10,38,76,0.03)] dark:shadow-none">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Brand Wordmark + Official Logo */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => handleNavigate('home')}
            className="group flex items-center gap-2.5 shrink-0 cursor-pointer text-start"
          >
            <motion.span
              whileHover={{ rotate: -6, scale: 1.07 }}
              whileTap={{ rotate: 6, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 420, damping: 18 }}
              className="inline-flex"
            >
              <HavreLogo size="sm" className="border border-slate-200/80 dark:border-white/10" />
            </motion.span>
            <span className="font-parwarda font-extrabold text-sm sm:text-base lg:text-lg tracking-tight text-[#0A264C] dark:text-white whitespace-nowrap">
              {lang === 'ku'
                ? 'رێکخراوا هــەڤــرێ'
                : lang === 'ar'
                ? 'منظمة هــەڤــرێ'
                : 'HAVRE ORG.'}
            </span>
          </motion.button>

          {/* Zone 2: Clean Single-Line Primary Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-6 xl:gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            {primaryDesktopNav.map((item) => {
              const active = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`relative py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'text-[#0A264C] dark:text-white font-bold'
                      : 'hover:text-[#0A264C] dark:hover:text-white'
                  }`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="desktop-nav-underline"
                      transition={{ duration: 0.28, ease: HAVRE_EASE }}
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[1px] h-0.5 bg-[#F6AA20] rounded-full"
                    />
                  )}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleNavigate('contact')}
              className={`relative py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                route === 'contact'
                  ? 'text-[#0A264C] dark:text-white font-bold'
                  : 'hover:text-[#0A264C] dark:hover:text-white'
              }`}
            >
              {t.nav.contact}
              {route === 'contact' && (
                <motion.span
                  layoutId="desktop-nav-underline"
                  transition={{ duration: 0.28, ease: HAVRE_EASE }}
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-[1px] h-0.5 bg-[#F6AA20] rounded-full"
                />
              )}
            </button>
          </nav>

          {/* Zone 3: Compact Utilities + Single Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Compact Language Dropdown */}
            <div className="relative" ref={langRef}>
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => {
                  setLangMenuOpen((v) => !v);
                  setAccountMenuOpen(false);
                }}
                aria-haspopup="menu"
                aria-expanded={langMenuOpen}
                aria-label={t.actions.language}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-2.5 rounded-lg text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition cursor-pointer whitespace-nowrap"
              >
                <motion.span
                  animate={{ rotate: langMenuOpen ? 180 : 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                  className="inline-flex"
                >
                  <Globe className="w-4 h-4 text-[#1F3D64] dark:text-[#FBCA51]" />
                </motion.span>
                <span>{currentLangShort}</span>
                <motion.span
                  animate={{ rotate: langMenuOpen ? 180 : 0 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                  className="inline-flex"
                >
                  <ChevronDown className="w-3.5 h-3.5 opacity-70" />
                </motion.span>
              </motion.button>

              <AnimatePresence>
                {langMenuOpen && (
                  <motion.div
                    role="menu"
                    initial={{ opacity: 0, y: -6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.97 }}
                    transition={{ duration: 0.16, ease: HAVRE_EASE }}
                    className="absolute end-0 mt-2 w-44 rounded-xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/15 shadow-lg py-1.5 z-50 origin-top"
                  >
                    {LANG_OPTIONS.map((opt) => (
                      <button
                        key={opt.code}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setLanguage(opt.code);
                          setLangMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-semibold transition cursor-pointer ${
                          lang === opt.code
                            ? 'text-[#0A264C] dark:text-[#FBCA51] bg-slate-50 dark:bg-white/5'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {lang === opt.code && (
                          <motion.span
                            initial={{ scale: 0, rotate: -45 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{ type: 'spring', stiffness: 460, damping: 18 }}
                            className="inline-flex"
                          >
                            <Check className="w-3.5 h-3.5 text-[#F6AA20]" />
                          </motion.span>
                        )}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Theme Toggle with Sun <-> Moon Morph */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.84 }}
              whileHover={{ scale: 1.06 }}
              transition={{ type: 'spring', stiffness: 420, damping: 18 }}
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? t.actions.lightMode : t.actions.darkMode}
              className="hidden sm:inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-slate-600 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer overflow-hidden"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={theme}
                  initial={{ rotate: -90, scale: 0.35, opacity: 0 }}
                  animate={{ rotate: 0, scale: 1, opacity: 1 }}
                  exit={{ rotate: 90, scale: 0.35, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 20 }}
                  className="inline-flex items-center justify-center"
                >
                  {theme === 'dark' ? (
                    <Sun className="w-4 h-4 text-[#FBCA51]" />
                  ) : (
                    <Moon className="w-4 h-4 text-[#0A264C]" />
                  )}
                </motion.span>
              </AnimatePresence>
            </motion.button>

            {/* Primary Auth / Account Menu */}
            {firebaseUser ? (
              <div className="relative" ref={accountRef}>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.93 }}
                  onClick={() => {
                    setAccountMenuOpen((v) => !v);
                    setLangMenuOpen(false);
                  }}
                  aria-haspopup="menu"
                  aria-expanded={accountMenuOpen}
                  className="inline-flex items-center gap-2 min-h-[38px] ps-1.5 pe-2.5 rounded-lg border border-slate-200 dark:border-white/15 hover:bg-slate-50 dark:hover:bg-white/10 transition cursor-pointer"
                >
                  {profile?.photoURL ? (
                    <img
                      src={profile.photoURL}
                      alt={profile.displayName}
                      referrerPolicy="no-referrer"
                      className="w-6 h-6 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-[#0A264C] dark:bg-[#F6AA20] text-white dark:text-[#0A264C] flex items-center justify-center">
                      <User className="w-3.5 h-3.5" />
                    </div>
                  )}
                  <motion.span
                    animate={{ rotate: accountMenuOpen ? 180 : 0 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                    className="inline-flex"
                  >
                    <ChevronDown className="w-3.5 h-3.5 text-slate-500 dark:text-slate-300" />
                  </motion.span>
                </motion.button>

                <AnimatePresence>
                  {accountMenuOpen && (
                    <motion.div
                      role="menu"
                      initial={{ opacity: 0, y: -6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -4, scale: 0.97 }}
                      transition={{ duration: 0.16, ease: HAVRE_EASE }}
                      className="absolute end-0 mt-2 w-56 rounded-xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/15 shadow-lg py-1.5 z-50 origin-top"
                    >
                      <div className="px-3.5 py-2.5 border-b border-slate-100 dark:border-white/10">
                        <p className="text-xs font-bold text-[#0A264C] dark:text-white truncate">
                          {profile?.displayName || t.nav.profile}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate" dir="ltr">
                          {firebaseUser.email}
                        </p>
                      </div>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => handleNavigate('profile')}
                        className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
                      >
                        <User className="w-4 h-4 text-[#1F3D64] dark:text-[#FBCA51]" />
                        <span>{t.nav.profile}</span>
                      </button>
                      {isStaff && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleNavigate('admin')}
                          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-bold text-[#0A264C] dark:text-[#FBCA51] hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
                        >
                          <ShieldCheck className="w-4 h-4 text-[#F6AA20]" />
                          <span>{t.nav.admin}</span>
                        </button>
                      )}
                      <div className="my-1 border-t border-slate-100 dark:border-white/10" />
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          void logout();
                        }}
                        className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>{t.actions.signOut}</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-lg bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C] text-xs font-bold hover:opacity-90 transition whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5 shrink-0" />
                <span>{shortSignInLabel}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 pb-24 lg:pb-16">
        {children}
      </main>

      {/* Institutional Footer */}
      <footer className="hidden lg:block bg-[#061325] text-slate-200 border-t border-white/[0.08] mt-auto">
        <div className="max-w-7xl mx-auto px-8 py-12 grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 flex items-start gap-4">
            <HavreLogo size="md" />
            <div className="space-y-2">
              <p className="font-parwarda font-extrabold text-white text-base">{t.brandName}</p>
              <p className="text-xs font-medium text-[#FBCA51]">{t.locationTag}</p>
              <p className="text-xs text-slate-300/90 max-w-md leading-relaxed pt-1">
                {t.home.safetyNoticeBody}
              </p>
              <div className="pt-2">
                <PWAInstallButton variant="compact" />
              </div>
            </div>
          </div>

          <div className="md:col-span-3 md:col-start-7">
            <p className="text-xs font-bold text-[#FBCA51] mb-4">{t.home.quickNavTitle}</p>
            <ul className="space-y-2.5 text-sm text-slate-300">
              {primaryDesktopNav.slice(0, 5).map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className="hover:text-white transition cursor-pointer"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-bold text-[#FBCA51] mb-4">{t.nav.about}</p>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <button
                  type="button"
                  onClick={() => handleNavigate('about')}
                  className="hover:text-white transition cursor-pointer"
                >
                  {t.nav.about}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNavigate('contact')}
                  className="hover:text-white transition cursor-pointer"
                >
                  {t.nav.contact}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNavigate('profile')}
                  className="hover:text-white transition cursor-pointer"
                >
                  {t.nav.profile}
                </button>
              </li>
              {isStaff && (
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavigate('admin')}
                    className="text-[#FBCA51] hover:underline transition cursor-pointer font-semibold"
                  >
                    {t.nav.admin}
                  </button>
                </li>
              )}
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 px-8">
          <div className="max-w-7xl mx-auto flex items-center justify-between text-xs text-slate-400">
            <span>© {new Date().getFullYear()} HAVRE – هەڤرێ</span>
            <span>{t.locationTag}</span>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#081A33]/95 backdrop-blur-md border-t border-slate-200/90 dark:border-white/[0.09] pb-safe"
      >
        <div className="grid grid-cols-5 h-[60px] items-center">
          {mobileTabs.map((tab) => {
            const Icon = tab.icon;
            const active = route === tab.id && !moreOpen;
            return (
              <motion.button
                key={tab.id}
                type="button"
                whileTap={{ scale: 0.84 }}
                onClick={() => handleNavigate(tab.id)}
                className={`relative flex flex-col items-center justify-center h-full min-h-[44px] gap-1 transition-colors cursor-pointer ${
                  active ? 'text-[#0A264C] dark:text-[#FBCA51]' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-tab-indicator"
                    transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                    aria-hidden="true"
                    className="absolute top-0 inset-x-4 h-0.5 bg-[#F6AA20] rounded-b-full"
                  />
                )}
                <motion.span
                  animate={{
                    y: active ? -2 : 0,
                    scale: active ? 1.15 : 1,
                    rotate: active ? [0, -6, 4, 0] : 0,
                  }}
                  transition={{
                    y: { type: 'spring', stiffness: 460, damping: 20 },
                    scale: { type: 'spring', stiffness: 460, damping: 18 },
                    rotate: { duration: 0.35 },
                  }}
                  className="inline-flex items-center justify-center"
                >
                  <Icon className="w-5 h-5" />
                </motion.span>
                <span className="text-[11px] font-semibold truncate max-w-[68px]">{tab.label}</span>
              </motion.button>
            );
          })}
          <motion.button
            type="button"
            whileTap={{ scale: 0.84 }}
            onClick={() => setMoreOpen((v) => !v)}
            className={`relative flex flex-col items-center justify-center h-full min-h-[44px] gap-1 transition-colors cursor-pointer ${
              moreOpen || ['library', 'about', 'contact', 'profile', 'admin'].includes(route)
                ? 'text-[#0A264C] dark:text-[#FBCA51]'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {(moreOpen || ['library', 'about', 'contact', 'profile', 'admin'].includes(route)) && (
              <motion.span
                layoutId="mobile-tab-indicator"
                transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                aria-hidden="true"
                className="absolute top-0 inset-x-4 h-0.5 bg-[#F6AA20] rounded-b-full"
              />
            )}
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={moreOpen ? 'close' : 'menu'}
                initial={{ rotate: -90, scale: 0.4, opacity: 0 }}
                animate={{ rotate: 0, scale: 1, opacity: 1 }}
                exit={{ rotate: 90, scale: 0.4, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                className="inline-flex items-center justify-center"
              >
                {moreOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </motion.span>
            </AnimatePresence>
            <span className="text-[11px] font-semibold">{t.nav.more}</span>
          </motion.button>
        </div>
      </nav>

      {/* Mobile More Drawer */}
      <AnimatePresence>
        {moreOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end"
            onClick={() => setMoreOpen(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.3, ease: HAVRE_EASE }}
              className="w-full max-h-[85vh] overflow-y-auto bg-white dark:bg-[#0D203B] rounded-t-3xl p-5 pb-safe border-t border-slate-200 dark:border-white/10"
              onClick={(e) => e.stopPropagation()}
            >
            <div className="w-10 h-1 bg-slate-300 dark:bg-slate-600 rounded-full mx-auto mb-4" />
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <HavreLogo size="sm" />
                <div>
                  <p className="font-parwarda font-bold text-sm text-[#0A264C] dark:text-white">{t.brandName}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{t.locationTag}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                aria-label={t.actions.close}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Preferences: Theme & Language */}
            <div className="mb-4 grid grid-cols-1 gap-3 p-3.5 rounded-2xl bg-[#F6F8FB] dark:bg-[#132B4F]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {theme === 'dark' ? t.actions.darkMode : t.actions.lightMode}
                </span>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={toggleTheme}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-white dark:bg-[#0A264C] border border-slate-200 dark:border-white/10 text-xs font-semibold cursor-pointer"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={theme}
                      initial={{ rotate: -90, scale: 0.35, opacity: 0 }}
                      animate={{ rotate: 0, scale: 1, opacity: 1 }}
                      exit={{ rotate: 90, scale: 0.35, opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 380, damping: 20 }}
                      className="inline-flex"
                    >
                      {theme === 'dark' ? (
                        <Sun className="w-3.5 h-3.5 text-[#FBCA51]" />
                      ) : (
                        <Moon className="w-3.5 h-3.5 text-[#0A264C]" />
                      )}
                    </motion.span>
                  </AnimatePresence>
                  <span>{theme === 'dark' ? t.actions.lightMode : t.actions.darkMode}</span>
                </motion.button>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {LANG_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setLanguage(opt.code)}
                    className={`py-2 min-h-[38px] rounded-lg text-xs font-semibold transition cursor-pointer ${
                      lang === opt.code
                        ? 'bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C]'
                        : 'bg-white dark:bg-[#0A264C] text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Navigation List */}
            <div className="divide-y divide-slate-100 dark:divide-white/10">
              {[
                { id: 'library' as RouteId, label: t.nav.library, icon: BookOpen },
                { id: 'about' as RouteId, label: t.nav.about, icon: Info },
                { id: 'contact' as RouteId, label: t.nav.contact, icon: Mail },
                { id: 'profile' as RouteId, label: t.nav.profile, icon: User },
                ...(isStaff
                  ? [{ id: 'admin' as RouteId, label: t.nav.admin, icon: ShieldCheck }]
                  : []),
              ].map((item) => {
                const Icon = item.icon;
                const active = route === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className={`w-full flex items-center justify-between py-3.5 min-h-[48px] text-start text-sm font-semibold cursor-pointer ${
                      active ? 'text-[#F6AA20]' : 'text-[#0A264C] dark:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-5 h-5 text-[#1F3D64] dark:text-[#FBCA51]" />
                      {item.label}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400 rtl:rotate-180" />
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-col gap-2">
              <PWAInstallButton variant="full" />
              {firebaseUser ? (
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    void logout();
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 min-h-[44px] rounded-xl border border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 font-semibold text-sm cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  {t.actions.signOut}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    void signInWithGoogle();
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 min-h-[44px] rounded-xl bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C] font-bold text-sm cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  {t.actions.signIn}
                </button>
              )}
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: -14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            transition={{ duration: 0.22, ease: HAVRE_EASE }}
            className={`fixed top-20 end-4 z-50 max-w-sm rounded-xl px-4 py-3 text-sm font-medium shadow-lg flex items-center gap-3 border ${
              toast.tone === 'success'
                ? 'bg-[#0A264C] text-white border-[#F6AA20]'
                : toast.tone === 'error'
                ? 'bg-red-700 text-white border-red-500'
                : 'bg-white dark:bg-[#132B4F] text-[#0A264C] dark:text-white border-slate-200 dark:border-white/15'
            }`}
          >
            <span dir="auto" className="flex-1">{toast.message}</span>
            <motion.button
              type="button"
              whileHover={{ rotate: 90 }}
              whileTap={{ scale: 0.85 }}
              transition={{ type: 'spring', stiffness: 380, damping: 20 }}
              onClick={clearToast}
              aria-label={t.actions.close}
              className="cursor-pointer opacity-80 hover:opacity-100 inline-flex"
            >
              <X className="w-4 h-4" />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      <OfflineIndicator />
    </div>
  );
};

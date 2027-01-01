import React, { useState } from 'react';
import {
  BookOpen,
  CalendarDays,
  ChevronRight,
  Globe,
  Home,
  Info,
  LogIn,
  Mail,
  Menu,
  Moon,
  School,
  ShieldCheck,
  Sun,
  User,
  X,
  Brain,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { HavreLogo } from './HavreLogo';
import { PWAInstallButton } from './PWAInstallButton';
import { OfflineIndicator } from './OfflineIndicator';
import type { Language, RouteId } from '../types';

const LANG_OPTIONS: { code: Language; label: string }[] = [
  { code: 'ku', label: 'بادینی' },
  { code: 'ar', label: 'العربية' },
  { code: 'en', label: 'EN' },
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
    isStaff,
    toast,
    clearToast,
  } = useApp();

  const [moreOpen, setMoreOpen] = useState(false);

  const primaryDesktopNav: { id: RouteId; label: string }[] = [
    { id: 'home', label: t.nav.home },
    { id: 'awareness', label: t.nav.awareness },
    { id: 'events', label: t.nav.events },
    { id: 'schools', label: t.nav.schools },
    { id: 'library', label: t.nav.library },
    { id: 'about', label: t.nav.about },
    { id: 'contact', label: t.nav.contact },
  ];

  const mobileTabs: { id: RouteId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'awareness', label: t.nav.awareness, icon: Brain },
    { id: 'events', label: t.nav.events, icon: CalendarDays },
    { id: 'library', label: t.nav.library, icon: BookOpen },
  ];

  const handleNavigate = (next: RouteId) => {
    navigate(next);
    setMoreOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FB] dark:bg-[#07162B] text-[#0A264C] dark:text-slate-100 transition-colors duration-200">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#0A264C]/95 backdrop-blur-md border-b border-slate-200 dark:border-white/10 pt-safe">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-4">
          {/* Brand Zone */}
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="flex items-center gap-2.5 shrink-0 cursor-pointer text-start"
          >
            <HavreLogo size="sm" className="border border-slate-200/80 dark:border-white/10" />
            <span className="font-bold text-base sm:text-lg tracking-tight text-[#0A264C] dark:text-white whitespace-nowrap">
              HAVRE
            </span>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-slate-600 dark:text-slate-300">
            {primaryDesktopNav.map((item) => {
              const active = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                    active
                      ? 'text-[#0A264C] dark:text-[#FBCA51] border-[#F6AA20] font-semibold'
                      : 'border-transparent hover:text-[#0A264C] dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            {isStaff && (
              <button
                type="button"
                onClick={() => handleNavigate('admin')}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                  route === 'admin'
                    ? 'text-[#0A264C] dark:text-[#FBCA51] border-[#F6AA20] font-semibold'
                    : 'border-transparent text-[#1F3D64] dark:text-[#FBCA51] hover:opacity-80'
                }`}
              >
                {t.nav.admin}
              </button>
            )}
          </nav>

          {/* Utilities & Auth Action */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Compact Language Segmented Switcher */}
            <div
              className="hidden sm:flex items-center bg-slate-100 dark:bg-white/10 rounded-lg p-0.5"
              role="group"
              aria-label={t.actions.language}
            >
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLanguage(opt.code)}
                  className={`px-2 py-1 text-xs font-semibold rounded-md transition whitespace-nowrap cursor-pointer ${
                    lang === opt.code
                      ? 'bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C]'
                      : 'text-slate-600 dark:text-slate-300 hover:text-[#0A264C] dark:hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? t.actions.lightMode : t.actions.darkMode}
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* PWA Install Button (hidden on tiny phones where Profile/More shows it) */}
            <div className="hidden md:block">
              <PWAInstallButton variant="compact" />
            </div>

            {/* User Profile / Sign-In */}
            {firebaseUser ? (
              <button
                type="button"
                onClick={() => handleNavigate('profile')}
                className="inline-flex items-center gap-2 min-h-[40px] px-2.5 rounded-lg border border-slate-200 dark:border-white/15 hover:bg-slate-50 dark:hover:bg-white/10 transition cursor-pointer"
              >
                {profile?.photoURL ? (
                  <img
                    src={profile.photoURL}
                    alt={profile.displayName}
                    referrerPolicy="no-referrer"
                    className="w-6 h-6 rounded-full object-cover"
                  />
                ) : (
                  <User className="w-4 h-4" />
                )}
                <span className="hidden xl:inline text-xs font-semibold max-w-[100px] truncate">
                  {profile?.displayName || t.nav.profile}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="hidden sm:inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-lg bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C] text-xs font-semibold hover:opacity-90 transition whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5 shrink-0" />
                <span>{t.actions.signIn}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Subtle Guest / Preview Mode Bar (non-blocking) */}
      {!firebaseUser && (
        <div className="bg-[#EEF3F9] dark:bg-[#0D203B] border-b border-slate-200/80 dark:border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700 dark:text-slate-300">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-[#0A264C] dark:text-[#FBCA51]">{t.guestBadge}</span>
              <span aria-hidden="true">·</span>
              <span className="hidden sm:inline">{t.guestModeBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="font-semibold text-[#0A264C] dark:text-[#FBCA51] underline underline-offset-2 hover:opacity-80 whitespace-nowrap cursor-pointer"
            >
              {t.actions.signIn}
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-24 lg:pb-12">
        {children}
      </main>

      {/* Footer */}
      <footer className="hidden lg:block bg-[#0A264C] text-slate-200 border-t border-white/10 mt-auto">
        <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 flex items-start gap-4">
            <HavreLogo size="md" />
            <div>
              <p className="font-bold text-white text-base">{t.brandName}</p>
              <p className="text-xs text-[#FBCA51] mt-1">{t.locationTag}</p>
              <p className="text-xs text-slate-300 mt-3 max-w-md leading-relaxed">
                {t.home.safetyNoticeBody}
              </p>
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-white mb-3">{t.home.quickNavTitle}</p>
            <ul className="space-y-2 text-xs text-slate-300">
              {primaryDesktopNav.slice(0, 5).map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className="hover:text-[#FBCA51] transition cursor-pointer"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-white mb-3">{t.brandName}</p>
            <ul className="space-y-2 text-xs text-slate-300">
              <li>
                <button
                  type="button"
                  onClick={() => handleNavigate('about')}
                  className="hover:text-[#FBCA51] transition cursor-pointer"
                >
                  {t.nav.about}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNavigate('contact')}
                  className="hover:text-[#FBCA51] transition cursor-pointer"
                >
                  {t.nav.contact}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNavigate('profile')}
                  className="hover:text-[#FBCA51] transition cursor-pointer"
                >
                  {t.nav.profile}
                </button>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} HAVRE – هەڤرێ · {t.locationTag}
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#0A264C]/95 backdrop-blur-md border-t border-slate-200 dark:border-white/10 pb-safe"
      >
        <div className="grid grid-cols-5 h-15 items-center">
          {mobileTabs.map((tab) => {
            const Icon = tab.icon;
            const active = route === tab.id && !moreOpen;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleNavigate(tab.id)}
                className={`flex flex-col items-center justify-center min-h-[44px] gap-0.5 transition cursor-pointer ${
                  active ? 'text-[#0A264C] dark:text-[#FBCA51]' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-semibold truncate max-w-[68px]">{tab.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            className={`flex flex-col items-center justify-center min-h-[44px] gap-0.5 transition cursor-pointer ${
              moreOpen || ['schools', 'about', 'contact', 'profile', 'admin'].includes(route)
                ? 'text-[#0A264C] dark:text-[#FBCA51]'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Menu className="w-5 h-5" />
            <span className="text-[10px] font-semibold">{t.nav.more}</span>
          </button>
        </div>
      </nav>

      {/* Mobile More Drawer (Bottom Sheet) */}
      {moreOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end"
          onClick={() => setMoreOpen(false)}
        >
          <div
            className="w-full max-h-[85vh] overflow-y-auto bg-white dark:bg-[#0D203B] rounded-t-3xl p-5 pb-safe border-t border-slate-200 dark:border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-slate-300 dark:bg-slate-600 rounded-full mx-auto mb-4" />
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <HavreLogo size="sm" />
                <div>
                  <p className="font-bold text-sm text-[#0A264C] dark:text-white">{t.brandName}</p>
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

            {/* Language Picker in Drawer */}
            <div className="mb-4 p-3 rounded-xl bg-slate-50 dark:bg-[#132B4F]">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-300 mb-2 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5" />
                {t.actions.language}
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {LANG_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setLanguage(opt.code)}
                    className={`py-2 min-h-[40px] rounded-lg text-xs font-semibold transition cursor-pointer ${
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

            <div className="divide-y divide-slate-100 dark:divide-white/10">
              {[
                { id: 'schools' as RouteId, label: t.nav.schools, icon: School },
                { id: 'about' as RouteId, label: t.nav.about, icon: Info },
                { id: 'contact' as RouteId, label: t.nav.contact, icon: Mail },
                { id: 'profile' as RouteId, label: t.nav.profile, icon: User },
                ...(isStaff
                  ? [{ id: 'admin' as RouteId, label: t.nav.admin, icon: ShieldCheck }]
                  : []),
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className="w-full flex items-center justify-between py-3.5 min-h-[48px] text-start text-sm font-medium text-[#0A264C] dark:text-white cursor-pointer"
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
              {!firebaseUser && (
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    void signInWithGoogle();
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 min-h-[44px] rounded-xl bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C] font-semibold text-sm cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  {t.actions.signIn}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed top-20 end-4 z-50 max-w-sm rounded-xl px-4 py-3 text-sm font-medium shadow-lg flex items-center gap-3 border ${
            toast.tone === 'success'
              ? 'bg-[#0A264C] text-white border-[#F6AA20]'
              : toast.tone === 'error'
              ? 'bg-red-700 text-white border-red-500'
              : 'bg-white dark:bg-[#132B4F] text-[#0A264C] dark:text-white border-slate-200 dark:border-white/15'
          }`}
        >
          <span dir="auto" className="flex-1">{toast.message}</span>
          <button type="button" onClick={clearToast} aria-label={t.actions.close} className="cursor-pointer opacity-80 hover:opacity-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <OfflineIndicator />
    </div>
  );
};

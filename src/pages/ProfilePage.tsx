import React, { useEffect, useState } from 'react';
import { LogIn, LogOut, ShieldCheck, User } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { ROLE_LABELS } from '../i18n/translations';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { usePWAInstall } from '../hooks/usePWAInstall';
import {
  cancelMyEventRegistration,
  fetchMyEventRegistrations,
} from '../lib/firestoreService';
import type { EventRegistration, Language } from '../types';

export const ProfilePage: React.FC = () => {
  const {
    lang,
    setLanguage,
    t,
    firebaseUser,
    profile,
    signInWithGoogle,
    logout,
    updateOwnPreferences,
    isStaff,
    isSuperAdmin,
    navigate,
    showToast,
  } = useApp();
  const { isInstalled } = usePWAInstall();

  const [displayName, setDisplayName] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState<Language>(lang);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [eventAlerts, setEventAlerts] = useState(true);
  const [saving, setSaving] = useState(false);
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);

  useEffect(() => {
    setPreferredLanguage(lang);
  }, [lang]);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName);
      setPreferredLanguage(profile.preferredLanguage);
      setEmailNotifications(profile.emailNotifications);
      setEventAlerts(profile.eventAlerts);
    }
  }, [profile]);

  useEffect(() => {
    if (!firebaseUser) {
      setRegistrations([]);
      return;
    }
    fetchMyEventRegistrations(firebaseUser.uid)
      .then(setRegistrations)
      .catch(() => {});
  }, [firebaseUser]);

  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    setSaving(true);
    try {
      await updateOwnPreferences({
        displayName,
        preferredLanguage,
        emailNotifications,
        eventAlerts,
      });
      showToast(t.profile.profileSaved, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save preferences', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCancelRegistration = async (id: string) => {
    try {
      await cancelMyEventRegistration(id);
      setRegistrations((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: 'cancelled' } : r))
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to cancel', 'error');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <header className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A264C] dark:text-white">
          {t.profile.title}
        </h1>
      </header>

      {/* Account Card */}
      <section className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-6 sm:p-8 space-y-5">
        {!firebaseUser ? (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-[#0A264C] dark:text-white">
              {t.profile.guestTitle}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t.profile.guestDesc}
            </p>
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C] text-sm font-bold cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              {t.actions.signIn}
            </button>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              {profile?.photoURL ? (
                <img
                  src={profile.photoURL}
                  alt={profile.displayName}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-2xl object-cover shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-[#0A264C] text-[#FBCA51] flex items-center justify-center shrink-0">
                  <User className="w-7 h-7" />
                </div>
              )}
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-[#0A264C] dark:text-white truncate">
                  {profile?.displayName || firebaseUser.displayName}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate" dir="ltr">
                  {firebaseUser.email}
                </p>
                <p className="text-xs font-semibold text-[#F6AA20] mt-1">
                  {t.profile.roleLabel}: {ROLE_LABELS[isSuperAdmin ? 'super_admin' : (profile?.role || 'user')][lang]}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {isStaff && (
                <button
                  type="button"
                  onClick={() => navigate('admin')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C] text-xs font-bold cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  {t.profile.openAdminDashboard}
                </button>
              )}
              <button
                type="button"
                onClick={() => void logout()}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/10 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                {t.actions.signOut}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Preferences */}
      <section className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-6 sm:p-8 space-y-5">
        <h2 className="text-lg font-bold text-[#0A264C] dark:text-white">{t.profile.preferences}</h2>

        {!firebaseUser ? (
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
              {t.actions.language}
            </label>
            <div className="grid grid-cols-3 gap-2 max-w-sm">
              {([
                { code: 'ku', label: 'کوردی بادینی' },
                { code: 'ar', label: 'العربية' },
                { code: 'en', label: 'English' },
              ] as const).map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLanguage(opt.code)}
                  className={`py-2.5 min-h-[42px] rounded-lg text-xs font-semibold cursor-pointer ${
                    lang === opt.code
                      ? 'bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C]'
                      : 'bg-slate-100 dark:bg-[#132B4F] text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSavePreferences} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1">{t.profile.displayName}</label>
              <input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full max-w-md min-h-[42px] px-3 rounded-lg bg-[#F6F8FB] dark:bg-[#132B4F] border border-slate-200 dark:border-white/15 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">{t.actions.language}</label>
              <select
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value as Language)}
                className="w-full max-w-xs min-h-[42px] px-3 rounded-lg bg-[#F6F8FB] dark:bg-[#132B4F] border border-slate-200 dark:border-white/15 text-sm"
              >
                <option value="ku">کوردی بادینی (Kurdish Badini)</option>
                <option value="ar">العربية (Arabic)</option>
                <option value="en">English</option>
              </select>
            </div>

            <div className="space-y-2.5 pt-1">
              <label className="flex items-center gap-3 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={emailNotifications}
                  onChange={(e) => setEmailNotifications(e.target.checked)}
                  className="w-4 h-4 accent-[#0A264C]"
                />
                <span>{t.profile.emailNotifications}</span>
              </label>
              <label className="flex items-center gap-3 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={eventAlerts}
                  onChange={(e) => setEventAlerts(e.target.checked)}
                  className="w-4 h-4 accent-[#0A264C]"
                />
                <span>{t.profile.eventAlerts}</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 min-h-[44px] rounded-xl bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C] text-sm font-bold disabled:opacity-60 cursor-pointer"
            >
              {saving ? t.actions.saving : t.actions.save}
            </button>
          </form>
        )}
      </section>

      {/* Install App PWA Section */}
      <section className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-6 space-y-3">
        <h2 className="text-lg font-bold text-[#0A264C] dark:text-white">
          {t.profile.pwaSectionTitle}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {isInstalled ? t.profile.pwaInstalled : t.profile.pwaNotInstalled}
        </p>
        {!isInstalled && <PWAInstallButton variant="full" />}
      </section>

      {/* My Event Registrations */}
      {firebaseUser && (
        <section className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#0A264C] dark:text-white">
            {t.profile.myRegistrations}
          </h2>
          {registrations.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">{t.profile.noRegistrations}</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-white/10">
              {registrations.map((reg) => (
                <div key={reg.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-[#0A264C] dark:text-white">
                      {reg.eventTitleEn}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {reg.affiliation || reg.email} · {t.status[reg.status]}
                    </p>
                  </div>
                  {reg.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => void handleCancelRegistration(reg.id)}
                      className="text-xs font-semibold text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                    >
                      {t.actions.cancel}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};

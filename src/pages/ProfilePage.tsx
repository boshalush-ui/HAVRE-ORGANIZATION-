import React, { useEffect, useState } from 'react';
import { KeyRound, LogIn, LogOut, ShieldCheck, User } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { ROLE_LABELS } from '../i18n/translations';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { PageHeader } from '../components/PageHeader';
import { usePWAInstall } from '../hooks/usePWAInstall';
import {
  cancelMyEventRegistration,
  claimOwnerWithOneTimeCode,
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
    refreshProfile,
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
  const [claimCode, setClaimCode] = useState('');
  const [claiming, setClaiming] = useState(false);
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
    if (!firebaseUser || saving) return;
    setSaving(true);
    try {
      await updateOwnPreferences({
        displayName: displayName.trim(),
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

  const handleClaimOwner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || claiming || !claimCode.trim()) return;
    setClaiming(true);
    try {
      await claimOwnerWithOneTimeCode(
        {
          uid: firebaseUser.uid,
          email: firebaseUser.email || '',
          emailVerified: firebaseUser.emailVerified,
          displayName: profile?.displayName || firebaseUser.displayName || '',
          photoURL: profile?.photoURL || firebaseUser.photoURL || '',
          preferredLanguage: lang,
        },
        claimCode
      );
      setClaimCode('');
      await refreshProfile();
      showToast(
        lang === 'ar'
          ? 'تم تفعيل دور المالك بنجاح لهذا الحساب (الكود مستخدم الآن ولا يعمل مرة أخرى).'
          : lang === 'ku'
          ? 'دورێ خودانێ ڕێکخراوێ ب سەرکەفتی بۆ ئەڤێ هەژمارێ هاتە چالاککرن (کۆد بۆ ئێک جار بوو).'
          : 'Owner role activated! This one-time code is now permanently locked.',
        'success'
      );
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      if (code === 'EMAIL_NOT_VERIFIED') {
        showToast(
          lang === 'ar'
            ? 'البريد الإلكتروني لهذا الحساب غير موثّق لدى Google.'
            : lang === 'ku'
            ? 'ئیمێلێ ئەڤێ هەژمارێ نە پشتڕاستکرییە.'
            : 'This account email is not verified.',
          'error'
        );
      } else if (code === 'BAD_FORMAT') {
        showToast(
          lang === 'ar'
            ? 'صيغة الكود غير مكتملة. تأكد من نسخ الكود بالكامل (مثال: HVR-XXXX-XXXX-XXXX-XXXX).'
            : lang === 'ku'
            ? 'شێوێ کۆدی نە تمامە. ژ کۆپیکرنا تمام یا کۆدی پشتڕاست بە.'
            : 'Incomplete code format. Make sure you copied the entire code.',
          'error'
        );
      } else if (code.includes('unavailable') || code.includes('network')) {
        showToast(
          lang === 'ar'
            ? 'تعذّر الاتصال بقاعدة البيانات. تحقق من الإنترنت وأعد المحاولة.'
            : lang === 'ku'
            ? 'گرێدان ل گەل داتابەیسێ نەچێبوو. ئینتەرنێتا خۆ بپشکنە.'
            : 'Could not reach the database. Check your connection and try again.',
          'error'
        );
      } else {
        const tag = code.startsWith('CLAIM_FAILED:') ? ` (${code.replace('CLAIM_FAILED:', '')})` : '';
        showToast(
          lang === 'ar'
            ? `الكود غير صحيح أو سبق استخدامه أو تم رفضه من الخادم.${tag}`
            : lang === 'ku'
            ? `کۆد نە دروستە یان پێشتر هاتیە بکارئینان یان هاتیە ڕەتکرن.${tag}`
            : `Invalid code, already used, or rejected by server.${tag}`,
          'error'
        );
      }
    } finally {
      setClaiming(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <PageHeader eyebrow={t.nav.profile} title={t.profile.title} />

      {/* Account Card */}
      <section className="havre-card p-6 sm:p-8 space-y-5">
        {!firebaseUser ? (
          <div className="space-y-4">
            <h2 className="text-lg font-extrabold text-[#0A264C] dark:text-white">
              {t.profile.guestTitle}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t.profile.guestDesc}
            </p>
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="havre-btn-primary"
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
                  className="w-16 h-16 rounded-2xl object-cover shrink-0 ring-1 ring-slate-200 dark:ring-white/10"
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
                <p className="text-xs font-bold text-[#C9840A] dark:text-[#FBCA51] mt-1">
                  {t.profile.roleLabel}: {ROLE_LABELS[isSuperAdmin ? 'super_admin' : (profile?.role || 'user')][lang]}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {isStaff && (
                <button
                  type="button"
                  onClick={() => navigate('admin')}
                  className="havre-btn-primary min-h-[42px] text-xs"
                >
                  <ShieldCheck className="w-4 h-4" />
                  {t.profile.openAdminDashboard}
                </button>
              )}
              <button
                type="button"
                onClick={() => void logout()}
                className="havre-btn-secondary min-h-[42px] text-xs"
              >
                <LogOut className="w-4 h-4" />
                {t.actions.signOut}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Preferences */}
      <section className="havre-card p-6 sm:p-8 space-y-5">
        <h2 className="text-lg font-extrabold text-[#0A264C] dark:text-white">
          {t.profile.preferences}
        </h2>

        {!firebaseUser ? (
          <div className="space-y-2.5">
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
                  className={`py-2.5 min-h-[42px] rounded-xl text-xs font-semibold transition cursor-pointer ${
                    lang === opt.code
                      ? 'bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#061325] shadow-sm'
                      : 'bg-[#F5F7FA] dark:bg-[#12284A] text-slate-700 dark:text-slate-200'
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
              <label className="block text-xs font-semibold mb-1.5">{t.profile.displayName}</label>
              <input
                maxLength={120}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="havre-input max-w-md"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">{t.actions.language}</label>
              <select
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value as Language)}
                className="havre-input max-w-xs"
              >
                <option value="ku">کوردی بادینی (Kurdish Badini)</option>
                <option value="ar">العربية (Arabic)</option>
                <option value="en">English</option>
              </select>
            </div>

            <div className="space-y-3 pt-1">
              <label className="flex items-center gap-3 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={emailNotifications}
                  onChange={(e) => setEmailNotifications(e.target.checked)}
                  className="w-4 h-4 accent-[#0A264C] dark:accent-[#F6AA20]"
                />
                <span>{t.profile.emailNotifications}</span>
              </label>
              <label className="flex items-center gap-3 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={eventAlerts}
                  onChange={(e) => setEventAlerts(e.target.checked)}
                  className="w-4 h-4 accent-[#0A264C] dark:accent-[#F6AA20]"
                />
                <span>{t.profile.eventAlerts}</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="havre-btn-primary"
            >
              {saving ? t.actions.saving : t.actions.save}
            </button>
          </form>
        )}
      </section>

      {/* One-Time Owner Claim Code (shown only until claimed) */}
      {firebaseUser && profile?.role !== 'super_admin' && (
        <section className="havre-card p-6 sm:p-7 space-y-4">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#F6AA20]/15 flex items-center justify-center shrink-0">
              <KeyRound className="w-5 h-5 text-[#C9840A] dark:text-[#FBCA51]" />
            </span>
            <div className="space-y-1">
              <h2 className="text-base sm:text-lg font-extrabold text-[#0A264C] dark:text-white">
                {lang === 'ar'
                  ? 'تفعيل دور المالك (كود لمرة واحدة)'
                  : lang === 'ku'
                  ? 'چالاککرنا خودانێ ڕێکخراوێ (کۆدێ ئێک جار)'
                  : 'Claim Owner Role (One-Time Code)'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {lang === 'ar'
                  ? 'أدخل كود التفعيل المخصّص لمرة واحدة لترقية هذا الحساب مباشرةً إلى مالك المنظمة. بعد الاستخدام يُغلق الكود نهائياً في قاعدة البيانات.'
                  : lang === 'ku'
                  ? 'کۆدێ ئێک جار یێ تایبەت بنڤیسە دا کو ئەڤ هەژمارە ببیتە خودانێ ڕێکخراوێ. پشتی بکارئینانێ کۆد ب یەکجاری دئێتە گرتن.'
                  : 'Enter the single-use verification code to promote this account to Organization Owner. Once used, it is permanently sealed.'}
              </p>
            </div>
          </div>

          <form onSubmit={handleClaimOwner} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              dir="ltr"
              required
              autoComplete="off"
              spellCheck={false}
              maxLength={64}
              value={claimCode}
              onChange={(e) => setClaimCode(e.target.value)}
              placeholder="HVR-XXXX-XXXX-XXXX-XXXX"
              className="havre-input font-mono tracking-wider uppercase sm:max-w-sm"
            />
            <button
              type="submit"
              disabled={claiming || !claimCode.trim()}
              className="havre-btn-primary shrink-0"
            >
              {claiming
                ? t.actions.saving
                : lang === 'ar'
                ? 'تفعيل دور المالك'
                : lang === 'ku'
                ? 'چالاککرن'
                : 'Activate Owner Role'}
            </button>
          </form>
        </section>
      )}

      {/* Install App PWA Section */}
      <section className="havre-card p-6 sm:p-7 space-y-3">
        <h2 className="text-lg font-extrabold text-[#0A264C] dark:text-white">
          {t.profile.pwaSectionTitle}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {isInstalled ? t.profile.pwaInstalled : t.profile.pwaNotInstalled}
        </p>
        {!isInstalled && <PWAInstallButton variant="full" />}
      </section>

      {/* My Event Registrations */}
      {firebaseUser && (
        <section className="havre-card p-6 sm:p-7 space-y-4">
          <h2 className="text-lg font-extrabold text-[#0A264C] dark:text-white">
            {t.profile.myRegistrations}
          </h2>
          {registrations.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">{t.profile.noRegistrations}</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-white/[0.08]">
              {registrations.map((reg) => (
                <div key={reg.id} className="py-3.5 flex flex-wrap items-center justify-between gap-2">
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
                      className="text-xs font-bold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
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

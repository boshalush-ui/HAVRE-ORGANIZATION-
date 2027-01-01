import React, { useEffect, useState } from 'react';
import { ExternalLink, ShieldAlert } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import {
  fetchMyContactMessages,
  fetchOrgSettings,
  submitContactMessage,
} from '../lib/firestoreService';
import {
  isValidSafeHttpsUrl,
  type ContactMessage,
  type ContactMessageType,
  type OrgSettings,
} from '../types';

export const ContactPage: React.FC = () => {
  const { t, firebaseUser, profile, signInWithGoogle, showToast } = useApp();
  const [settings, setSettings] = useState<OrgSettings | null>(null);
  const [messages, setMessages] = useState<ContactMessage[]>([]);

  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [type, setType] = useState<ContactMessageType>('general_inquiry');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchOrgSettings()
      .then(setSettings)
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!firebaseUser) {
      setMessages([]);
      return;
    }
    setSenderName(profile?.displayName || firebaseUser.displayName || '');
    setSenderEmail(profile?.email || firebaseUser.email || '');
    fetchMyContactMessages(firebaseUser.uid)
      .then(setMessages)
      .catch(() => {});
  }, [firebaseUser, profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    setSubmitting(true);
    try {
      await submitContactMessage(firebaseUser.uid, {
        senderName,
        senderEmail,
        type,
        subject,
        message,
      });
      showToast(t.contact.sendSuccess, 'success');
      setSubject('');
      setMessage('');
      const refreshed = await fetchMyContactMessages(firebaseUser.uid);
      setMessages(refreshed);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to send message', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const socialLinks = settings
    ? [
        { label: 'Facebook', url: settings.facebookUrl },
        { label: 'Instagram', url: settings.instagramUrl },
        { label: 'YouTube', url: settings.youtubeUrl },
        { label: 'Telegram', url: settings.telegramUrl },
        { label: 'LinkedIn', url: settings.linkedinUrl },
        { label: 'Website', url: settings.websiteUrl },
      ].filter((s) => s.url && isValidSafeHttpsUrl(s.url))
    : [];

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A264C] dark:text-white">
          {t.contact.title}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl">
          {t.contact.subtitle}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Form */}
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-6 sm:p-8">
          {!firebaseUser ? (
            <div className="text-center space-y-4 py-8">
              <p className="text-sm text-slate-600 dark:text-slate-300">{t.contact.signInToSend}</p>
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="px-5 py-2.5 min-h-[44px] rounded-xl bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C] text-sm font-bold cursor-pointer"
              >
                {t.actions.signIn}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">{t.events.fullName} *</label>
                  <input
                    required
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-lg bg-[#F6F8FB] dark:bg-[#132B4F] border border-slate-200 dark:border-white/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{t.events.email} *</label>
                  <input
                    required
                    type="email"
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-lg bg-[#F6F8FB] dark:bg-[#132B4F] border border-slate-200 dark:border-white/15 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">{t.contact.subject} *</label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {(['general_inquiry', 'school_collaboration', 'suggestion'] as const).map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setType(item)}
                      className={`px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-semibold transition cursor-pointer ${
                        type === item
                          ? 'bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C]'
                          : 'bg-slate-100 dark:bg-[#132B4F] text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {t.contact.types[item]}
                    </button>
                  ))}
                </div>
                <input
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-lg bg-[#F6F8FB] dark:bg-[#132B4F] border border-slate-200 dark:border-white/15 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">{t.contact.message} *</label>
                <textarea
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full p-3 rounded-lg bg-[#F6F8FB] dark:bg-[#132B4F] border border-slate-200 dark:border-white/15 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 min-h-[44px] rounded-xl bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C] text-sm font-bold disabled:opacity-60 cursor-pointer"
              >
                {submitting ? t.actions.saving : t.actions.submit}
              </button>
            </form>
          )}
        </div>

        {/* Sidebar Info */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-6 space-y-3">
            <h2 className="text-lg font-bold text-[#0A264C] dark:text-white">
              {t.contact.socialTitle}
            </h2>
            {socialLinks.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.contact.noSocialConfigured}
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {socialLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#F6F8FB] dark:bg-[#132B4F] text-sm font-semibold text-[#0A264C] dark:text-white hover:border-[#F6AA20] border border-transparent transition"
                  >
                    <span>{link.label}</span>
                    <ExternalLink className="w-4 h-4 text-[#F6AA20]" />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-[#EEF3F9] dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-6 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-[#1F3D64] dark:text-[#FBCA51] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-[#0A264C] dark:text-white">
                {t.contact.supportTitle}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {t.contact.supportBody}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* User Submitted Messages */}
      {firebaseUser && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-[#0A264C] dark:text-white">
            {t.contact.myMessagesTitle}
          </h2>
          {messages.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#0D203B] border border-dashed border-slate-300 dark:border-white/15 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              {t.contact.emptyMessages}
            </div>
          ) : (
            <div className="space-y-3">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-5 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{t.contact.types[msg.type]}</span>
                    <span className="font-semibold text-[#0A264C] dark:text-[#FBCA51]">
                      {t.status[msg.status]}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#0A264C] dark:text-white">{msg.subject}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap">
                    {msg.message}
                  </p>
                  {msg.adminReply && (
                    <div className="p-3 rounded-xl bg-[#F6F8FB] dark:bg-[#132B4F] text-xs">
                      <span className="font-bold text-[#1F3D64] dark:text-[#FBCA51]">
                        {t.schools.adminResponse}:{' '}
                      </span>
                      <span className="text-slate-700 dark:text-slate-200">{msg.adminReply}</span>
                    </div>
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

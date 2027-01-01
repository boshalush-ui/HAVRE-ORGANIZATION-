import React, { useEffect, useState } from 'react';
import { ExternalLink, ShieldAlert } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { PageHeader } from '../components/PageHeader';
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
    if (!firebaseUser || submitting) return;
    setSubmitting(true);
    try {
      await submitContactMessage(firebaseUser.uid, {
        senderName: senderName.trim(),
        senderEmail: senderEmail.trim(),
        type,
        subject: subject.trim(),
        message: message.trim(),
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
    <div className="space-y-9">
      <PageHeader
        eyebrow={t.nav.contact}
        title={t.contact.title}
        subtitle={t.contact.subtitle}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Form */}
        <div className="lg:col-span-7 havre-card p-6 sm:p-8">
          {!firebaseUser ? (
            <div className="text-center space-y-4 py-10">
              <p className="text-sm text-slate-600 dark:text-slate-300">{t.contact.signInToSend}</p>
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="havre-btn-primary"
              >
                {t.actions.signIn}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">{t.events.fullName} *</label>
                  <input
                    required
                    maxLength={120}
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    className="havre-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">{t.events.email} *</label>
                  <input
                    required
                    type="email"
                    maxLength={200}
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    className="havre-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-2">{t.contact.subject} *</label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {(['general_inquiry', 'school_collaboration', 'suggestion'] as const).map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setType(item)}
                      className={`px-3.5 py-2 min-h-[38px] rounded-xl text-xs font-semibold transition cursor-pointer ${
                        type === item
                          ? 'bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#061325] shadow-sm'
                          : 'bg-[#F5F7FA] dark:bg-[#12284A] text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-[#1A355E]'
                      }`}
                    >
                      {t.contact.types[item]}
                    </button>
                  ))}
                </div>
                <input
                  required
                  maxLength={200}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="havre-input"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">{t.contact.message} *</label>
                <textarea
                  required
                  rows={5}
                  maxLength={3000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="havre-textarea"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="havre-btn-primary"
              >
                {submitting ? t.actions.saving : t.actions.submit}
              </button>
            </form>
          )}
        </div>

        {/* Sidebar Info */}
        <div className="lg:col-span-5 space-y-5">
          <div className="havre-card p-6 sm:p-7 space-y-4">
            <h2 className="text-lg font-extrabold text-[#0A264C] dark:text-white">
              {t.contact.socialTitle}
            </h2>
            {socialLinks.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.contact.noSocialConfigured}
              </p>
            ) : (
              <div className="flex flex-col gap-2.5">
                {socialLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between px-4 py-3 rounded-xl bg-[#F5F7FA] dark:bg-[#12284A] text-sm font-semibold text-[#0A264C] dark:text-white hover:border-[#F6AA20] border border-transparent transition"
                  >
                    <span>{link.label}</span>
                    <ExternalLink className="w-4 h-4 text-[#F6AA20]" />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="havre-card p-6 flex items-start gap-3.5 bg-[#EEF3F9]/75 dark:bg-[#0C1E38]">
            <span className="w-10 h-10 rounded-xl bg-[#0A264C]/10 dark:bg-[#F6AA20]/15 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5 text-[#0A264C] dark:text-[#FBCA51]" />
            </span>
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
          <h2 className="text-xl font-extrabold text-[#0A264C] dark:text-white">
            {t.contact.myMessagesTitle}
          </h2>
          {messages.length === 0 ? (
            <div className="havre-card border-dashed p-10 text-center text-sm text-slate-500 dark:text-slate-400">
              {t.contact.emptyMessages}
            </div>
          ) : (
            <div className="space-y-3.5">
              {messages.map((msg) => (
                <div key={msg.id} className="havre-card p-6 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{t.contact.types[msg.type]}</span>
                    <span className="font-bold text-[#C9840A] dark:text-[#FBCA51]">
                      {t.status[msg.status]}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#0A264C] dark:text-white">{msg.subject}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                    {msg.message}
                  </p>
                  {msg.adminReply && (
                    <div className="p-3.5 rounded-xl bg-[#F5F7FA] dark:bg-[#12284A] text-xs mt-1">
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

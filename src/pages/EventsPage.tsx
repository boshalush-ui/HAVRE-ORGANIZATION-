import React, { useEffect, useMemo, useState } from 'react';
import { CalendarDays, MapPin, Users, X } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import {
  fetchMyEventRegistrations,
  fetchPublishedEvents,
  submitEventRegistration,
} from '../lib/firestoreService';
import { SafeImage } from '../components/SafeImage';
import { PageHeader } from '../components/PageHeader';
import { pickLocalized, type EventType, type HavreEvent } from '../types';

export const EventsPage: React.FC = () => {
  const { lang, t, firebaseUser, profile, signInWithGoogle, showToast } = useApp();
  const [events, setEvents] = useState<HavreEvent[]>([]);
  const [registeredIds, setRegisteredIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [timingTab, setTimingTab] = useState<'upcoming' | 'previous'>('upcoming');
  const [typeFilter, setTypeFilter] = useState<EventType | 'all'>('all');
  const [selectedEvent, setSelectedEvent] = useState<HavreEvent | null>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [affiliation, setAffiliation] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const list = await fetchPublishedEvents(60);
        if (active) setEvents(list);
      } catch (err) {
        console.error('Events load error:', err);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!firebaseUser) {
      setRegisteredIds(new Set());
      return;
    }
    fetchMyEventRegistrations(firebaseUser.uid)
      .then((regs) => {
        setRegisteredIds(new Set(regs.filter((r) => r.status !== 'cancelled').map((r) => r.eventId)));
      })
      .catch(() => {});
  }, [firebaseUser]);

  useEffect(() => {
    if (!selectedEvent) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedEvent(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [selectedEvent]);

  const openRegistrationModal = (evt: HavreEvent) => {
    setSelectedEvent(evt);
    setFullName(profile?.displayName || firebaseUser?.displayName || '');
    setEmail(profile?.email || firebaseUser?.email || '');
    setPhone('');
    setAffiliation('');
    setNotes('');
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvent || !firebaseUser || submitting) return;
    setSubmitting(true);
    try {
      await submitEventRegistration(firebaseUser.uid, {
        eventId: selectedEvent.id,
        eventTitleEn: selectedEvent.title.en || selectedEvent.title.ku || selectedEvent.title.ar,
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        affiliation: affiliation.trim(),
        notes: notes.trim(),
      });
      setRegisteredIds((prev) => new Set(prev).add(selectedEvent.id));
      showToast(t.events.registrationSaved, 'success');
      setSelectedEvent(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to register', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredEvents = useMemo(() => {
    return events.filter((evt) => {
      if (evt.timing !== timingTab) return false;
      if (typeFilter !== 'all' && evt.eventType !== typeFilter) return false;
      return true;
    });
  }, [events, timingTab, typeFilter]);

  return (
    <div className="space-y-9">
      <PageHeader
        eyebrow={t.nav.events}
        title={t.events.title}
        subtitle={t.events.subtitle}
      >
        <div className="inline-flex bg-slate-200/75 dark:bg-white/[0.08] p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setTimingTab('upcoming')}
            className={`px-4 py-2 min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer ${
              timingTab === 'upcoming'
                ? 'bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#061325] shadow-sm'
                : 'text-slate-700 dark:text-slate-200'
            }`}
          >
            {t.events.upcoming}
          </button>
          <button
            type="button"
            onClick={() => setTimingTab('previous')}
            className={`px-4 py-2 min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer ${
              timingTab === 'previous'
                ? 'bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#061325] shadow-sm'
                : 'text-slate-700 dark:text-slate-200'
            }`}
          >
            {t.events.previous}
          </button>
        </div>
      </PageHeader>

      {/* Type Filters */}
      <div className="flex flex-wrap gap-2">
        {(['all', 'seminar', 'school_visit', 'campaign', 'workshop'] as const).map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setTypeFilter(type)}
            className={`px-3.5 py-2 min-h-[38px] rounded-xl text-xs font-semibold transition cursor-pointer ${
              typeFilter === type
                ? 'bg-[#1F3D64] text-white dark:bg-white dark:text-[#0A264C] shadow-sm'
                : 'bg-white dark:bg-[#0C1E38] text-slate-600 dark:text-slate-300 border border-slate-200/90 dark:border-white/[0.09] hover:border-[#F6AA20]'
            }`}
          >
            {type === 'all' ? t.events.allTypes : t.events[type]}
          </button>
        ))}
      </div>

      {/* Events List */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map((k) => (
            <div key={k} className="h-72 rounded-2xl bg-slate-200/60 dark:bg-white/5 animate-pulse" />
          ))}
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="havre-card border-dashed p-12 text-center space-y-3">
          <CalendarDays className="w-9 h-9 mx-auto text-slate-400" />
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {timingTab === 'upcoming' ? t.events.emptyUpcoming : t.events.emptyPrevious}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredEvents.map((evt) => {
            const isRegistered = registeredIds.has(evt.id);
            return (
              <article
                key={evt.id}
                className="group havre-card overflow-hidden flex flex-col"
              >
                <SafeImage src={evt.coverImageUrl} alt={pickLocalized(evt.title, lang)} />
                <div className="p-6 flex-1 flex flex-col space-y-3.5">
                  <div className="text-xs font-semibold text-[#C9840A] dark:text-[#FBCA51] tabular-nums">
                    {t.events[evt.eventType]}
                    <span aria-hidden="true" className="text-slate-400"> · </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {evt.eventDate} {evt.eventTime ? `· ${evt.eventTime}` : ''}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-[#0A264C] dark:text-white leading-snug">
                    {pickLocalized(evt.title, lang)}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {pickLocalized(evt.description, lang)}
                  </p>

                  <div className="space-y-2 pt-2 text-xs text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-white/[0.06]">
                    <div className="flex items-center gap-2.5">
                      <MapPin className="w-4 h-4 text-[#F6AA20] shrink-0" />
                      <span>{pickLocalized(evt.location, lang)}</span>
                    </div>
                    <div className="flex items-center gap-2.5 tabular-nums">
                      <Users className="w-4 h-4 text-[#F6AA20] shrink-0" />
                      <span>
                        {t.events.capacity}: {evt.capacity > 0 ? evt.capacity : t.events.unlimited}
                      </span>
                    </div>
                  </div>

                  {evt.timing === 'previous' && pickLocalized(evt.outcomeReport, lang) && (
                    <div className="mt-1 p-4 rounded-xl bg-[#F5F7FA] dark:bg-[#12284A] border border-slate-200/80 dark:border-white/[0.08]">
                      <p className="text-xs font-bold text-[#0A264C] dark:text-[#FBCA51] mb-1">
                        {t.events.outcomeReport}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                        {pickLocalized(evt.outcomeReport, lang)}
                      </p>
                    </div>
                  )}

                  {evt.timing === 'upcoming' && (
                    <div className="mt-auto pt-3">
                      {isRegistered ? (
                        <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                          {t.events.alreadyRegistered}
                        </p>
                      ) : !evt.registrationOpen ? (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {t.events.registrationClosed}
                        </p>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openRegistrationModal(evt)}
                          className="havre-btn-primary text-xs"
                        >
                          {t.actions.register}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Registration Modal */}
      {selectedEvent && (
        <div
          className="fixed inset-0 z-50 bg-[#061325]/70 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedEvent(null)}
        >
          <div
            className="w-full max-w-md havre-card p-6 sm:p-7 max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 mb-5 pb-3 border-b border-slate-100 dark:border-white/[0.08]">
              <div>
                <h2 className="text-lg font-extrabold text-[#0A264C] dark:text-white">
                  {t.events.registerTitle}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {pickLocalized(selectedEvent.title, lang)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                aria-label={t.actions.close}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!firebaseUser ? (
              <div className="space-y-4 py-5 text-center">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {t.events.signInToRegister}
                </p>
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="havre-btn-primary"
                >
                  {t.actions.signIn}
                </button>
              </div>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                    {t.events.fullName} *
                  </label>
                  <input
                    required
                    maxLength={120}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="havre-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                    {t.events.email} *
                  </label>
                  <input
                    required
                    type="email"
                    maxLength={200}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="havre-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                    {t.events.phone}
                  </label>
                  <input
                    maxLength={40}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    dir="ltr"
                    className="havre-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                    {t.events.affiliation}
                  </label>
                  <input
                    maxLength={180}
                    value={affiliation}
                    onChange={(e) => setAffiliation(e.target.value)}
                    className="havre-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                    {t.events.notes}
                  </label>
                  <textarea
                    rows={3}
                    maxLength={1000}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="havre-textarea"
                  />
                </div>
                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedEvent(null)}
                    className="havre-btn-secondary"
                  >
                    {t.actions.cancel}
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="havre-btn-primary"
                  >
                    {submitting ? t.actions.saving : t.actions.submit}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

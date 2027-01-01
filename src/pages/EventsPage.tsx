import React, { useEffect, useMemo, useState } from 'react';
import { CalendarDays, MapPin, Users, X } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import {
  fetchMyEventRegistrations,
  fetchPublishedEvents,
  submitEventRegistration,
} from '../lib/firestoreService';
import { SafeImage } from '../components/SafeImage';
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
    if (!selectedEvent || !firebaseUser) return;
    setSubmitting(true);
    try {
      await submitEventRegistration(firebaseUser.uid, {
        eventId: selectedEvent.id,
        eventTitleEn: selectedEvent.title.en || selectedEvent.title.ku || selectedEvent.title.ar,
        fullName,
        email,
        phone,
        affiliation,
        notes,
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
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A264C] dark:text-white">
          {t.events.title}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl">
          {t.events.subtitle}
        </p>
      </header>

      {/* Timing & Type Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex bg-slate-200/70 dark:bg-white/10 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setTimingTab('upcoming')}
            className={`px-4 py-2 min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer ${
              timingTab === 'upcoming'
                ? 'bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C]'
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
                ? 'bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C]'
                : 'text-slate-700 dark:text-slate-200'
            }`}
          >
            {t.events.previous}
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {(['all', 'seminar', 'school_visit', 'campaign', 'workshop'] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setTypeFilter(type)}
              className={`px-3 py-2 min-h-[40px] rounded-lg text-xs font-semibold transition cursor-pointer ${
                typeFilter === type
                  ? 'bg-[#1F3D64] text-white dark:bg-white dark:text-[#0A264C]'
                  : 'bg-white dark:bg-[#0D203B] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/10'
              }`}
            >
              {type === 'all' ? t.events.allTypes : t.events[type]}
            </button>
          ))}
        </div>
      </div>

      {/* Events List */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map((k) => (
            <div key={k} className="h-64 rounded-2xl bg-slate-200/60 dark:bg-white/5 animate-pulse" />
          ))}
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#0D203B] border border-dashed border-slate-300 dark:border-white/15 p-10 text-center space-y-2">
          <CalendarDays className="w-8 h-8 mx-auto text-slate-400" />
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
                className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 overflow-hidden flex flex-col"
              >
                <SafeImage src={evt.coverImageUrl} alt={pickLocalized(evt.title, lang)} />
                <div className="p-6 flex-1 flex flex-col space-y-3">
                  <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {t.events[evt.eventType]} · {evt.eventDate}{' '}
                    {evt.eventTime ? `· ${evt.eventTime}` : ''}
                  </div>
                  <h2 className="text-lg font-bold text-[#0A264C] dark:text-white">
                    {pickLocalized(evt.title, lang)}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {pickLocalized(evt.description, lang)}
                  </p>

                  <div className="space-y-1.5 pt-2 text-xs text-slate-600 dark:text-slate-300">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#F6AA20] shrink-0" />
                      <span>{pickLocalized(evt.location, lang)}</span>
                    </div>
                    <div className="flex items-center gap-2 tabular-nums">
                      <Users className="w-4 h-4 text-[#F6AA20] shrink-0" />
                      <span>
                        {t.events.capacity}: {evt.capacity > 0 ? evt.capacity : t.events.unlimited}
                      </span>
                    </div>
                  </div>

                  {evt.timing === 'previous' && pickLocalized(evt.outcomeReport, lang) && (
                    <div className="mt-2 p-4 rounded-xl bg-[#F6F8FB] dark:bg-[#132B4F] border border-slate-200/80 dark:border-white/10">
                      <p className="text-xs font-bold text-[#0A264C] dark:text-[#FBCA51] mb-1">
                        {t.events.outcomeReport}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                        {pickLocalized(evt.outcomeReport, lang)}
                      </p>
                    </div>
                  )}

                  {evt.timing === 'upcoming' && (
                    <div className="mt-auto pt-4">
                      {isRegistered ? (
                        <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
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
                          className="px-4 py-2.5 min-h-[44px] rounded-xl bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C] text-xs font-bold hover:opacity-90 transition cursor-pointer"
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
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedEvent(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/15 p-6 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h2 className="text-lg font-bold text-[#0A264C] dark:text-white">
                  {t.events.registerTitle}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {pickLocalized(selectedEvent.title, lang)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                aria-label={t.actions.close}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!firebaseUser ? (
              <div className="space-y-4 py-4 text-center">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {t.events.signInToRegister}
                </p>
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="px-5 py-2.5 min-h-[44px] rounded-xl bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C] text-sm font-bold cursor-pointer"
                >
                  {t.actions.signIn}
                </button>
              </div>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    {t.events.fullName} *
                  </label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-lg bg-[#F6F8FB] dark:bg-[#132B4F] border border-slate-200 dark:border-white/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    {t.events.email} *
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-lg bg-[#F6F8FB] dark:bg-[#132B4F] border border-slate-200 dark:border-white/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    {t.events.phone}
                  </label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    dir="ltr"
                    className="w-full min-h-[42px] px-3 rounded-lg bg-[#F6F8FB] dark:bg-[#132B4F] border border-slate-200 dark:border-white/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    {t.events.affiliation}
                  </label>
                  <input
                    value={affiliation}
                    onChange={(e) => setAffiliation(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-lg bg-[#F6F8FB] dark:bg-[#132B4F] border border-slate-200 dark:border-white/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    {t.events.notes}
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full p-3 rounded-lg bg-[#F6F8FB] dark:bg-[#132B4F] border border-slate-200 dark:border-white/15 text-sm"
                  />
                </div>
                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedEvent(null)}
                    className="px-4 py-2 min-h-[42px] rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    {t.actions.cancel}
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 min-h-[42px] rounded-lg bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C] text-sm font-bold disabled:opacity-60 cursor-pointer"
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

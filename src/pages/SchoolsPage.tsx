import React, { useEffect, useState } from 'react';
import { School as SchoolIcon, Clock } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import {
  fetchActiveSchools,
  fetchMySchoolRequests,
  submitSchoolRequest,
} from '../lib/firestoreService';
import { PROPOSED_SEMINAR_FORMAT, SCHOOL_ACTIVITY_PROCEDURES } from '../data/orgFramework';
import { pickLocalized, type School, type SchoolRequest, type SchoolRequestType } from '../types';

export const SchoolsPage: React.FC = () => {
  const { lang, t, firebaseUser, profile, signInWithGoogle, showToast } = useApp();
  const [tab, setTab] = useState<'directory' | 'request' | 'my_requests'>('directory');
  const [schools, setSchools] = useState<School[]>([]);
  const [myRequests, setMyRequests] = useState<SchoolRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const [requesterName, setRequesterName] = useState('');
  const [requesterEmail, setRequesterEmail] = useState('');
  const [requesterPhone, setRequesterPhone] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [district, setDistrict] = useState('');
  const [requestType, setRequestType] = useState<SchoolRequestType>('seminar');
  const [preferredDate, setPreferredDate] = useState('');
  const [studentCount, setStudentCount] = useState<number>(30);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const list = await fetchActiveSchools(60);
        if (active) setSchools(list);
      } catch (err) {
        console.error('Schools load error:', err);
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
      setMyRequests([]);
      return;
    }
    setRequesterName(profile?.displayName || firebaseUser.displayName || '');
    setRequesterEmail(profile?.email || firebaseUser.email || '');
    fetchMySchoolRequests(firebaseUser.uid)
      .then(setMyRequests)
      .catch(() => {});
  }, [firebaseUser, profile]);

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    setSubmitting(true);
    try {
      await submitSchoolRequest(firebaseUser.uid, {
        requesterName,
        requesterEmail,
        requesterPhone,
        schoolName,
        district,
        requestType,
        preferredDate,
        studentCount,
        notes,
      });
      showToast(t.schools.requestSaved, 'success');
      setSchoolName('');
      setDistrict('');
      setPreferredDate('');
      setNotes('');
      const refreshed = await fetchMySchoolRequests(firebaseUser.uid);
      setMyRequests(refreshed);
      setTab('my_requests');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to submit request', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A264C] dark:text-white">
          {t.schools.title}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl">
          {t.schools.subtitle}
        </p>
      </header>

      <div className="inline-flex flex-wrap bg-slate-200/70 dark:bg-white/10 p-1 rounded-xl gap-1">
        {([
          { id: 'directory', label: t.schools.directoryTab },
          { id: 'request', label: t.schools.requestTab },
          { id: 'my_requests', label: t.schools.myRequestsTab },
        ] as const).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-4 py-2 min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer ${
              tab === item.id
                ? 'bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C]'
                : 'text-slate-700 dark:text-slate-200'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'directory' && (
        loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[1, 2].map((k) => (
              <div key={k} className="h-44 rounded-2xl bg-slate-200/60 dark:bg-white/5 animate-pulse" />
            ))}
          </div>
        ) : schools.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#0D203B] border border-dashed border-slate-300 dark:border-white/15 p-10 text-center space-y-2">
            <SchoolIcon className="w-8 h-8 mx-auto text-slate-400" />
            <p className="text-sm text-slate-600 dark:text-slate-300">{t.schools.emptyDirectory}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {schools.map((sch) => (
              <article
                key={sch.id}
                className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-6 space-y-3"
              >
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {t.schools.educationLevels[sch.educationLevel]} · {pickLocalized(sch.district, lang)}
                </div>
                <h2 className="text-lg font-bold text-[#0A264C] dark:text-white">
                  {pickLocalized(sch.name, lang)}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {pickLocalized(sch.description, lang)}
                </p>
                {pickLocalized(sch.cooperationHistory, lang) && (
                  <div className="pt-3 border-t border-slate-100 dark:border-white/10">
                    <p className="text-xs font-bold text-[#1F3D64] dark:text-[#FBCA51] mb-1">
                      {t.schools.cooperationHistory}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                      {pickLocalized(sch.cooperationHistory, lang)}
                    </p>
                  </div>
                )}
              </article>
            ))}
          </div>
        )
      )}

      {tab === 'request' && (
        <div className="max-w-2xl rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-6 sm:p-8">
          {!firebaseUser ? (
            <div className="text-center space-y-4 py-6">
              <p className="text-sm text-slate-600 dark:text-slate-300">{t.schools.signInToRequest}</p>
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="px-5 py-2.5 min-h-[44px] rounded-xl bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C] text-sm font-bold cursor-pointer"
              >
                {t.actions.signIn}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmitRequest} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">{t.events.fullName} *</label>
                  <input
                    required
                    value={requesterName}
                    onChange={(e) => setRequesterName(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-lg bg-[#F6F8FB] dark:bg-[#132B4F] border border-slate-200 dark:border-white/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{t.events.email} *</label>
                  <input
                    required
                    type="email"
                    value={requesterEmail}
                    onChange={(e) => setRequesterEmail(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-lg bg-[#F6F8FB] dark:bg-[#132B4F] border border-slate-200 dark:border-white/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{t.events.phone}</label>
                  <input
                    value={requesterPhone}
                    onChange={(e) => setRequesterPhone(e.target.value)}
                    dir="ltr"
                    className="w-full min-h-[42px] px-3 rounded-lg bg-[#F6F8FB] dark:bg-[#132B4F] border border-slate-200 dark:border-white/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{t.schools.schoolName} *</label>
                  <input
                    required
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-lg bg-[#F6F8FB] dark:bg-[#132B4F] border border-slate-200 dark:border-white/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{t.schools.district}</label>
                  <input
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-lg bg-[#F6F8FB] dark:bg-[#132B4F] border border-slate-200 dark:border-white/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{t.schools.requestTab}</label>
                  <select
                    value={requestType}
                    onChange={(e) => setRequestType(e.target.value as SchoolRequestType)}
                    className="w-full min-h-[42px] px-3 rounded-lg bg-[#F6F8FB] dark:bg-[#132B4F] border border-slate-200 dark:border-white/15 text-sm"
                  >
                    <option value="cooperation">{t.schools.requestTypes.cooperation}</option>
                    <option value="seminar">{t.schools.requestTypes.seminar}</option>
                    <option value="school_visit">{t.schools.requestTypes.school_visit}</option>
                    <option value="workshop">{t.schools.requestTypes.workshop}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{t.schools.preferredDate}</label>
                  <input
                    type="date"
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-lg bg-[#F6F8FB] dark:bg-[#132B4F] border border-slate-200 dark:border-white/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{t.schools.studentCount}</label>
                  <input
                    type="number"
                    min={0}
                    max={10000}
                    value={studentCount}
                    onChange={(e) => setStudentCount(Number(e.target.value))}
                    className="w-full min-h-[42px] px-3 rounded-lg bg-[#F6F8FB] dark:bg-[#132B4F] border border-slate-200 dark:border-white/15 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">{t.events.notes}</label>
                <textarea
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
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
      )}

      {tab === 'my_requests' && (
        !firebaseUser ? (
          <div className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-10 text-center space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-300">{t.schools.signInToRequest}</p>
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="px-5 py-2.5 min-h-[44px] rounded-xl bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C] text-sm font-bold cursor-pointer"
            >
              {t.actions.signIn}
            </button>
          </div>
        ) : myRequests.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#0D203B] border border-dashed border-slate-300 dark:border-white/15 p-10 text-center text-sm text-slate-600 dark:text-slate-300">
            {t.schools.emptyRequests}
          </div>
        ) : (
          <div className="space-y-4">
            {myRequests.map((req) => (
              <div
                key={req.id}
                className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-5 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    {t.schools.requestTypes[req.requestType]} · {req.preferredDate || '-'}
                  </span>
                  <span className="font-semibold text-[#0A264C] dark:text-[#FBCA51]">
                    {t.status[req.status]}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[#0A264C] dark:text-white">
                  {req.schoolName} {req.district ? `— ${req.district}` : ''}
                </h3>
                {req.notes && (
                  <p className="text-sm text-slate-600 dark:text-slate-300">{req.notes}</p>
                )}
                {req.adminNotes && (
                  <div className="mt-2 p-3 rounded-xl bg-[#F6F8FB] dark:bg-[#132B4F] text-xs">
                    <span className="font-bold text-[#1F3D64] dark:text-[#FBCA51]">
                      {t.schools.adminResponse}:{' '}
                    </span>
                    <span className="text-slate-700 dark:text-slate-200">{req.adminNotes}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )
      )}

      {/* School Activities & Procedures (10 Steps) */}
      <section className="pt-6 border-t border-slate-200 dark:border-white/10 space-y-5">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-[#0A264C] dark:text-white">
            {t.framework.proceduresTitle}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {t.framework.proceduresSubtitle}
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {SCHOOL_ACTIVITY_PROCEDURES.map((step, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-4 space-y-1.5"
            >
              <span className="text-xs font-extrabold text-[#F6AA20] tabular-nums">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <p className="text-xs sm:text-sm font-medium text-[#0A264C] dark:text-slate-100 leading-snug">
                {step[lang]}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Proposed 40-Minute Seminar Structure */}
      <section className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-[#F6AA20] shrink-0 mt-1" />
            <div className="space-y-0.5">
              <h2 className="text-lg font-bold text-[#0A264C] dark:text-white">
                {t.framework.seminarFormatTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.framework.seminarFormatNote}
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-[#F6AA20] shrink-0">
            {t.framework.proposedBadge}
          </span>
        </div>
        <div className="flex h-3 w-full rounded-full overflow-hidden bg-slate-200 dark:bg-white/10">
          {PROPOSED_SEMINAR_FORMAT.map((seg, idx) => {
            const colors = ['bg-[#0A264C]', 'bg-[#1F3D64]', 'bg-[#F6AA20]', 'bg-[#FBCA51]', 'bg-slate-400'];
            const flexRatios = ['flex-1', 'flex-[3]', 'flex-[2]', 'flex-1', 'flex-1'];
            return (
              <div
                key={idx}
                className={`${colors[idx % colors.length]} ${flexRatios[idx % flexRatios.length]}`}
                title={`${seg.minutes} ${t.framework.minutesUnit}: ${seg.label[lang]}`}
              />
            );
          })}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {PROPOSED_SEMINAR_FORMAT.map((seg, idx) => (
            <div
              key={idx}
              className="rounded-xl bg-[#F6F8FB] dark:bg-[#132B4F] p-3.5 space-y-1"
            >
              <div className="text-xs font-extrabold text-[#1F3D64] dark:text-[#FBCA51] tabular-nums">
                {seg.minutes} {t.framework.minutesUnit}
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-200 leading-snug">
                {seg.label[lang]}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

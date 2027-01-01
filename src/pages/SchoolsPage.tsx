import React, { useEffect, useState } from 'react';
import { School as SchoolIcon, Clock } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import {
  fetchActiveSchools,
  fetchMySchoolRequests,
  submitSchoolRequest,
} from '../lib/firestoreService';
import { PageHeader } from '../components/PageHeader';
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
    if (!firebaseUser || submitting) return;
    setSubmitting(true);
    try {
      await submitSchoolRequest(firebaseUser.uid, {
        requesterName: requesterName.trim(),
        requesterEmail: requesterEmail.trim(),
        requesterPhone: requesterPhone.trim(),
        schoolName: schoolName.trim(),
        district: district.trim(),
        requestType,
        preferredDate,
        studentCount,
        notes: notes.trim(),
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
    <div className="space-y-10">
      <PageHeader
        eyebrow={t.nav.schools}
        title={t.schools.title}
        subtitle={t.schools.subtitle}
      >
        <div className="inline-flex flex-wrap bg-slate-200/75 dark:bg-white/[0.08] p-1 rounded-xl gap-1">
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
                  ? 'bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#061325] shadow-sm'
                  : 'text-slate-700 dark:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </PageHeader>

      {tab === 'directory' && (
        loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2].map((k) => (
              <div key={k} className="h-44 rounded-2xl bg-slate-200/60 dark:bg-white/5 animate-pulse" />
            ))}
          </div>
        ) : schools.length === 0 ? (
          <div className="havre-card border-dashed p-12 text-center space-y-3">
            <SchoolIcon className="w-9 h-9 mx-auto text-slate-400" />
            <p className="text-sm text-slate-600 dark:text-slate-300">{t.schools.emptyDirectory}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {schools.map((sch) => (
              <article key={sch.id} className="havre-card p-6 space-y-3">
                <div className="text-xs font-semibold text-[#C9840A] dark:text-[#FBCA51]">
                  {t.schools.educationLevels[sch.educationLevel]}
                  <span aria-hidden="true" className="text-slate-400"> · </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {pickLocalized(sch.district, lang)}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-[#0A264C] dark:text-white">
                  {pickLocalized(sch.name, lang)}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {pickLocalized(sch.description, lang)}
                </p>
                {pickLocalized(sch.cooperationHistory, lang) && (
                  <div className="pt-3 border-t border-slate-100 dark:border-white/[0.08]">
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
        <div className="max-w-2xl havre-card p-6 sm:p-8">
          {!firebaseUser ? (
            <div className="text-center space-y-4 py-8">
              <p className="text-sm text-slate-600 dark:text-slate-300">{t.schools.signInToRequest}</p>
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="havre-btn-primary"
              >
                {t.actions.signIn}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmitRequest} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">{t.events.fullName} *</label>
                  <input
                    required
                    maxLength={120}
                    value={requesterName}
                    onChange={(e) => setRequesterName(e.target.value)}
                    className="havre-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">{t.events.email} *</label>
                  <input
                    required
                    type="email"
                    maxLength={200}
                    value={requesterEmail}
                    onChange={(e) => setRequesterEmail(e.target.value)}
                    className="havre-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">{t.events.phone}</label>
                  <input
                    maxLength={40}
                    value={requesterPhone}
                    onChange={(e) => setRequesterPhone(e.target.value)}
                    dir="ltr"
                    className="havre-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">{t.schools.schoolName} *</label>
                  <input
                    required
                    maxLength={180}
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    className="havre-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">{t.schools.district}</label>
                  <input
                    maxLength={120}
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="havre-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">{t.schools.requestTab}</label>
                  <select
                    value={requestType}
                    onChange={(e) => setRequestType(e.target.value as SchoolRequestType)}
                    className="havre-input"
                  >
                    <option value="cooperation">{t.schools.requestTypes.cooperation}</option>
                    <option value="seminar">{t.schools.requestTypes.seminar}</option>
                    <option value="school_visit">{t.schools.requestTypes.school_visit}</option>
                    <option value="workshop">{t.schools.requestTypes.workshop}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">{t.schools.preferredDate}</label>
                  <input
                    type="date"
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="havre-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">{t.schools.studentCount}</label>
                  <input
                    type="number"
                    min={0}
                    max={10000}
                    value={studentCount}
                    onChange={(e) => setStudentCount(Number(e.target.value))}
                    className="havre-input tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">{t.events.notes}</label>
                <textarea
                  rows={4}
                  maxLength={2000}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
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
      )}

      {tab === 'my_requests' && (
        !firebaseUser ? (
          <div className="havre-card p-12 text-center space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-300">{t.schools.signInToRequest}</p>
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="havre-btn-primary"
            >
              {t.actions.signIn}
            </button>
          </div>
        ) : myRequests.length === 0 ? (
          <div className="havre-card border-dashed p-12 text-center text-sm text-slate-600 dark:text-slate-300">
            {t.schools.emptyRequests}
          </div>
        ) : (
          <div className="space-y-4">
            {myRequests.map((req) => (
              <div key={req.id} className="havre-card p-6 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    {t.schools.requestTypes[req.requestType]} · {req.preferredDate || '-'}
                  </span>
                  <span className="font-bold text-[#C9840A] dark:text-[#FBCA51]">
                    {t.status[req.status]}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[#0A264C] dark:text-white">
                  {req.schoolName} {req.district ? `— ${req.district}` : ''}
                </h3>
                {req.notes && (
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{req.notes}</p>
                )}
                {req.adminNotes && (
                  <div className="mt-2 p-3.5 rounded-xl bg-[#F5F7FA] dark:bg-[#12284A] text-xs">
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
      <section className="pt-8 border-t border-slate-200/90 dark:border-white/[0.09] space-y-6">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0A264C] dark:text-white tracking-tight">
            {t.framework.proceduresTitle}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {t.framework.proceduresSubtitle}
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {SCHOOL_ACTIVITY_PROCEDURES.map((step, idx) => (
            <div key={idx} className="havre-card p-5 space-y-2">
              <span className="text-xs font-extrabold text-[#C9840A] dark:text-[#FBCA51] tabular-nums">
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
      <section className="havre-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#F6AA20]/15 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5 text-[#C9840A] dark:text-[#FBCA51]" />
            </span>
            <div className="space-y-0.5">
              <h2 className="text-lg font-extrabold text-[#0A264C] dark:text-white">
                {t.framework.seminarFormatTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.framework.seminarFormatNote}
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-[#C9840A] dark:text-[#FBCA51] shrink-0">
            {t.framework.proposedBadge}
          </span>
        </div>
        <div className="flex h-3.5 w-full rounded-full overflow-hidden bg-slate-200 dark:bg-white/10">
          {PROPOSED_SEMINAR_FORMAT.map((seg, idx) => {
            const colors = ['bg-[#0A264C] dark:bg-[#1F3D64]', 'bg-[#1F3D64] dark:bg-[#2F5588]', 'bg-[#F6AA20]', 'bg-[#FBCA51]', 'bg-slate-400 dark:bg-slate-500'];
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {PROPOSED_SEMINAR_FORMAT.map((seg, idx) => (
            <div
              key={idx}
              className="rounded-xl bg-[#F5F7FA] dark:bg-[#12284A] p-4 space-y-1 border border-slate-200/60 dark:border-white/[0.06]"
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

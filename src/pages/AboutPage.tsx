import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone, ShieldCheck, XCircle } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { HavreLogo } from '../components/HavreLogo';
import { fetchOrgSettings, fetchVisibleTeamMembers } from '../lib/firestoreService';
import { OFFICIAL_LEADERSHIP_TEAM } from '../data/officialTeam';
import {
  COOPERATION_PARTNERS_LIST,
  ETHICAL_PRINCIPLES,
  NON_CLINICAL_SERVICES,
  ORG_PROGRAMS,
  ORG_STRUCTURE_POSITIONS,
  ROADMAP_90_DAYS,
} from '../data/orgFramework';
import { isValidSafeHttpsUrl, pickLocalized, type OrgSettings, type TeamMember } from '../types';

export const AboutPage: React.FC = () => {
  const { lang, t } = useApp();
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [settings, setSettings] = useState<OrgSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [members, org] = await Promise.all([
          fetchVisibleTeamMembers(50),
          fetchOrgSettings().catch(() => null),
        ]);
        if (!active) return;
        setTeam(members);
        setSettings(org);
      } catch (err) {
        console.error('About load error:', err);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const hasContactDetails =
    settings &&
    (settings.email ||
      settings.phone ||
      pickLocalized(settings.address, lang) ||
      pickLocalized(settings.workingHours, lang));

  return (
    <div className="space-y-10">
      {/* Intro Hero */}
      <section className="rounded-3xl bg-[#0A264C] text-white p-6 sm:p-10 flex flex-col md:flex-row items-center gap-8 border border-[#1F3D64]">
        <HavreLogo size="lg" />
        <div className="space-y-3 text-center md:text-start">
          <p className="text-xs font-semibold text-[#FBCA51]">{t.locationTag}</p>
          <h1 className="text-2xl sm:text-4xl font-extrabold">{t.about.title}</h1>
          <p className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
            {t.about.introText}
          </p>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-6 space-y-2">
          <h2 className="text-xl font-bold text-[#0A264C] dark:text-[#FBCA51]">
            {t.about.visionTitle}
          </h2>
          <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed">
            {t.about.visionText}
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-6 space-y-2">
          <h2 className="text-xl font-bold text-[#0A264C] dark:text-[#FBCA51]">
            {t.about.missionTitle}
          </h2>
          <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed">
            {t.about.missionText}
          </p>
        </div>
      </section>

      {/* Goals & Values */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-6 space-y-4">
          <h2 className="text-xl font-bold text-[#0A264C] dark:text-white">{t.about.goalsTitle}</h2>
          <ol className="space-y-3 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            {t.about.goals.map((goal, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <span className="font-bold text-[#F6AA20] tabular-nums shrink-0">
                  {String(idx + 1).padStart(2, '0')}.
                </span>
                <span>{goal}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-6 space-y-4">
          <h2 className="text-xl font-bold text-[#0A264C] dark:text-white">{t.about.valuesTitle}</h2>
          <ul className="divide-y divide-slate-100 dark:divide-white/10 text-sm text-slate-700 dark:text-slate-200">
            {t.about.values.map((val, idx) => (
              <li key={idx} className="py-3 font-medium">
                {val}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Organizational Identity */}
      <section className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-6 space-y-2">
        <h2 className="text-xl font-bold text-[#0A264C] dark:text-white">{t.about.historyTitle}</h2>
        <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed max-w-4xl">
          {t.about.historyText}
        </p>
      </section>

      {/* Organization Programs */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-[#0A264C] dark:text-white">
            {t.framework.programsTitle}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">{t.framework.programsSubtitle}</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ORG_PROGRAMS.map((prog, idx) => (
            <div
              key={prog.id}
              className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-5 space-y-2"
            >
              <span className="text-xs font-bold text-[#F6AA20] tabular-nums">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <h3 className="text-sm font-bold text-[#0A264C] dark:text-white leading-snug">
                {prog.title[lang]}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {prog.description[lang]}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Proposed Organizational Structure */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold text-[#0A264C] dark:text-white">
              {t.framework.structureTitle}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {t.framework.structureSubtitle}
            </p>
          </div>
          <span className="text-xs font-bold text-[#F6AA20] shrink-0">
            {t.framework.proposedBadge}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ORG_STRUCTURE_POSITIONS.map((pos) => (
            <div
              key={pos.id}
              className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-5 space-y-1.5"
            >
              <h3 className="text-sm font-bold text-[#0A264C] dark:text-[#FBCA51]">
                {pos.title[lang]}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {pos.description[lang]}
              </p>
            </div>
          ))}
        </div>
        <p className="rounded-xl bg-[#EEF3F9] dark:bg-[#132B4F] border border-slate-200 dark:border-white/10 p-4 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
          {t.framework.membershipPrinciple}
        </p>
      </section>

      {/* Verified Organization Members */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0A264C] dark:text-white">
          {t.about.teamTitle}
        </h2>
        {loading ? (
          <div className="h-32 rounded-2xl bg-slate-200/60 dark:bg-white/5 animate-pulse" />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {(team.length > 0 ? team : OFFICIAL_LEADERSHIP_TEAM).map((member) => (
              <article
                key={member.id}
                className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-5 flex items-start gap-4"
              >
                {member.photoUrl && isValidSafeHttpsUrl(member.photoUrl) ? (
                  <img
                    src={member.photoUrl}
                    alt={pickLocalized(member.name, lang)}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-xl object-cover shrink-0 bg-slate-100"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-[#0A264C] text-[#FBCA51] flex items-center justify-center font-bold text-lg shrink-0">
                    {(pickLocalized(member.name, lang) || 'H').slice(0, 1)}
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-[#0A264C] dark:text-white" dir="ltr">
                    {pickLocalized(member.name, lang)}
                  </h3>
                  <p className="text-xs font-semibold text-[#F6AA20]">
                    {pickLocalized(member.roleTitle, lang)}
                  </p>
                  {pickLocalized(member.bio, lang) && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                      {pickLocalized(member.bio, lang)}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Independence & Cooperation */}
      <section className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-6 space-y-4">
        <h2 className="text-xl font-bold text-[#0A264C] dark:text-white">
          {t.framework.independenceTitle}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {t.framework.independenceBody}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {COOPERATION_PARTNERS_LIST.map((item, idx) => (
            <div
              key={idx}
              className="flex items-center gap-2.5 rounded-xl bg-[#F6F8FB] dark:bg-[#132B4F] px-4 py-3 text-sm font-medium text-[#0A264C] dark:text-slate-100"
            >
              <CheckCircle2 className="w-4 h-4 text-[#F6AA20] shrink-0" />
              <span>{item[lang]}</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          {t.framework.independenceDisclaimer}
        </p>
      </section>

      {/* Ethical & Professional Boundaries */}
      <section className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-6 space-y-5">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-6 h-6 text-[#1F3D64] dark:text-[#FBCA51] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-[#0A264C] dark:text-white">
              {t.framework.ethicsTitle}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t.framework.ethicsBody}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {NON_CLINICAL_SERVICES.map((srv, idx) => (
            <div
              key={idx}
              className="flex items-center gap-2.5 rounded-xl bg-rose-50/70 dark:bg-rose-950/25 border border-rose-200/70 dark:border-rose-500/20 px-4 py-3 text-xs sm:text-sm font-medium text-rose-900 dark:text-rose-200"
            >
              <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
              <span>{srv[lang]}</span>
            </div>
          ))}
        </div>
        <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-white/10">
          <h3 className="text-sm font-bold text-[#0A264C] dark:text-[#FBCA51]">
            {t.framework.ethicsPrinciplesTitle}
          </h3>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            {ETHICAL_PRINCIPLES.map((rule, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="font-bold text-[#F6AA20] tabular-nums shrink-0">
                  {String(idx + 1).padStart(2, '0')}.
                </span>
                <span>{rule[lang]}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Proposed 90-Day Implementation Plan */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold text-[#0A264C] dark:text-white">
              {t.framework.roadmapTitle}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">{t.framework.roadmapNote}</p>
          </div>
          <span className="text-xs font-bold text-[#F6AA20] shrink-0">
            {t.framework.proposedBadge}
          </span>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {ROADMAP_90_DAYS.map((phase) => (
            <div
              key={phase.phase}
              className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-6 space-y-4"
            >
              <div className="space-y-1 border-b border-slate-100 dark:border-white/10 pb-3">
                <span className="text-xs font-extrabold text-[#F6AA20] tabular-nums">
                  {phase.phase}
                </span>
                <h3 className="text-base font-bold text-[#0A264C] dark:text-white">
                  {phase.title[lang]}
                </h3>
              </div>
              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {phase.items.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#F6AA20] mt-2 shrink-0" />
                    <span>{item[lang]}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Official Contact Details */}
      <section className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-6 space-y-4">
        <h2 className="text-xl font-bold text-[#0A264C] dark:text-white">{t.about.contactTitle}</h2>
        {!hasContactDetails ? (
          <p className="text-sm text-slate-600 dark:text-slate-300">{t.about.contactNotConfigured}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-slate-700 dark:text-slate-200">
            {settings?.email && (
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#F6AA20] shrink-0" />
                <span dir="ltr">{settings.email}</span>
              </div>
            )}
            {settings?.phone && (
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#F6AA20] shrink-0" />
                <span dir="ltr">{settings.phone}</span>
              </div>
            )}
            {pickLocalized(settings?.address, lang) && (
              <div className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-[#F6AA20] shrink-0" />
                <span>{pickLocalized(settings?.address, lang)}</span>
              </div>
            )}
            {pickLocalized(settings?.workingHours, lang) && (
              <div className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-[#F6AA20] shrink-0" />
                <span>{pickLocalized(settings?.workingHours, lang)}</span>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone, ShieldCheck, XCircle } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { HavreLogo } from '../components/HavreLogo';
import { PageHeader } from '../components/PageHeader';
import aboutBannerImg from '../assets/images/about_havre_banner_1798791326118.jpg';
import { fetchOrgSettings, fetchVisibleTeamMembers } from '../lib/firestoreService';
import { OFFICIAL_LEADERSHIP_TEAM } from '../data/officialTeam';
import {
  COOPERATION_PARTNERS_LIST,
  ETHICAL_PRINCIPLES,
  NON_CLINICAL_SERVICES,
  ORG_PROGRAMS,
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
    <div className="space-y-12">
      {/* Editorial Intro Banner */}
      <PageHeader
        eyebrow={t.locationTag}
        title={t.about.title}
        subtitle={t.about.introText}
        bannerImageUrl={aboutBannerImg}
        bannerAlt="Calm academic notebooks and olive branch symbolizing organization, knowledge, and clarity"
      >
        <div className="hidden lg:flex p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15">
          <HavreLogo size="md" />
        </div>
      </PageHeader>

      {/* Vision & Mission */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="havre-card p-7 sm:p-8 space-y-3">
          <span className="text-xs font-extrabold tracking-[0.12em] text-[#C9840A] dark:text-[#FBCA51] tabular-nums">
            01
          </span>
          <h2 className="text-xl font-extrabold text-[#0A264C] dark:text-white">
            {t.about.visionTitle}
          </h2>
          <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed">
            {t.about.visionText}
          </p>
        </div>
        <div className="havre-card p-7 sm:p-8 space-y-3">
          <span className="text-xs font-extrabold tracking-[0.12em] text-[#C9840A] dark:text-[#FBCA51] tabular-nums">
            02
          </span>
          <h2 className="text-xl font-extrabold text-[#0A264C] dark:text-white">
            {t.about.missionTitle}
          </h2>
          <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed">
            {t.about.missionText}
          </p>
        </div>
      </section>

      {/* Goals & Values */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 havre-card p-7 sm:p-8 space-y-5">
          <h2 className="text-xl font-extrabold text-[#0A264C] dark:text-white">
            {t.about.goalsTitle}
          </h2>
          <ol className="space-y-3.5 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            {t.about.goals.map((goal, idx) => (
              <li key={idx} className="flex items-start gap-3.5">
                <span className="font-extrabold text-[#C9840A] dark:text-[#FBCA51] tabular-nums shrink-0 mt-0.5">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span>{goal}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="lg:col-span-5 havre-card p-7 sm:p-8 space-y-4">
          <h2 className="text-xl font-extrabold text-[#0A264C] dark:text-white">
            {t.about.valuesTitle}
          </h2>
          <ul className="divide-y divide-slate-100 dark:divide-white/[0.08] text-sm text-slate-700 dark:text-slate-200">
            {t.about.values.map((val, idx) => (
              <li key={idx} className="py-3.5 font-semibold flex items-center gap-3">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#F6AA20] shrink-0" />
                <span>{val}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Organizational Identity */}
      <section className="havre-card p-7 sm:p-8 space-y-2.5 bg-[#EEF3F9]/60 dark:bg-[#0C1E38]">
        <h2 className="text-xl font-extrabold text-[#0A264C] dark:text-white">
          {t.about.historyTitle}
        </h2>
        <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed max-w-4xl">
          {t.about.historyText}
        </p>
      </section>

      {/* Organization Programs */}
      <section className="space-y-5">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0A264C] dark:text-white tracking-tight">
            {t.framework.programsTitle}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">{t.framework.programsSubtitle}</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ORG_PROGRAMS.map((prog, idx) => (
            <div key={prog.id} className="havre-card p-5 space-y-2">
              <span className="text-xs font-extrabold text-[#C9840A] dark:text-[#FBCA51] tabular-nums">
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

      {/* Verified Organization Members */}
      <section className="space-y-5">
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#0A264C] dark:text-white tracking-tight">
          {t.about.teamTitle}
        </h2>
        {loading ? (
          <div className="h-32 rounded-2xl bg-slate-200/60 dark:bg-white/5 animate-pulse" />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {(team.length > 0 ? team : OFFICIAL_LEADERSHIP_TEAM).map((member) => (
              <article
                key={member.id}
                className="havre-card p-6 flex items-start gap-4"
              >
                {member.photoUrl && isValidSafeHttpsUrl(member.photoUrl) ? (
                  <img
                    src={member.photoUrl}
                    alt={pickLocalized(member.name, lang)}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-2xl object-cover shrink-0 bg-slate-100 ring-1 ring-slate-200/80 dark:ring-white/10"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-[#0A264C] text-[#FBCA51] flex items-center justify-center font-extrabold text-xl shrink-0 ring-1 ring-[#F6AA20]/30">
                    {(pickLocalized(member.name, lang) || 'H').slice(0, 1)}
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-[#0A264C] dark:text-white" dir="ltr">
                    {pickLocalized(member.name, lang)}
                  </h3>
                  <p className="text-xs font-bold text-[#C9840A] dark:text-[#FBCA51] mt-0.5">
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
      <section className="havre-card p-7 sm:p-8 space-y-5">
        <div className="space-y-2">
          <h2 className="text-xl font-extrabold text-[#0A264C] dark:text-white">
            {t.framework.independenceTitle}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-4xl">
            {t.framework.independenceBody}
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {COOPERATION_PARTNERS_LIST.map((item, idx) => (
            <div
              key={idx}
              className="flex items-center gap-3 rounded-xl bg-[#F5F7FA] dark:bg-[#12284A] px-4 py-3.5 text-sm font-semibold text-[#0A264C] dark:text-slate-100 border border-slate-200/60 dark:border-white/[0.06]"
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
      <section className="havre-card p-7 sm:p-8 space-y-6">
        <div className="flex items-start gap-3.5">
          <span className="w-11 h-11 rounded-xl bg-[#0A264C]/10 dark:bg-[#F6AA20]/15 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6 text-[#0A264C] dark:text-[#FBCA51]" />
          </span>
          <div className="space-y-1">
            <h2 className="text-xl font-extrabold text-[#0A264C] dark:text-white">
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
              className="flex items-center gap-2.5 rounded-xl bg-rose-50/75 dark:bg-rose-950/25 border border-rose-200/75 dark:border-rose-500/25 px-4 py-3.5 text-xs sm:text-sm font-semibold text-rose-900 dark:text-rose-200"
            >
              <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
              <span>{srv[lang]}</span>
            </div>
          ))}
        </div>
        <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-white/[0.08]">
          <h3 className="text-sm font-extrabold text-[#0A264C] dark:text-[#FBCA51]">
            {t.framework.ethicsPrinciplesTitle}
          </h3>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            {ETHICAL_PRINCIPLES.map((rule, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <span className="font-extrabold text-[#C9840A] dark:text-[#FBCA51] tabular-nums shrink-0 mt-0.5">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span>{rule[lang]}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Proposed 90-Day Implementation Plan */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0A264C] dark:text-white tracking-tight">
              {t.framework.roadmapTitle}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">{t.framework.roadmapNote}</p>
          </div>
          <span className="text-xs font-bold text-[#C9840A] dark:text-[#FBCA51] shrink-0">
            {t.framework.proposedBadge}
          </span>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {ROADMAP_90_DAYS.map((phase) => (
            <div key={phase.phase} className="havre-card p-6 sm:p-7 space-y-4">
              <div className="space-y-1 border-b border-slate-100 dark:border-white/[0.08] pb-3.5">
                <span className="text-xs font-extrabold text-[#C9840A] dark:text-[#FBCA51] tabular-nums">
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
      <section className="havre-card p-7 sm:p-8 space-y-4">
        <h2 className="text-xl font-extrabold text-[#0A264C] dark:text-white">
          {t.about.contactTitle}
        </h2>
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

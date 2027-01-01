import React, { useEffect, useState } from 'react';
import { Clock, Mail, MapPin, Phone, Users } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { HavreLogo } from '../components/HavreLogo';
import { fetchOrgSettings, fetchVisibleTeamMembers } from '../lib/firestoreService';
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

      {/* History */}
      <section className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-6 space-y-2">
        <h2 className="text-xl font-bold text-[#0A264C] dark:text-white">{t.about.historyTitle}</h2>
        <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed max-w-4xl">
          {t.about.historyText}
        </p>
      </section>

      {/* Verified Team Members */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0A264C] dark:text-white">
          {t.about.teamTitle}
        </h2>
        {loading ? (
          <div className="h-32 rounded-2xl bg-slate-200/60 dark:bg-white/5 animate-pulse" />
        ) : team.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#0D203B] border border-dashed border-slate-300 dark:border-white/15 p-10 text-center space-y-2">
            <Users className="w-8 h-8 mx-auto text-slate-400" />
            <p className="text-sm text-slate-600 dark:text-slate-300">{t.about.teamEmpty}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {team.map((member) => (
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
                  <h3 className="text-base font-bold text-[#0A264C] dark:text-white">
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

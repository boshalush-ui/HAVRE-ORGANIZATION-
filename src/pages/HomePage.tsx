import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Brain,
  CalendarDays,
  Info,
  Mail,
  School,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { HavreLogo } from '../components/HavreLogo';
import { SafeImage } from '../components/SafeImage';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { StatsSection } from '../components/StatsSection';
import {
  fetchPublishedAnnouncements,
  fetchPublishedArticles,
  fetchPublishedEvents,
} from '../lib/firestoreService';
import { OFFICIAL_CATEGORIES } from '../i18n/translations';
import { isValidSafeHttpsUrl, pickLocalized, type Announcement, type Article, type HavreEvent } from '../types';

export const HomePage: React.FC = () => {
  const { lang, t, navigate } = useApp();
  const [articles, setArticles] = useState<Article[]>([]);
  const [events, setEvents] = useState<HavreEvent[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [arts, evts, anns] = await Promise.all([
          fetchPublishedArticles(6),
          fetchPublishedEvents(6),
          fetchPublishedAnnouncements(6),
        ]);
        if (!active) return;
        setArticles(arts);
        setEvents(evts.filter((e) => e.timing === 'upcoming').slice(0, 3));
        setAnnouncements(anns);
      } catch (err) {
        console.error('Home load error:', err);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const campaigns = announcements.filter((a) => a.type === 'campaign').slice(0, 3);
  const notices = announcements.filter((a) => a.type === 'announcement').slice(0, 4);

  const getCategoryLabel = (catId: string) => {
    const found = OFFICIAL_CATEGORIES.find((c) => c.id === catId);
    return found ? found.label[lang] : catId;
  };

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="rounded-3xl bg-[#0A264C] text-white overflow-hidden border border-[#1F3D64]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 p-6 sm:p-10 lg:p-12">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs sm:text-sm font-semibold text-[#FBCA51] tracking-wide">
              {t.hero.eyebrow} · {t.locationTag}
            </p>
            <h1 className="text-2xl sm:text-4xl lg:text-[2.75rem] font-extrabold leading-[1.2] tracking-tight text-balance">
              {t.hero.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
              {t.hero.subtitle}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('awareness')}
                className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#F6AA20] text-[#0A264C] font-bold text-sm hover:bg-[#FBCA51] transition cursor-pointer"
              >
                <span>{t.hero.primaryCta}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
              <button
                type="button"
                onClick={() => navigate('schools')}
                className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/20 font-semibold text-sm transition cursor-pointer"
              >
                <span>{t.hero.secondaryCta}</span>
              </button>
              <div className="sm:hidden w-full pt-1">
                <PWAInstallButton variant="full" />
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col items-center justify-center">
            <div className="relative">
              <div
                aria-hidden="true"
                className="hidden sm:block absolute -inset-4 rounded-[2rem] border border-[#F6AA20]/30"
              />
              <HavreLogo size="hero" className="relative shadow-2xl" />
            </div>
            <p className="mt-4 text-sm font-bold text-[#FBCA51] tracking-wide">
              {t.brandName}
            </p>
          </div>
        </div>
      </motion.section>

      {/* Organization Intro & Quick Navigation */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-[#0A264C] dark:text-white">
            {t.home.introTitle}
          </h2>
          <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed">
            {t.home.introBody}
          </p>
          <button
            type="button"
            onClick={() => navigate('about')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1F3D64] dark:text-[#FBCA51] hover:underline underline-offset-4 pt-1 cursor-pointer"
          >
            <span>{t.nav.about}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        </div>

        <div className="lg:col-span-7">
          <h2 className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-3">
            {t.home.quickNavTitle}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { id: 'awareness' as const, label: t.nav.awareness, icon: Brain },
              { id: 'events' as const, label: t.nav.events, icon: CalendarDays },
              { id: 'schools' as const, label: t.nav.schools, icon: School },
              { id: 'library' as const, label: t.nav.library, icon: BookOpen },
              { id: 'about' as const, label: t.nav.about, icon: Info },
              { id: 'contact' as const, label: t.nav.contact, icon: Mail },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className="flex items-center gap-3 p-4 min-h-[56px] rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 hover:border-[#F6AA20] transition text-start cursor-pointer"
                >
                  <Icon className="w-5 h-5 text-[#1F3D64] dark:text-[#FBCA51] shrink-0" />
                  <span className="text-sm font-semibold text-[#0A264C] dark:text-white truncate">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Live Statistics: HAVRE IN NUMBERS */}
      <StatsSection />

      {/* Featured Campaigns & Announcements */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-3">
            <h2 className="text-xl font-bold text-[#0A264C] dark:text-white">
              {t.home.campaignsTitle}
            </h2>
          </div>
          {loading ? (
            <div className="h-32 rounded-2xl bg-slate-200/60 dark:bg-white/5 animate-pulse" />
          ) : campaigns.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#0D203B] border border-dashed border-slate-300 dark:border-white/15 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              {t.home.noCampaigns}
            </div>
          ) : (
            <div className="space-y-4">
              {campaigns.map((camp) => (
                <article
                  key={camp.id}
                  className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-5 sm:p-6"
                >
                  <div className="text-xs text-slate-500 dark:text-slate-400 mb-2 tabular-nums">
                    {camp.publishedDate}
                  </div>
                  <h3 className="text-lg font-bold text-[#0A264C] dark:text-white mb-2">
                    {pickLocalized(camp.title, lang)}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {pickLocalized(camp.body, lang)}
                  </p>
                  {camp.linkUrl && isValidSafeHttpsUrl(camp.linkUrl) && (
                    <a
                      href={camp.linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 mt-3 text-xs font-semibold text-[#1F3D64] dark:text-[#FBCA51] hover:underline"
                    >
                      <span>{t.actions.readMore}</span>
                      <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                    </a>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-3">
            <h2 className="text-xl font-bold text-[#0A264C] dark:text-white">
              {t.home.announcementsTitle}
            </h2>
          </div>
          {loading ? (
            <div className="h-32 rounded-2xl bg-slate-200/60 dark:bg-white/5 animate-pulse" />
          ) : notices.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#0D203B] border border-dashed border-slate-300 dark:border-white/15 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              {t.home.noCampaigns}
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-white/10 rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 px-5">
              {notices.map((ann) => (
                <article key={ann.id} className="py-4">
                  <div className="text-xs text-slate-500 dark:text-slate-400 mb-1 tabular-nums">
                    {ann.publishedDate}
                  </div>
                  <h3 className="text-sm font-bold text-[#0A264C] dark:text-white">
                    {pickLocalized(ann.title, lang)}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2 leading-relaxed">
                    {pickLocalized(ann.body, lang)}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Latest Articles */}
      <section className="space-y-5">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-3">
          <h2 className="text-xl sm:text-2xl font-bold text-[#0A264C] dark:text-white">
            {t.home.latestArticlesTitle}
          </h2>
          <button
            type="button"
            onClick={() => navigate('awareness')}
            className="text-xs sm:text-sm font-semibold text-[#1F3D64] dark:text-[#FBCA51] hover:underline whitespace-nowrap cursor-pointer"
          >
            {t.actions.viewAll}
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[1, 2, 3].map((k) => (
              <div key={k} className="h-64 rounded-2xl bg-slate-200/60 dark:bg-white/5 animate-pulse" />
            ))}
          </div>
        ) : articles.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#0D203B] border border-dashed border-slate-300 dark:border-white/15 p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            {t.home.noArticles}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.slice(0, 3).map((art) => (
              <button
                key={art.id}
                type="button"
                onClick={() => navigate('awareness', { articleId: art.id })}
                className="group text-start rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 overflow-hidden hover:border-[#F6AA20] transition flex flex-col cursor-pointer"
              >
                <SafeImage src={art.coverImageUrl} alt={pickLocalized(art.title, lang)} />
                <div className="p-5 flex-1 flex flex-col">
                  <div className="text-xs text-slate-500 dark:text-slate-400 mb-2 tabular-nums">
                    {getCategoryLabel(art.categoryId)} · {art.readingTimeMinutes} {t.awareness.readingTime}
                  </div>
                  <h3 className="text-base font-bold text-[#0A264C] dark:text-white group-hover:text-[#1F3D64] dark:group-hover:text-[#FBCA51] transition line-clamp-2">
                    {pickLocalized(art.title, lang)}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 line-clamp-2 leading-relaxed">
                    {pickLocalized(art.summary, lang)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Upcoming Events */}
      <section className="space-y-5">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-3">
          <h2 className="text-xl sm:text-2xl font-bold text-[#0A264C] dark:text-white">
            {t.home.upcomingEventsTitle}
          </h2>
          <button
            type="button"
            onClick={() => navigate('events')}
            className="text-xs sm:text-sm font-semibold text-[#1F3D64] dark:text-[#FBCA51] hover:underline whitespace-nowrap cursor-pointer"
          >
            {t.actions.viewAll}
          </button>
        </div>

        {loading ? (
          <div className="h-32 rounded-2xl bg-slate-200/60 dark:bg-white/5 animate-pulse" />
        ) : events.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#0D203B] border border-dashed border-slate-300 dark:border-white/15 p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            {t.home.noEvents}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {events.map((evt) => (
              <button
                key={evt.id}
                type="button"
                onClick={() => navigate('events')}
                className="text-start rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-5 hover:border-[#F6AA20] transition cursor-pointer"
              >
                <div className="text-xs font-semibold text-[#F6AA20] mb-1.5 tabular-nums">
                  {evt.eventDate} {evt.eventTime ? `· ${evt.eventTime}` : ''}
                </div>
                <h3 className="text-base font-bold text-[#0A264C] dark:text-white line-clamp-2">
                  {pickLocalized(evt.title, lang)}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                  {pickLocalized(evt.location, lang)}
                </p>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Educational Safety Notice */}
      <section className="rounded-2xl bg-[#EEF3F9] dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-6 flex items-start gap-4">
        <ShieldAlert className="w-6 h-6 text-[#1F3D64] dark:text-[#FBCA51] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h2 className="text-sm font-bold text-[#0A264C] dark:text-white">
            {t.home.safetyNoticeTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-4xl">
            {t.home.safetyNoticeBody}
          </p>
        </div>
      </section>
    </div>
  );
};

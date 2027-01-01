import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Brain,
  CalendarDays,
  School,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { HavreLogo } from '../components/HavreLogo';
import { SafeImage } from '../components/SafeImage';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { StatsSection } from '../components/StatsSection';
import { HAVRE_EASE, ScrollReveal, StaggerGroup, StaggerItem } from '../components/MotionPrimitives';
import heroEditorialImg from '../assets/images/hero_havre_editorial_1798791325045.jpg';
import {
  fetchPublishedAnnouncements,
  fetchPublishedArticles,
  fetchPublishedEvents,
} from '../lib/firestoreService';
import { OFFICIAL_CATEGORIES } from '../i18n/translations';
import {
  isValidSafeHttpsUrl,
  pickLocalized,
  type Announcement,
  type Article,
  type HavreEvent,
  type RouteId,
} from '../types';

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
        setEvents(evts.filter((e) => e.timing === 'upcoming').slice(0, 4));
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

  const combinedUpdates = announcements.slice(0, 4);

  const getCategoryLabel = (catId: string) => {
    const found = OFFICIAL_CATEGORIES.find((c) => c.id === catId);
    return found ? found.label[lang] : catId;
  };

  const pillars: {
    id: RouteId;
    title: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: 'awareness',
      title: t.nav.awareness,
      desc:
        lang === 'ku'
          ? '١٥ بابەتێن زانستی یێن دابەشکری ل دویڤ قۆناغان'
          : lang === 'ar'
          ? '15 موضوعاً نفسياً مصنفاً حسب المراحل الدراسية'
          : '15 topics organized by school stage',
      icon: Brain,
    },
    {
      id: 'schools',
      title: t.nav.schools,
      desc:
        lang === 'ku'
          ? 'داخوازا سمینار، سەرەدان و هەماهەنگیێ'
          : lang === 'ar'
          ? 'دليل المدارس وطلب الندوات والزيارات'
          : 'Directory, seminars & visit procedures',
      icon: School,
    },
    {
      id: 'events',
      title: t.nav.events,
      desc:
        lang === 'ku'
          ? 'سمینار، وورکشۆپ و هەوێن هوشیاریێ'
          : lang === 'ar'
          ? 'الندوات وورش العمل والحملات التوعوية'
          : 'Seminars, workshops & campaigns',
      icon: CalendarDays,
    },
    {
      id: 'library',
      title: t.nav.library,
      desc:
        lang === 'ku'
          ? 'بڕۆشور، ڕێبەرێن PDF و سەرچاوێن زانستی'
          : lang === 'ar'
          ? 'الكتيبات والأدلة العلمية والمصادر'
          : 'Booklets, PDF guides & resources',
      icon: BookOpen,
    },
  ];

  return (
    <div className="space-y-14 sm:space-y-20">
      {/* 1. Flagship Editorial Hero */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: HAVRE_EASE }}
        className="relative rounded-3xl bg-[#0A264C] text-white overflow-hidden border border-[#1F3D64]/80 shadow-[0_20px_50px_-24px_rgba(10,38,76,0.5)]"
      >
        {/* Photographic Background with Measured Editorial Scrim */}
        <div className="relative overflow-hidden">
          <motion.img
            src={heroEditorialImg}
            alt="Calm sunlit school library representing psychological awareness and safe learning environments"
            initial={{ scale: 1.07 }}
            animate={{ scale: 1.01 }}
            transition={{ duration: 1.4, ease: HAVRE_EASE }}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-[#061325]/92 via-[#0A264C]/82 to-[#0A264C]/65"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#F6AA20] via-[#FBCA51] to-transparent"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12 p-7 sm:p-12 lg:p-16">
            <div className="lg:col-span-8 space-y-6">
              <motion.p
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.1, ease: HAVRE_EASE }}
                className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-bold text-[#FBCA51] tracking-wide"
              >
                <span aria-hidden="true" className="w-6 h-[2px] bg-[#F6AA20] rounded-full" />
                <span>{t.hero.eyebrow}</span>
                <span aria-hidden="true" className="text-white/40">·</span>
                <span className="text-slate-200 font-medium">{t.locationTag}</span>
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.48, delay: 0.18, ease: HAVRE_EASE }}
                className="text-3xl sm:text-5xl lg:text-[3.15rem] font-extrabold leading-[1.16] tracking-tight text-balance max-w-3xl drop-shadow-sm"
              >
                {t.hero.title}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.26, ease: HAVRE_EASE }}
                className="text-sm sm:text-lg text-slate-200/95 max-w-2xl leading-relaxed"
              >
                {t.hero.subtitle}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.34, ease: HAVRE_EASE }}
                className="flex flex-wrap items-center gap-3.5 pt-2"
              >
                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  type="button"
                  onClick={() => navigate('awareness')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 min-h-[46px] rounded-xl bg-[#F6AA20] text-[#061325] font-bold text-sm hover:bg-[#FBCA51] shadow-[0_8px_24px_-8px_rgba(246,170,32,0.6)] transition-colors cursor-pointer"
                >
                  <span>{t.hero.primaryCta}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </motion.button>
                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  type="button"
                  onClick={() => navigate('schools')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 min-h-[46px] rounded-xl bg-white/10 backdrop-blur-sm text-white border border-white/25 hover:bg-white/20 font-semibold text-sm transition-colors cursor-pointer"
                >
                  <span>{t.hero.secondaryCta}</span>
                </motion.button>
              </motion.div>

              <div className="sm:hidden pt-1">
                <PWAInstallButton variant="full" />
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.25, ease: HAVRE_EASE }}
              className="lg:col-span-4 flex flex-col items-center justify-center lg:items-end"
            >
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="flex flex-col items-center gap-4 p-6 rounded-3xl bg-white/[0.08] backdrop-blur-md border border-white/15 shadow-2xl"
              >
                <HavreLogo size="hero" className="shadow-xl ring-1 ring-white/20" />
                <p className="text-sm font-bold text-[#FBCA51] tracking-wide text-center">
                  {t.brandName}
                </p>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Clean 4-Pillar Operational Ribbon */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-white/10 bg-[#061325]">
          {pillars.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.button
                key={item.id}
                type="button"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                whileTap={{ scale: 0.96 }}
                transition={{ duration: 0.35, delay: 0.32 + idx * 0.06, ease: HAVRE_EASE }}
                onClick={() => navigate(item.id)}
                className={`group text-start p-5 sm:px-7 sm:py-6 hover:bg-white/[0.05] transition-colors cursor-pointer flex flex-col gap-2 ${
                  idx % 2 === 1 ? 'border-s border-white/10' : ''
                } ${idx >= 2 ? 'border-t lg:border-t-0 lg:border-s border-white/10' : ''}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="w-8 h-8 rounded-lg bg-[#F6AA20]/12 border border-[#F6AA20]/25 flex items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-115 group-hover:-rotate-6 group-active:scale-90 group-active:rotate-6">
                    <Icon className="w-4 h-4 text-[#FBCA51]" />
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-[#FBCA51] group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-all rtl:rotate-180" />
                </div>
                <span className="text-sm sm:text-[15px] font-bold text-white leading-snug">
                  {item.title}
                </span>
                <span className="text-[11px] sm:text-xs text-slate-300/80 leading-snug line-clamp-2">
                  {item.desc}
                </span>
              </motion.button>
            );
          })}
        </div>
      </motion.section>

      {/* 2. Organizational Overview, Vision & Mission */}
      <ScrollReveal>
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.12em] uppercase text-[#C9840A] dark:text-[#FBCA51]">
              <span aria-hidden="true" className="w-4 h-[2px] bg-[#F6AA20] rounded-full" />
              <span>{t.nav.about}</span>
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A264C] dark:text-white tracking-tight leading-tight">
              {t.home.introTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-prose">
              {t.home.introBody}
            </p>
            <button
              type="button"
              onClick={() => navigate('about')}
              className="group inline-flex items-center gap-2 text-sm font-bold text-[#0A264C] dark:text-[#FBCA51] hover:underline underline-offset-4 pt-1 cursor-pointer"
            >
              <span>{t.actions.readMore}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
            </button>
          </div>

          <StaggerGroup stagger={0.08} className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <StaggerItem>
              <div className="havre-card-interactive p-6 sm:p-7 space-y-3 h-full">
                <span className="text-xs font-extrabold tracking-[0.1em] text-[#C9840A] dark:text-[#FBCA51] tabular-nums">
                  01
                </span>
                <h3 className="text-base font-bold text-[#0A264C] dark:text-white">
                  {t.about.visionTitle}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {t.about.visionText}
                </p>
              </div>
            </StaggerItem>
            <StaggerItem>
              <div className="havre-card-interactive p-6 sm:p-7 space-y-3 h-full">
                <span className="text-xs font-extrabold tracking-[0.1em] text-[#C9840A] dark:text-[#FBCA51] tabular-nums">
                  02
                </span>
                <h3 className="text-base font-bold text-[#0A264C] dark:text-white">
                  {t.about.missionTitle}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {t.about.missionText}
                </p>
              </div>
            </StaggerItem>
          </StaggerGroup>
        </section>
      </ScrollReveal>

      {/* 3. Live Statistics: HAVRE IN NUMBERS */}
      <ScrollReveal>
        <StatsSection />
      </ScrollReveal>

      {/* 4. Latest Articles */}
      <section className="space-y-6">
        <div className="flex items-end justify-between border-b border-slate-200/90 dark:border-white/[0.09] pb-3.5">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0A264C] dark:text-white tracking-tight">
            {t.home.latestArticlesTitle}
          </h2>
          <button
            type="button"
            onClick={() => navigate('awareness')}
            className="text-xs sm:text-sm font-bold text-[#1F3D64] dark:text-[#FBCA51] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
          >
            {t.actions.viewAll}
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((k) => (
              <div key={k} className="h-64 rounded-2xl havre-shimmer" />
            ))}
          </div>
        ) : articles.length === 0 ? (
          <div className="havre-card p-8 text-sm text-slate-500 dark:text-slate-400">
            {t.home.noArticles}
          </div>
        ) : (
          <StaggerGroup stagger={0.07} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.slice(0, 3).map((art) => (
              <StaggerItem key={art.id} className="h-full">
                <button
                  type="button"
                  onClick={() => navigate('awareness', { articleId: art.id })}
                  className="group havre-card-interactive text-start overflow-hidden flex flex-col cursor-pointer w-full h-full"
                >
                  <SafeImage src={art.coverImageUrl} alt={pickLocalized(art.title, lang)} />
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="text-xs font-medium text-[#C9840A] dark:text-[#FBCA51] mb-2 tabular-nums">
                      {getCategoryLabel(art.categoryId)}
                      <span aria-hidden="true" className="text-slate-400"> · </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {art.readingTimeMinutes} {t.awareness.readingTime}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#0A264C] dark:text-white group-hover:text-[#1F3D64] dark:group-hover:text-[#FBCA51] transition line-clamp-2 leading-snug">
                      {pickLocalized(art.title, lang)}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-2.5 line-clamp-2 leading-relaxed">
                      {pickLocalized(art.summary, lang)}
                    </p>
                  </div>
                </button>
              </StaggerItem>
            ))}
          </StaggerGroup>
        )}
      </section>

      {/* 5. Upcoming Events & Campaigns / Announcements */}
      <ScrollReveal>
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-end justify-between border-b border-slate-200/90 dark:border-white/[0.09] pb-3.5">
              <h2 className="text-xl font-extrabold text-[#0A264C] dark:text-white tracking-tight">
                {t.home.upcomingEventsTitle}
              </h2>
              <button
                type="button"
                onClick={() => navigate('events')}
                className="text-xs sm:text-sm font-bold text-[#1F3D64] dark:text-[#FBCA51] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
              >
                {t.actions.viewAll}
              </button>
            </div>

            {loading ? (
              <div className="h-32 rounded-2xl havre-shimmer" />
            ) : events.length === 0 ? (
              <div className="havre-card p-6 text-sm text-slate-500 dark:text-slate-400">
                {t.home.noEvents}
              </div>
            ) : (
              <div className="havre-card divide-y divide-slate-200/80 dark:divide-white/[0.08] px-5">
                {events.map((evt) => (
                  <button
                    key={evt.id}
                    type="button"
                    onClick={() => navigate('events')}
                    className="group w-full py-4 text-start transition cursor-pointer flex items-start justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#C9840A] dark:text-[#FBCA51] mb-1 tabular-nums">
                        {evt.eventDate}
                        {evt.eventTime ? ` · ${evt.eventTime}` : ''}
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-[#0A264C] dark:text-white group-hover:text-[#1F3D64] dark:group-hover:text-[#FBCA51] transition line-clamp-1">
                        {pickLocalized(evt.title, lang)}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {pickLocalized(evt.location, lang)}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#F6AA20] group-hover:translate-x-1 rtl:group-hover:-translate-x-1 shrink-0 mt-1 rtl:rotate-180 transition-all" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-end justify-between border-b border-slate-200/90 dark:border-white/[0.09] pb-3.5">
              <h2 className="text-xl font-extrabold text-[#0A264C] dark:text-white tracking-tight">
                {t.home.announcementsTitle}
              </h2>
            </div>

            {loading ? (
              <div className="h-32 rounded-2xl havre-shimmer" />
            ) : combinedUpdates.length === 0 ? (
              <div className="havre-card p-6 text-sm text-slate-500 dark:text-slate-400">
                {t.home.noCampaigns}
              </div>
            ) : (
              <div className="havre-card divide-y divide-slate-200/80 dark:divide-white/[0.08] px-5">
                {combinedUpdates.map((item) => (
                  <article key={item.id} className="py-4">
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1 tabular-nums">
                      {item.publishedDate}
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-[#0A264C] dark:text-white">
                      {pickLocalized(item.title, lang)}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 line-clamp-2 leading-relaxed">
                      {pickLocalized(item.body, lang)}
                    </p>
                    {item.linkUrl && isValidSafeHttpsUrl(item.linkUrl) && (
                      <a
                        href={item.linkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-1.5 mt-2 text-xs font-bold text-[#1F3D64] dark:text-[#FBCA51] hover:underline underline-offset-4"
                      >
                        <span>{t.actions.readMore}</span>
                        <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
                      </a>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </ScrollReveal>

      {/* 6. Quiet Educational Safety Notice */}
      <ScrollReveal>
        <section className="havre-card p-6 flex items-start gap-4 bg-[#EEF3F9]/75 dark:bg-[#0C1E38]">
          <span className="w-10 h-10 rounded-xl bg-[#0A264C]/10 dark:bg-[#F6AA20]/15 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-5 h-5 text-[#0A264C] dark:text-[#FBCA51]" />
          </span>
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-[#0A264C] dark:text-white">
              {t.home.safetyNoticeTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-4xl">
              {t.home.safetyNoticeBody}
            </p>
          </div>
        </section>
      </ScrollReveal>
    </div>
  );
};

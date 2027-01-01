import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Search } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { OFFICIAL_CATEGORIES } from '../i18n/translations';
import { fetchPublishedArticles } from '../lib/firestoreService';
import { SafeImage } from '../components/SafeImage';
import { PageHeader } from '../components/PageHeader';
import awarenessBannerImg from '../assets/images/awareness_havre_banner_1798791325356.jpg';
import { PSYCHOLOGICAL_TOPICS, STAGE_LABELS, type SchoolStage } from '../data/orgFramework';
import { pickLocalized, type Article, type AwarenessCategoryId } from '../types';

export const AwarenessPage: React.FC = () => {
  const { lang, t, routeParams } = useApp();
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<AwarenessCategoryId | 'all'>(
    (routeParams.categoryId as AwarenessCategoryId) || 'all'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [topicStage, setTopicStage] = useState<SchoolStage | 'all'>('all');
  const [activeArticleId, setActiveArticleId] = useState<string | null>(routeParams.articleId || null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const list = await fetchPublishedArticles(80);
        if (active) setArticles(list);
      } catch (err) {
        console.error('Awareness fetch error:', err);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (routeParams.articleId) setActiveArticleId(routeParams.articleId);
  }, [routeParams.articleId]);

  const activeArticle = useMemo(
    () => articles.find((a) => a.id === activeArticleId) || null,
    [articles, activeArticleId]
  );

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return articles.filter((art) => {
      if (selectedCategory !== 'all' && art.categoryId !== selectedCategory) return false;
      if (!q) return true;
      const haystack = `${art.title.ku} ${art.title.ar} ${art.title.en} ${art.summary.ku} ${art.summary.ar} ${art.summary.en} ${art.authorName}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [articles, selectedCategory, searchQuery]);

  const relatedArticles = useMemo(() => {
    if (!activeArticle) return [];
    return articles
      .filter((a) => a.id !== activeArticle.id && a.categoryId === activeArticle.categoryId)
      .slice(0, 3);
  }, [articles, activeArticle]);

  const getCategoryLabel = (catId: string) =>
    OFFICIAL_CATEGORIES.find((c) => c.id === catId)?.label[lang] || catId;

  if (activeArticle) {
    return (
      <article className="max-w-3xl mx-auto space-y-7">
        <button
          type="button"
          onClick={() => setActiveArticleId(null)}
          className="inline-flex items-center gap-2 text-sm font-bold text-[#1F3D64] dark:text-[#FBCA51] hover:underline underline-offset-4 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          <span>{t.actions.back}</span>
        </button>

        <header className="space-y-3">
          <div className="text-xs font-semibold text-[#C9840A] dark:text-[#FBCA51] tabular-nums">
            {getCategoryLabel(activeArticle.categoryId)}
            <span aria-hidden="true" className="text-slate-400"> · </span>
            <span className="text-slate-500 dark:text-slate-400">
              {activeArticle.publishedDate} · {activeArticle.readingTimeMinutes} {t.awareness.readingTime}
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-[#0A264C] dark:text-white leading-[1.2] text-balance tracking-tight">
            {pickLocalized(activeArticle.title, lang)}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {t.awareness.byAuthor}:{' '}
            <span className="font-bold text-[#0A264C] dark:text-white">{activeArticle.authorName}</span>
          </p>
        </header>

        <SafeImage
          src={activeArticle.coverImageUrl}
          alt={pickLocalized(activeArticle.title, lang)}
          className="rounded-3xl border border-slate-200/80 dark:border-white/[0.09] shadow-sm"
          aspectClass="aspect-[16/9]"
        />

        <div className="havre-card p-6 sm:p-10 space-y-6">
          <p className="text-base sm:text-lg font-medium text-[#0A264C] dark:text-slate-100 leading-relaxed">
            {pickLocalized(activeArticle.summary, lang)}
          </p>
          <hr className="border-slate-200/90 dark:border-white/10" />
          <div className="text-[15px] sm:text-base text-slate-700 dark:text-slate-200 leading-[1.95] whitespace-pre-wrap max-w-prose">
            {pickLocalized(activeArticle.content, lang)}
          </div>
        </div>

        {relatedArticles.length > 0 && (
          <section className="space-y-4 pt-4">
            <h2 className="text-lg font-extrabold text-[#0A264C] dark:text-white">
              {t.awareness.relatedArticles}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {relatedArticles.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => {
                    setActiveArticleId(rel.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="havre-card-interactive text-start p-5 cursor-pointer"
                >
                  <div className="text-xs font-medium text-[#C9840A] dark:text-[#FBCA51] mb-1.5 tabular-nums">
                    {rel.readingTimeMinutes} {t.awareness.readingTime}
                  </div>
                  <h3 className="text-sm font-bold text-[#0A264C] dark:text-white line-clamp-2 leading-snug">
                    {pickLocalized(rel.title, lang)}
                  </h3>
                </button>
              ))}
            </div>
          </section>
        )}
      </article>
    );
  }

  return (
    <div className="space-y-12">
      <PageHeader
        eyebrow={t.nav.awareness}
        title={t.awareness.title}
        subtitle={t.awareness.subtitle}
        bannerImageUrl={awarenessBannerImg}
        bannerAlt="Serene sunlit courtyard garden symbolizing psychological calm and student safety"
      />

      {/* Search + Category Filter Bar */}
      <div className="havre-card p-5 space-y-4">
        <div className="relative max-w-lg">
          <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.actions.search}
            className="havre-input ps-10"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-2 min-h-[38px] rounded-xl text-xs font-semibold transition cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#061325] shadow-sm'
                : 'bg-[#F5F7FA] dark:bg-[#12284A] text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-[#1A355E]'
            }`}
          >
            {t.awareness.allCategories}
          </button>
          {OFFICIAL_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-2 min-h-[38px] rounded-xl text-xs font-semibold transition cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#061325] shadow-sm'
                  : 'bg-[#F5F7FA] dark:bg-[#12284A] text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-[#1A355E]'
              }`}
            >
              {cat.label[lang]}
            </button>
          ))}
        </div>
      </div>

      {/* Articles Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((k) => (
            <div key={k} className="h-64 rounded-2xl bg-slate-200/60 dark:bg-white/5 animate-pulse" />
          ))}
        </div>
      ) : filteredArticles.length === 0 ? (
        <div className="havre-card border-dashed p-12 text-center space-y-3">
          <BookOpen className="w-9 h-9 mx-auto text-slate-400" />
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
            {t.awareness.emptyState}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredArticles.map((art) => (
            <button
              key={art.id}
              type="button"
              onClick={() => {
                setActiveArticleId(art.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="group havre-card-interactive text-start overflow-hidden flex flex-col cursor-pointer"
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
                <h2 className="text-base font-bold text-[#0A264C] dark:text-white group-hover:text-[#1F3D64] dark:group-hover:text-[#FBCA51] transition line-clamp-2 leading-snug">
                  {pickLocalized(art.title, lang)}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 line-clamp-3 leading-relaxed">
                  {pickLocalized(art.summary, lang)}
                </p>
                <div className="mt-auto pt-4 text-xs text-slate-500 dark:text-slate-400 tabular-nums border-t border-slate-100 dark:border-white/[0.06] mt-4">
                  {art.authorName} · {art.publishedDate}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* 10 Official Awareness Categories Directory */}
      <section className="pt-8 space-y-5 border-t border-slate-200/90 dark:border-white/[0.09]">
        <h2 className="text-xl font-extrabold text-[#0A264C] dark:text-white tracking-tight">
          {t.awareness.allCategories}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {OFFICIAL_CATEGORIES.map((cat, idx) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setSelectedCategory(cat.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="havre-card-interactive text-start p-5 cursor-pointer"
            >
              <div className="text-xs font-extrabold text-[#C9840A] dark:text-[#FBCA51] mb-2 tabular-nums">
                {String(idx + 1).padStart(2, '0')}
              </div>
              <h3 className="text-sm font-bold text-[#0A264C] dark:text-white leading-snug">
                {cat.label[lang]}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                {cat.shortDesc[lang]}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* 15 Psychological Topics by School Stage */}
      <section className="pt-8 space-y-6 border-t border-slate-200/90 dark:border-white/[0.09]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0A264C] dark:text-white tracking-tight">
              {t.framework.topicsTitle}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {t.framework.topicsSubtitle}
            </p>
          </div>
          <div className="inline-flex flex-wrap bg-slate-200/70 dark:bg-white/[0.08] p-1 rounded-xl gap-1">
            {(['all', 'primary', 'middle', 'secondary'] as const).map((stage) => (
              <button
                key={stage}
                type="button"
                onClick={() => setTopicStage(stage)}
                className={`px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-semibold transition cursor-pointer ${
                  topicStage === stage
                    ? 'bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#061325] shadow-sm'
                    : 'text-slate-700 dark:text-slate-200'
                }`}
              >
                {STAGE_LABELS[stage][lang]}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {PSYCHOLOGICAL_TOPICS.filter(
            (topic) => topicStage === 'all' || topic.stages.includes(topicStage)
          ).map((topic) => (
            <div
              key={topic.id}
              className="havre-card p-5 flex items-start gap-3.5"
            >
              <span className="text-xs font-extrabold text-[#C9840A] dark:text-[#FBCA51] tabular-nums shrink-0 mt-0.5">
                {String(topic.id).padStart(2, '0')}
              </span>
              <div className="space-y-1 min-w-0">
                <h3 className="text-sm font-bold text-[#0A264C] dark:text-white leading-snug">
                  {topic.title[lang]}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {topic.stages.map((s) => STAGE_LABELS[s][lang]).join(' · ')}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

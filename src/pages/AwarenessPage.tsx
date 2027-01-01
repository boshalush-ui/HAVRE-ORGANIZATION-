import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Search } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { OFFICIAL_CATEGORIES } from '../i18n/translations';
import { fetchPublishedArticles } from '../lib/firestoreService';
import { SafeImage } from '../components/SafeImage';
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
      <article className="max-w-3xl mx-auto space-y-6">
        <button
          type="button"
          onClick={() => setActiveArticleId(null)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#1F3D64] dark:text-[#FBCA51] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          <span>{t.actions.back}</span>
        </button>

        <div className="space-y-3">
          <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {getCategoryLabel(activeArticle.categoryId)} · {activeArticle.publishedDate} ·{' '}
            {activeArticle.readingTimeMinutes} {t.awareness.readingTime}
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-[#0A264C] dark:text-white leading-tight text-balance">
            {pickLocalized(activeArticle.title, lang)}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {t.awareness.byAuthor}: <span className="font-semibold text-[#0A264C] dark:text-white">{activeArticle.authorName}</span>
          </p>
        </div>

        <SafeImage
          src={activeArticle.coverImageUrl}
          alt={pickLocalized(activeArticle.title, lang)}
          className="rounded-2xl border border-slate-200 dark:border-white/10"
          aspectClass="aspect-[16/9]"
        />

        <div className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-6 sm:p-8 space-y-4">
          <p className="text-base font-medium text-[#0A264C] dark:text-slate-100 leading-relaxed">
            {pickLocalized(activeArticle.summary, lang)}
          </p>
          <hr className="border-slate-200 dark:border-white/10" />
          <div className="text-[15px] text-slate-700 dark:text-slate-200 leading-[1.9] whitespace-pre-wrap">
            {pickLocalized(activeArticle.content, lang)}
          </div>
        </div>

        {relatedArticles.length > 0 && (
          <section className="space-y-4 pt-4">
            <h2 className="text-lg font-bold text-[#0A264C] dark:text-white">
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
                  className="text-start p-4 rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 hover:border-[#F6AA20] transition cursor-pointer"
                >
                  <div className="text-xs text-slate-500 dark:text-slate-400 mb-1 tabular-nums">
                    {rel.readingTimeMinutes} {t.awareness.readingTime}
                  </div>
                  <h3 className="text-sm font-bold text-[#0A264C] dark:text-white line-clamp-2">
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
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A264C] dark:text-white">
          {t.awareness.title}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl">
          {t.awareness.subtitle}
        </p>
      </header>

      {/* Search + Category Buttons */}
      <div className="space-y-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.actions.search}
            className="w-full min-h-[44px] ps-10 pe-4 rounded-xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/15 text-sm text-[#0A264C] dark:text-white placeholder:text-slate-400"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-semibold transition cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C]'
                : 'bg-white dark:bg-[#0D203B] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/10 hover:border-[#F6AA20]'
            }`}
          >
            {t.awareness.allCategories}
          </button>
          {OFFICIAL_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-semibold transition cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C]'
                  : 'bg-white dark:bg-[#0D203B] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/10 hover:border-[#F6AA20]'
              }`}
            >
              {cat.label[lang]}
            </button>
          ))}
        </div>
      </div>

      {/* Articles Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[1, 2, 3].map((k) => (
            <div key={k} className="h-64 rounded-2xl bg-slate-200/60 dark:bg-white/5 animate-pulse" />
          ))}
        </div>
      ) : filteredArticles.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#0D203B] border border-dashed border-slate-300 dark:border-white/15 p-10 text-center space-y-2">
          <BookOpen className="w-8 h-8 mx-auto text-slate-400" />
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
              className="group text-start rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 overflow-hidden hover:border-[#F6AA20] transition flex flex-col cursor-pointer"
            >
              <SafeImage src={art.coverImageUrl} alt={pickLocalized(art.title, lang)} />
              <div className="p-5 flex-1 flex flex-col">
                <div className="text-xs text-slate-500 dark:text-slate-400 mb-2 tabular-nums">
                  {getCategoryLabel(art.categoryId)} · {art.readingTimeMinutes} {t.awareness.readingTime}
                </div>
                <h2 className="text-base font-bold text-[#0A264C] dark:text-white group-hover:text-[#1F3D64] dark:group-hover:text-[#FBCA51] transition line-clamp-2">
                  {pickLocalized(art.title, lang)}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 line-clamp-3 leading-relaxed">
                  {pickLocalized(art.summary, lang)}
                </p>
                <div className="mt-auto pt-4 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {art.authorName} · {art.publishedDate}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Overview of all 10 official categories */}
      <section className="pt-6 space-y-4 border-t border-slate-200 dark:border-white/10">
        <h2 className="text-lg font-bold text-[#0A264C] dark:text-white">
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
              className="text-start p-4 rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 hover:border-[#F6AA20] transition cursor-pointer"
            >
              <div className="text-xs font-semibold text-[#F6AA20] mb-1 tabular-nums">
                {String(idx + 1).padStart(2, '0')}
              </div>
              <h3 className="text-sm font-bold text-[#0A264C] dark:text-white">{cat.label[lang]}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                {cat.shortDesc[lang]}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* 15 Psychological Topics by School Stage */}
      <section className="pt-6 space-y-5 border-t border-slate-200 dark:border-white/10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-[#0A264C] dark:text-white">
              {t.framework.topicsTitle}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {t.framework.topicsSubtitle}
            </p>
          </div>
          <div className="inline-flex flex-wrap bg-slate-200/70 dark:bg-white/10 p-1 rounded-xl gap-1">
            {(['all', 'primary', 'middle', 'secondary'] as const).map((stage) => (
              <button
                key={stage}
                type="button"
                onClick={() => setTopicStage(stage)}
                className={`px-3 py-1.5 min-h-[38px] rounded-lg text-xs font-semibold transition cursor-pointer ${
                  topicStage === stage
                    ? 'bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C]'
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
              className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-5 flex items-start gap-3"
            >
              <span className="text-xs font-extrabold text-[#F6AA20] tabular-nums shrink-0 mt-0.5">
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

import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, ExternalLink, Eye, Search } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { OFFICIAL_CATEGORIES } from '../i18n/translations';
import { fetchPublishedPublications, incrementPublicationView } from '../lib/firestoreService';
import { isValidSafeHttpsUrl, pickLocalized, type Publication, type PublicationType } from '../types';

export const LibraryPage: React.FC = () => {
  const { lang, t, firebaseUser } = useApp();
  const [items, setItems] = useState<Publication[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<PublicationType | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const list = await fetchPublishedPublications(60);
        if (active) setItems(list);
      } catch (err) {
        console.error('Library fetch error:', err);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && item.categoryId !== categoryFilter) return false;
      if (!q) return true;
      const hay = `${item.title.ku} ${item.title.ar} ${item.title.en} ${item.description.ku} ${item.description.ar} ${item.description.en} ${item.authorName}`.toLowerCase();
      return hay.includes(q);
    });
  }, [items, searchQuery, typeFilter, categoryFilter]);

  const handleOpenDocument = (pub: Publication) => {
    if (!pub.documentUrl || !isValidSafeHttpsUrl(pub.documentUrl)) return;
    if (firebaseUser) {
      void incrementPublicationView(pub.id);
      setItems((prev) =>
        prev.map((p) => (p.id === pub.id ? { ...p, viewCount: (p.viewCount || 0) + 1 } : p))
      );
    }
    window.open(pub.documentUrl, '_blank', 'noopener,noreferrer');
  };

  const getCategoryLabel = (catId: string) => {
    if (catId === 'general') return t.awareness.allCategories;
    return OFFICIAL_CATEGORIES.find((c) => c.id === catId)?.label[lang] || catId;
  };

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A264C] dark:text-white">
          {t.library.title}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl">
          {t.library.subtitle}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">{t.library.safeLinkNotice}</p>
      </header>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6 relative">
          <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.actions.search}
            className="w-full min-h-[44px] ps-10 pe-4 rounded-xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/15 text-sm"
          />
        </div>
        <div className="md:col-span-3">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as PublicationType | 'all')}
            className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/15 text-sm"
          >
            <option value="all">{t.library.allTypes}</option>
            <option value="booklet">{t.library.booklet}</option>
            <option value="pdf_guide">{t.library.pdf_guide}</option>
            <option value="scientific_article">{t.library.scientific_article}</option>
            <option value="student_resource">{t.library.student_resource}</option>
          </select>
        </div>
        <div className="md:col-span-3">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/15 text-sm"
          >
            <option value="all">{t.awareness.allCategories}</option>
            {OFFICIAL_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label[lang]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((k) => (
            <div key={k} className="h-48 rounded-2xl bg-slate-200/60 dark:bg-white/5 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#0D203B] border border-dashed border-slate-300 dark:border-white/15 p-10 text-center space-y-2">
          <BookOpen className="w-8 h-8 mx-auto text-slate-400" />
          <p className="text-sm text-slate-600 dark:text-slate-300">{t.library.emptyState}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((pub) => {
            const safeUrl = Boolean(pub.documentUrl) && isValidSafeHttpsUrl(pub.documentUrl);
            return (
              <article
                key={pub.id}
                className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-6 flex flex-col space-y-3"
              >
                <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {t.library[pub.type]} · {pub.publishedYear} · {getCategoryLabel(pub.categoryId)}
                </div>
                <h2 className="text-base font-bold text-[#0A264C] dark:text-white">
                  {pickLocalized(pub.title, lang)}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed flex-1">
                  {pickLocalized(pub.description, lang)}
                </p>
                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-white/10 gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    <Eye className="w-3.5 h-3.5" />
                    {pub.viewCount || 0} {t.library.views}
                  </span>
                  {safeUrl && (
                    <button
                      type="button"
                      onClick={() => handleOpenDocument(pub)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C] text-xs font-bold hover:opacity-90 transition cursor-pointer"
                    >
                      <span>{t.actions.openDocument}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

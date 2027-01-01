import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, RefreshCw } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import {
  createEmptyOrgStats,
  createEmptyPublicStats,
  fetchDailyStats,
  fetchLiveOrgStats,
  fetchPublicSiteStats,
} from '../../lib/analyticsService';
import { fetchAllCollection } from '../../lib/firestoreService';
import type {
  Article,
  DailySiteStat,
  HavreEvent,
  LiveOrgStats,
  Publication,
  PublicSiteStats,
  School,
} from '../../types';

type DatePreset = '7d' | '30d' | '90d' | 'all';

function daysAgoKey(days: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10);
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export const AnalyticsPanel: React.FC = () => {
  const { t, theme, showToast } = useApp();
  const [loading, setLoading] = useState(true);
  const [preset, setPreset] = useState<DatePreset>('30d');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const [siteStats, setSiteStats] = useState<PublicSiteStats>(createEmptyPublicStats);
  const [orgStats, setOrgStats] = useState<LiveOrgStats>(createEmptyOrgStats);
  const [dailyStats, setDailyStats] = useState<DailySiteStat[]>([]);
  const [events, setEvents] = useState<HavreEvent[]>([]);
  const [schools, setSchools] = useState<School[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [publications, setPublications] = useState<Publication[]>([]);

  const isDark = theme === 'dark';
  const gridColor = isDark ? 'rgba(255,255,255,0.1)' : '#E2E8F0';
  const axisColor = isDark ? '#CBD5E1' : '#475569';
  const tooltipStyle = useMemo(
    () => ({
      backgroundColor: isDark ? '#0D203B' : '#FFFFFF',
      border: isDark ? '1px solid rgba(255,255,255,0.15)' : '1px solid #CBD5E1',
      borderRadius: '12px',
      color: isDark ? '#F8FAFC' : '#0A264C',
      fontSize: '12px',
    }),
    [isDark]
  );

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const [site, org, daily, evts, schs, arts, pubs] = await Promise.all([
        fetchPublicSiteStats(),
        fetchLiveOrgStats(),
        fetchDailyStats(365),
        fetchAllCollection<HavreEvent>('events', 300),
        fetchAllCollection<School>('schools', 300),
        fetchAllCollection<Article>('articles', 300),
        fetchAllCollection<Publication>('publications', 300),
      ]);
      setSiteStats(site);
      setOrgStats(org);
      setDailyStats(daily);
      setEvents(evts);
      setSchools(schs);
      setArticles(arts);
      setPublications(pubs);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load analytics', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  const effectiveRange = useMemo(() => {
    const start =
      fromDate ||
      (preset === '7d'
        ? daysAgoKey(6)
        : preset === '30d'
        ? daysAgoKey(29)
        : preset === '90d'
        ? daysAgoKey(89)
        : '');
    const end = toDate || '';
    return { start, end };
  }, [preset, fromDate, toDate]);

  const inRange = useCallback(
    (dateStr?: string) => {
      if (!dateStr) return !effectiveRange.start && !effectiveRange.end;
      const key = dateStr.slice(0, 10);
      if (effectiveRange.start && key < effectiveRange.start) return false;
      if (effectiveRange.end && key > effectiveRange.end) return false;
      return true;
    },
    [effectiveRange]
  );

  const filteredDaily = useMemo(
    () => dailyStats.filter((d) => inRange(d.date)),
    [dailyStats, inRange]
  );

  const monthlyVisitorsData = useMemo(() => {
    const map = new Map<string, { month: string; visits: number; uniqueVisitors: number }>();
    for (const row of filteredDaily) {
      const m = row.date.slice(0, 7);
      const cur = map.get(m) || { month: m, visits: 0, uniqueVisitors: 0 };
      cur.visits += row.visits;
      cur.uniqueVisitors += row.uniqueVisitors;
      map.set(m, cur);
    }
    return Array.from(map.values()).sort((a, b) => a.month.localeCompare(b.month));
  }, [filteredDaily]);

  const monthlyActivitiesData = useMemo(() => {
    const map = new Map<string, { month: string; count: number }>();
    for (const evt of events) {
      if (evt.status !== 'published' || evt.timing !== 'previous') continue;
      if (!inRange(evt.eventDate)) continue;
      const m = (evt.eventDate || '').slice(0, 7);
      if (!m) continue;
      const cur = map.get(m) || { month: m, count: 0 };
      cur.count += 1;
      map.set(m, cur);
    }
    return Array.from(map.values()).sort((a, b) => a.month.localeCompare(b.month));
  }, [events, inRange]);

  const schoolParticipationData = useMemo(() => {
    const levels: Array<School['educationLevel']> = [
      'primary',
      'basic',
      'preparatory',
      'vocational',
      'mixed',
    ];
    const activeSchools = schools.filter((s) => s.status === 'active');
    return levels
      .map((level) => ({
        level: t.schools.educationLevels[level],
        count: activeSchools.filter((s) => s.educationLevel === level).length,
      }))
      .filter((item) => item.count > 0);
  }, [schools, t]);

  const publicationsData = useMemo(() => {
    const pubArticles = articles.filter((a) => a.status === 'published' && inRange(a.publishedDate)).length;
    const pubLibrary = publications.filter((p) => p.status === 'published').length;
    return [
      { label: t.analytics.articlesLabel, count: pubArticles },
      { label: t.analytics.publicationsLabel, count: pubLibrary },
    ];
  }, [articles, publications, inRange, t]);

  const performanceRows = useMemo(
    () => [
      { metric: t.analytics.allTimeVisits, value: siteStats.totalVisits, source: 'public_stats/summary' },
      { metric: t.stats.uniqueVisitors, value: siteStats.uniqueVisitors, source: 'public_stats/summary' },
      { metric: t.analytics.pageViews, value: siteStats.pageViews, source: 'public_stats/summary' },
      { metric: t.stats.participatingSchools, value: orgStats.participatingSchools, source: 'schools (active)' },
      { metric: t.stats.studentsReached, value: orgStats.studentsReached, source: 'events (completed)' },
      { metric: t.stats.completedSeminars, value: orgStats.completedSeminars, source: 'events (seminar, completed)' },
      { metric: t.stats.completedWorkshops, value: orgStats.completedWorkshops, source: 'events (workshop, completed)' },
      { metric: t.stats.completedCampaigns, value: orgStats.completedCampaigns, source: 'events (campaign, completed)' },
      { metric: t.stats.publishedResources, value: orgStats.publishedResources, source: 'articles + publications' },
      { metric: t.stats.activeMembers, value: orgStats.activeMembers, source: 'team_members (visible)' },
    ],
    [siteStats, orgStats, t]
  );

  const handleExportCsv = () => {
    const lines: string[] = [];
    lines.push([t.analytics.metricCol, t.analytics.valueCol, t.analytics.sourceCol].map(escapeCsvCell).join(','));
    for (const row of performanceRows) {
      lines.push([row.metric, row.value, row.source].map(escapeCsvCell).join(','));
    }
    if (filteredDaily.length > 0) {
      lines.push('');
      lines.push(['Date', t.analytics.visitsSeries, t.analytics.uniqueSeries, t.analytics.pageViewsSeries].map(escapeCsvCell).join(','));
      for (const d of filteredDaily) {
        lines.push([d.date, d.visits, d.uniqueVisitors, d.pageViews].map(escapeCsvCell).join(','));
      }
    }
    // Prefix UTF-8 BOM so Kurdish Badini and Arabic text renders accurately in Excel
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `havre-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const hasAnyPublications = publicationsData.some((d) => d.count > 0);

  return (
    <div className="space-y-8">
      {/* Header + Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-5">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-[#0A264C] dark:text-white">{t.analytics.title}</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t.analytics.subtitle} · {t.analytics.staffExcludedNote}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void loadAnalytics()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-slate-200 dark:border-white/15 text-xs font-semibold cursor-pointer hover:bg-slate-50 dark:hover:bg-white/5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            {t.analytics.refresh}
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-lg bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C] text-xs font-bold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {t.analytics.exportCsv}
          </button>
        </div>
      </div>

      {/* Date Range Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex flex-wrap bg-slate-200/70 dark:bg-white/10 p-1 rounded-xl gap-1">
          {([
            { id: '7d', label: t.analytics.range7d },
            { id: '30d', label: t.analytics.range30d },
            { id: '90d', label: t.analytics.range90d },
            { id: 'all', label: t.analytics.rangeAll },
          ] as const).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setPreset(item.id);
                setFromDate('');
                setToDate('');
              }}
              className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold transition cursor-pointer ${
                preset === item.id && !fromDate && !toDate
                  ? 'bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C]'
                  : 'text-slate-700 dark:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <label className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <span>{t.analytics.fromDate}</span>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="min-h-[36px] px-2.5 rounded-lg bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/15 text-xs"
            />
          </label>
          <label className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <span>{t.analytics.toDate}</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="min-h-[36px] px-2.5 rounded-lg bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/15 text-xs"
            />
          </label>
        </div>
      </div>

      {/* Website Analytics KPIs */}
      <section className="space-y-3">
        <h3 className="text-base font-bold text-[#0A264C] dark:text-white">
          {t.analytics.websiteSection}
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
          {[
            { label: t.stats.totalVisits, val: siteStats.totalVisits },
            { label: t.stats.uniqueVisitors, val: siteStats.uniqueVisitors },
            { label: t.analytics.pageViews, val: siteStats.pageViews },
            { label: t.analytics.todayVisits, val: siteStats.dailyVisits },
            { label: t.analytics.weekVisits, val: siteStats.weeklyVisits },
            { label: t.analytics.monthVisits, val: siteStats.monthlyVisits },
            { label: t.analytics.allTimeVisits, val: siteStats.totalVisits },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-4"
            >
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                {kpi.label}
              </p>
              <p className="text-2xl font-extrabold text-[#0A264C] dark:text-[#FBCA51] mt-1 tabular-nums">
                {loading ? '—' : kpi.val.toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Organization Analytics KPIs */}
      <section className="space-y-3">
        <h3 className="text-base font-bold text-[#0A264C] dark:text-white">
          {t.analytics.orgSection}
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
          {[
            { label: t.stats.participatingSchools, val: orgStats.participatingSchools },
            { label: t.stats.studentsReached, val: orgStats.studentsReached },
            { label: t.stats.completedSeminars, val: orgStats.completedSeminars },
            { label: t.stats.completedWorkshops, val: orgStats.completedWorkshops },
            { label: t.stats.completedCampaigns, val: orgStats.completedCampaigns },
            { label: t.stats.publishedResources, val: orgStats.publishedResources },
            { label: t.stats.activeMembers, val: orgStats.activeMembers },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-4"
            >
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                {kpi.label}
              </p>
              <p className="text-2xl font-extrabold text-[#0A264C] dark:text-[#FBCA51] mt-1 tabular-nums">
                {loading ? '—' : kpi.val.toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 5 Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Daily Visitor Growth */}
        <div className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-5 space-y-3">
          <h3 className="text-sm font-bold text-[#0A264C] dark:text-white">
            {t.analytics.chartDailyVisitors}
          </h3>
          {filteredDaily.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-xs text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-white/10 rounded-xl">
              {t.analytics.noChartData}
            </div>
          ) : (
            <div className="h-64 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={filteredDaily}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="date" tick={{ fill: axisColor, fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fill: axisColor, fontSize: 11 }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Line type="monotone" dataKey="visits" name={t.analytics.visitsSeries} stroke="#0A264C" strokeWidth={2.5} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="uniqueVisitors" name={t.analytics.uniqueSeries} stroke="#F6AA20" strokeWidth={2.5} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* 2. Monthly Visitor Growth */}
        <div className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-5 space-y-3">
          <h3 className="text-sm font-bold text-[#0A264C] dark:text-white">
            {t.analytics.chartMonthlyVisitors}
          </h3>
          {monthlyVisitorsData.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-xs text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-white/10 rounded-xl">
              {t.analytics.noChartData}
            </div>
          ) : (
            <div className="h-64 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyVisitorsData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="month" tick={{ fill: axisColor, fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fill: axisColor, fontSize: 11 }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="visits" name={t.analytics.visitsSeries} fill="#1F3D64" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="uniqueVisitors" name={t.analytics.uniqueSeries} fill="#F6AA20" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* 3. Monthly Completed Activities */}
        <div className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-5 space-y-3">
          <h3 className="text-sm font-bold text-[#0A264C] dark:text-white">
            {t.analytics.chartMonthlyActivities}
          </h3>
          {monthlyActivitiesData.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-xs text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-white/10 rounded-xl">
              {t.analytics.noChartData}
            </div>
          ) : (
            <div className="h-64 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyActivitiesData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="month" tick={{ fill: axisColor, fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fill: axisColor, fontSize: 11 }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="count" name={t.analytics.countSeries} fill="#0A264C" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* 4. School Participation by Level */}
        <div className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-5 space-y-3">
          <h3 className="text-sm font-bold text-[#0A264C] dark:text-white">
            {t.analytics.chartSchoolParticipation}
          </h3>
          {schoolParticipationData.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-xs text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-white/10 rounded-xl">
              {t.analytics.noChartData}
            </div>
          ) : (
            <div className="h-64 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={schoolParticipationData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="level" tick={{ fill: axisColor, fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fill: axisColor, fontSize: 11 }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="count" name={t.analytics.countSeries} fill="#F6AA20" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* 5. Educational Publications & Articles */}
        <div className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-5 space-y-3 lg:col-span-2">
          <h3 className="text-sm font-bold text-[#0A264C] dark:text-white">
            {t.analytics.chartPublications}
          </h3>
          {!hasAnyPublications ? (
            <div className="h-52 flex items-center justify-center text-xs text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-white/10 rounded-xl">
              {t.analytics.noChartData}
            </div>
          ) : (
            <div className="h-60 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={publicationsData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="label" tick={{ fill: axisColor, fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fill: axisColor, fontSize: 11 }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="count" name={t.analytics.countSeries} fill="#1F3D64" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Organization Performance Overview Table */}
      <section className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 overflow-hidden">
        <div className="p-5 border-b border-slate-200 dark:border-white/10">
          <h3 className="text-base font-bold text-[#0A264C] dark:text-white">
            {t.analytics.performanceTitle}
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#F6F8FB] dark:bg-[#132B4F] text-xs font-bold text-slate-600 dark:text-slate-300">
                <th className="text-start px-5 py-3">{t.analytics.metricCol}</th>
                <th className="text-start px-5 py-3">{t.analytics.valueCol}</th>
                <th className="text-start px-5 py-3">{t.analytics.sourceCol}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/10">
              {performanceRows.map((row) => (
                <tr key={row.metric}>
                  <td className="px-5 py-3 font-medium text-[#0A264C] dark:text-slate-100">
                    {row.metric}
                  </td>
                  <td className="px-5 py-3 font-extrabold text-[#1F3D64] dark:text-[#FBCA51] tabular-nums">
                    {row.value.toLocaleString()}
                  </td>
                  <td className="px-5 py-3 text-xs text-slate-500 dark:text-slate-400" dir="ltr">
                    {row.source}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

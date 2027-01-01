import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  CalendarCheck,
  Globe2,
  GraduationCap,
  Megaphone,
  School,
  UserCheck,
  Users,
  Wrench,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import {
  createEmptyOrgStats,
  createEmptyPublicStats,
  fetchLiveOrgStats,
  fetchPublicSiteStats,
} from '../lib/analyticsService';
import type { LiveOrgStats, PublicSiteStats } from '../types';

function useCountUp(target: number, start: boolean, duration = 900): number {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!start) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || target === 0) {
      setValue(target);
      return;
    }

    let rafId = 0;
    const begin = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - begin) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, start, duration]);

  return value;
}

interface StatCardProps {
  label: string;
  hint: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  visible: boolean;
  loading: boolean;
  highlight?: boolean;
}

const StatCard: React.FC<StatCardProps> = ({
  label,
  hint,
  value,
  icon: Icon,
  visible,
  loading,
  highlight = false,
}) => {
  const displayValue = useCountUp(value, visible && !loading);

  return (
    <div
      className={`rounded-2xl p-5 border flex flex-col gap-2 transition ${
        highlight
          ? 'bg-white/10 border-[#F6AA20]/40'
          : 'bg-white/[0.06] border-white/10 hover:border-[#F6AA20]/40'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold text-slate-200 leading-snug">{label}</span>
        <Icon className="w-4 h-4 text-[#FBCA51] shrink-0" />
      </div>
      <div className="text-2xl sm:text-3xl font-extrabold text-[#FBCA51] tabular-nums tracking-tight">
        {loading ? '—' : displayValue.toLocaleString()}
      </div>
      <p className="text-[11px] sm:text-xs text-slate-300/90 leading-relaxed">{hint}</p>
    </div>
  );
};

export const StatsSection: React.FC = () => {
  const { t, lang } = useApp();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [siteStats, setSiteStats] = useState<PublicSiteStats>(createEmptyPublicStats);
  const [orgStats, setOrgStats] = useState<LiveOrgStats>(createEmptyOrgStats);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [site, org] = await Promise.all([fetchPublicSiteStats(), fetchLiveOrgStats()]);
        if (!active) return;
        setSiteStats(site);
        setOrgStats(org);
      } catch (err) {
        console.warn('StatsSection load error:', err);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const items: {
    key: string;
    label: string;
    hint: string;
    value: number;
    icon: React.ComponentType<{ className?: string }>;
    highlight?: boolean;
  }[] = [
    {
      key: 'totalVisits',
      label: t.stats.totalVisits,
      hint: t.stats.totalVisitsHint,
      value: siteStats.totalVisits,
      icon: Globe2,
      highlight: true,
    },
    {
      key: 'uniqueVisitors',
      label: t.stats.uniqueVisitors,
      hint: t.stats.uniqueVisitorsHint,
      value: siteStats.uniqueVisitors,
      icon: UserCheck,
      highlight: true,
    },
    {
      key: 'participatingSchools',
      label: t.stats.participatingSchools,
      hint: t.stats.participatingSchoolsHint,
      value: orgStats.participatingSchools,
      icon: School,
    },
    {
      key: 'studentsReached',
      label: t.stats.studentsReached,
      hint: t.stats.studentsReachedHint,
      value: orgStats.studentsReached,
      icon: GraduationCap,
    },
    {
      key: 'completedSeminars',
      label: t.stats.completedSeminars,
      hint: t.stats.completedSeminarsHint,
      value: orgStats.completedSeminars,
      icon: CalendarCheck,
    },
    {
      key: 'completedWorkshops',
      label: t.stats.completedWorkshops,
      hint: t.stats.completedWorkshopsHint,
      value: orgStats.completedWorkshops,
      icon: Wrench,
    },
    {
      key: 'completedCampaigns',
      label: t.stats.completedCampaigns,
      hint: t.stats.completedCampaignsHint,
      value: orgStats.completedCampaigns,
      icon: Megaphone,
    },
    {
      key: 'publishedResources',
      label: t.stats.publishedResources,
      hint: t.stats.publishedResourcesHint,
      value: orgStats.publishedResources,
      icon: BookOpen,
    },
    {
      key: 'activeMembers',
      label: t.stats.activeMembers,
      hint: t.stats.activeMembersHint,
      value: orgStats.activeMembers,
      icon: Users,
    },
  ];

  return (
    <section
      ref={sectionRef}
      aria-labelledby="havre-numbers-title"
      className="rounded-3xl bg-[#0A264C] text-white border border-[#1F3D64] p-6 sm:p-8 lg:p-10 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-white/10 pb-5">
        <div className="space-y-1">
          <p className="text-xs font-bold tracking-widest text-[#FBCA51] uppercase" dir={lang === 'ar' ? 'ltr' : undefined}>
            {t.stats.subtitle}
          </p>
          <h2 id="havre-numbers-title" className="text-2xl sm:text-3xl font-extrabold">
            {t.stats.title}
          </h2>
        </div>
        <p className="text-xs text-slate-300 max-w-md leading-relaxed">
          {t.stats.disclaimer}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item) => (
          <StatCard
            key={item.key}
            label={item.label}
            hint={item.hint}
            value={item.value}
            icon={item.icon}
            visible={visible}
            loading={loading}
            highlight={item.highlight}
          />
        ))}
      </div>
    </section>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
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
import { HAVRE_EASE, StaggerGroup, StaggerItem } from './MotionPrimitives';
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

interface StatMetricProps {
  label: string;
  hint: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  visible: boolean;
  loading: boolean;
  featured?: boolean;
}

const StatMetric: React.FC<StatMetricProps> = ({
  label,
  hint,
  value,
  icon: Icon,
  visible,
  loading,
  featured = false,
}) => {
  const displayValue = useCountUp(value, visible && !loading);

  if (featured) {
    return (
      <div className="flex flex-col gap-2.5 py-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-300 tracking-wide">
          <span className="w-8 h-8 rounded-lg bg-[#F6AA20]/15 border border-[#F6AA20]/30 flex items-center justify-center shrink-0">
            <Icon className="w-4 h-4 text-[#FBCA51]" />
          </span>
          <span>{label}</span>
        </div>
        <div className="text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold text-[#FBCA51] tabular-nums tracking-tight leading-none">
          {loading ? '—' : displayValue.toLocaleString()}
        </div>
        <p className="text-xs text-slate-300/85 leading-relaxed max-w-sm">{hint}</p>
      </div>
    );
  }

  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2, ease: HAVRE_EASE }}
      className="group flex flex-col gap-2 p-5 rounded-2xl bg-white/[0.045] border border-white/[0.09] hover:bg-white/[0.075] hover:border-[#F6AA20]/35 transition-colors h-full"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-200 leading-snug">{label}</span>
        <Icon className="w-4 h-4 text-[#FBCA51]/90 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-125 group-hover:-rotate-12" />
      </div>
      <div className="text-2xl sm:text-3xl font-extrabold text-white tabular-nums tracking-tight">
        {loading ? '—' : displayValue.toLocaleString()}
      </div>
      <p className="text-[11px] text-slate-300/75 leading-relaxed">{hint}</p>
    </motion.div>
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

  const primaryVisitorStats = [
    {
      key: 'totalVisits',
      label: t.stats.totalVisits,
      hint: t.stats.totalVisitsHint,
      value: siteStats.totalVisits,
      icon: Globe2,
    },
    {
      key: 'uniqueVisitors',
      label: t.stats.uniqueVisitors,
      hint: t.stats.uniqueVisitorsHint,
      value: siteStats.uniqueVisitors,
      icon: UserCheck,
    },
  ];

  const orgAchievementStats = [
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
      className="relative rounded-3xl bg-[#0A264C] havre-fallback-pattern text-white border border-[#1F3D64]/80 p-7 sm:p-10 lg:p-12 space-y-8 overflow-hidden shadow-[0_18px_45px_-20px_rgba(10,38,76,0.45)]"
    >
      {/* Top subtle gold hairline */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-transparent via-[#F6AA20] to-transparent opacity-80"
      />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div className="space-y-1.5">
          <p
            className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.16em] uppercase text-[#FBCA51]"
            dir={lang === 'ar' ? 'ltr' : undefined}
          >
            <span aria-hidden="true" className="w-4 h-[2px] bg-[#F6AA20] rounded-full" />
            <span>{t.stats.subtitle}</span>
          </p>
          <h2 id="havre-numbers-title" className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {t.stats.title}
          </h2>
        </div>
        <p className="text-xs text-slate-300/85 max-w-md leading-relaxed">
          {t.stats.disclaimer}
        </p>
      </div>

      {/* Headline Visitor Reach */}
      <StaggerGroup stagger={0.09} className="grid grid-cols-1 sm:grid-cols-2 gap-8 pb-6 border-b border-white/10">
        {primaryVisitorStats.map((item) => (
          <StaggerItem key={item.key}>
            <StatMetric
              label={item.label}
              hint={item.hint}
              value={item.value}
              icon={item.icon}
              visible={visible}
              loading={loading}
              featured
            />
          </StaggerItem>
        ))}
      </StaggerGroup>

      {/* Organizational Metrics */}
      <StaggerGroup stagger={0.05} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {orgAchievementStats.map((item) => (
          <StaggerItem key={item.key} className="h-full">
            <StatMetric
              label={item.label}
              hint={item.hint}
              value={item.value}
              icon={item.icon}
              visible={visible}
              loading={loading}
            />
          </StaggerItem>
        ))}
      </StaggerGroup>
    </section>
  );
};

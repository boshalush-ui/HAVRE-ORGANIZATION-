import {
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from './firebase';
import type {
  DailySiteStat,
  HavreEvent,
  LiveOrgStats,
  PublicSiteStats,
} from '../types';

const SESSION_VISIT_KEY = 'havre_session_visit_counted';
const UNIQUE_VISITOR_KEY = 'havre_visitor_counted';

const trackedRoutesThisMount = new Set<string>();
let sessionWriteAttempted = false;

export function getTodayKey(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function getMonthKey(date: Date = new Date()): string {
  return date.toISOString().slice(0, 7);
}

export function getWeekKey(date: Date = new Date()): string {
  const utc = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayNum = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((utc.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function createEmptyPublicStats(): PublicSiteStats {
  return {
    totalVisits: 0,
    uniqueVisitors: 0,
    pageViews: 0,
    dailyDate: getTodayKey(),
    dailyVisits: 0,
    weeklyKey: getWeekKey(),
    weeklyVisits: 0,
    monthlyKey: getMonthKey(),
    monthlyVisits: 0,
  };
}

export function createEmptyOrgStats(): LiveOrgStats {
  return {
    participatingSchools: 0,
    studentsReached: 0,
    completedSeminars: 0,
    completedWorkshops: 0,
    completedCampaigns: 0,
    publishedResources: 0,
    activeMembers: 0,
  };
}

function readStorageFlag(storage: Storage | undefined, key: string): boolean {
  if (!storage) return false;
  try {
    return storage.getItem(key) === '1';
  } catch {
    return false;
  }
}

function writeStorageFlag(storage: Storage | undefined, key: string): void {
  if (!storage) return;
  try {
    storage.setItem(key, '1');
  } catch {
    // ignore storage quota/privacy restrictions
  }
}

export async function trackWebsiteVisit({
  isStaff,
  route,
}: {
  isStaff: boolean;
  route: string;
}): Promise<void> {
  if (typeof window === 'undefined') return;
  // Never count authenticated staff/admin traffic or admin panel views
  if (isStaff || route === 'admin') return;

  const routeKey = `${getTodayKey()}:${route}`;
  if (trackedRoutesThisMount.has(routeKey)) return;
  trackedRoutesThisMount.add(routeKey);

  const alreadySessionVisited =
    sessionWriteAttempted || readStorageFlag(window.sessionStorage, SESSION_VISIT_KEY);
  const alreadyUniqueVisitor = readStorageFlag(window.localStorage, UNIQUE_VISITOR_KEY);

  const visitDelta: 0 | 1 = alreadySessionVisited ? 0 : 1;
  const uniqueDelta: 0 | 1 = visitDelta === 1 && !alreadyUniqueVisitor ? 1 : 0;
  const pageViewDelta: 0 | 1 = 1;

  if (visitDelta === 1) {
    sessionWriteAttempted = true;
    writeStorageFlag(window.sessionStorage, SESSION_VISIT_KEY);
  }
  if (uniqueDelta === 1) {
    writeStorageFlag(window.localStorage, UNIQUE_VISITOR_KEY);
  }

  const today = getTodayKey();
  const week = getWeekKey();
  const month = getMonthKey();

  try {
    const summaryRef = doc(db, 'public_stats', 'summary');
    const snap = await getDoc(summaryRef);

    if (!snap.exists()) {
      await setDoc(summaryRef, {
        totalVisits: visitDelta,
        uniqueVisitors: uniqueDelta,
        pageViews: pageViewDelta,
        dailyDate: today,
        dailyVisits: visitDelta,
        weeklyKey: week,
        weeklyVisits: visitDelta,
        monthlyKey: month,
        monthlyVisits: visitDelta,
        updatedAt: serverTimestamp(),
      });
    } else {
      const existing = snap.data() as Partial<PublicSiteStats>;
      const updates: Record<string, unknown> = {
        totalVisits: increment(visitDelta),
        uniqueVisitors: increment(uniqueDelta),
        pageViews: increment(pageViewDelta),
        updatedAt: serverTimestamp(),
      };

      if (existing.dailyDate === today) {
        updates.dailyDate = today;
        updates.dailyVisits = increment(visitDelta);
      } else {
        updates.dailyDate = today;
        updates.dailyVisits = visitDelta;
      }

      if (existing.weeklyKey === week) {
        updates.weeklyKey = week;
        updates.weeklyVisits = increment(visitDelta);
      } else {
        updates.weeklyKey = week;
        updates.weeklyVisits = visitDelta;
      }

      if (existing.monthlyKey === month) {
        updates.monthlyKey = month;
        updates.monthlyVisits = increment(visitDelta);
      } else {
        updates.monthlyKey = month;
        updates.monthlyVisits = visitDelta;
      }

      await updateDoc(summaryRef, updates);
    }
  } catch (err) {
    // Non-fatal: analytics must never disrupt visitors
    console.warn('Public stats tracking skipped:', err);
  }

  try {
    const dailyRef = doc(db, 'site_daily_stats', today);
    await setDoc(
      dailyRef,
      {
        date: today,
        visits: increment(visitDelta),
        uniqueVisitors: increment(uniqueDelta),
        pageViews: increment(pageViewDelta),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (err) {
    console.warn('Daily stats tracking skipped:', err);
  }
}

export async function fetchPublicSiteStats(): Promise<PublicSiteStats> {
  try {
    const snap = await getDoc(doc(db, 'public_stats', 'summary'));
    if (!snap.exists()) return createEmptyPublicStats();
    const d = snap.data() as Partial<PublicSiteStats>;
    const today = getTodayKey();
    const week = getWeekKey();
    const month = getMonthKey();
    return {
      totalVisits: Number(d.totalVisits) || 0,
      uniqueVisitors: Number(d.uniqueVisitors) || 0,
      pageViews: Number(d.pageViews) || 0,
      dailyDate: d.dailyDate || today,
      dailyVisits: d.dailyDate === today ? Number(d.dailyVisits) || 0 : 0,
      weeklyKey: d.weeklyKey || week,
      weeklyVisits: d.weeklyKey === week ? Number(d.weeklyVisits) || 0 : 0,
      monthlyKey: d.monthlyKey || month,
      monthlyVisits: d.monthlyKey === month ? Number(d.monthlyVisits) || 0 : 0,
      updatedAt: d.updatedAt,
    };
  } catch (err) {
    console.warn('Could not fetch public site stats:', err);
    return createEmptyPublicStats();
  }
}

export async function fetchLiveOrgStats(): Promise<LiveOrgStats> {
  try {
    const [schoolsSnap, eventsSnap, pubsSnap, articlesSnap, membersSnap] = await Promise.all([
      getDocs(query(collection(db, 'schools'), where('status', '==', 'active'), limit(500))),
      getDocs(query(collection(db, 'events'), where('status', '==', 'published'), limit(500))),
      getDocs(query(collection(db, 'publications'), where('status', '==', 'published'), limit(500))),
      getDocs(query(collection(db, 'articles'), where('status', '==', 'published'), limit(500))),
      getDocs(query(collection(db, 'team_members'), where('isVisible', '==', true), limit(500))),
    ]);

    const completedEvents = eventsSnap.docs
      .map((d) => d.data() as Omit<HavreEvent, 'id'>)
      .filter((e) => e.timing === 'previous');

    let studentsReached = 0;
    let completedSeminars = 0;
    let completedWorkshops = 0;
    let completedCampaigns = 0;

    for (const evt of completedEvents) {
      const reach = Number(evt.studentsReached);
      if (Number.isFinite(reach) && reach > 0) {
        studentsReached += reach;
      }
      if (evt.eventType === 'seminar') completedSeminars += 1;
      else if (evt.eventType === 'workshop') completedWorkshops += 1;
      else if (evt.eventType === 'campaign') completedCampaigns += 1;
    }

    return {
      participatingSchools: schoolsSnap.size,
      studentsReached,
      completedSeminars,
      completedWorkshops,
      completedCampaigns,
      publishedResources: pubsSnap.size + articlesSnap.size,
      activeMembers: membersSnap.size,
    };
  } catch (err) {
    console.warn('Could not fetch live org stats:', err);
    return createEmptyOrgStats();
  }
}

export async function fetchDailyStats(maxDays = 365): Promise<DailySiteStat[]> {
  try {
    const snap = await getDocs(query(collection(db, 'site_daily_stats'), limit(maxDays)));
    return snap.docs
      .map((d) => {
        const data = d.data() as Partial<DailySiteStat>;
        return {
          date: data.date || d.id,
          visits: Number(data.visits) || 0,
          uniqueVisitors: Number(data.uniqueVisitors) || 0,
          pageViews: Number(data.pageViews) || 0,
          updatedAt: data.updatedAt,
        };
      })
      .sort((a, b) => a.date.localeCompare(b.date));
  } catch (err) {
    console.warn('Could not fetch daily site stats:', err);
    return [];
  }
}

import React, { useCallback, useEffect, useState } from 'react';
import { Plus, ShieldAlert, Trash2, Edit3, RefreshCw } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { OFFICIAL_CATEGORIES, ROLE_LABELS } from '../i18n/translations';
import { OFFICIAL_LEADERSHIP_TEAM } from '../data/officialTeam';
import { LocalizedFieldInputs } from '../components/admin/LocalizedFieldInputs';
import { AnalyticsPanel } from '../components/admin/AnalyticsPanel';
import { PageHeader } from '../components/PageHeader';
import {
  deleteEntity,
  fetchActivityLogs,
  fetchAdminCounts,
  fetchAllCollection,
  fetchAllUsers,
  fetchOrgSettings,
  saveAnnouncement,
  saveArticle,
  saveEvent,
  saveOrgSettings,
  savePublication,
  saveSchool,
  saveTeamMember,
  updateContactMessageStatus,
  updateRegistrationStatus,
  updateSchoolRequestStatus,
  updateUserRole,
} from '../lib/firestoreService';
import {
  pickLocalized,
  type ActivityLog,
  type Announcement,
  type Article,
  type AwarenessCategoryId,
  type ContactMessage,
  type ContactMessageStatus,
  type EducationLevel,
  type EventRegistration,
  type EventRegistrationStatus,
  type EventType,
  type HavreEvent,
  type LocalizedText,
  type OrgSettings,
  type Publication,
  type PublicationType,
  type School,
  type SchoolRequest,
  type SchoolRequestStatus,
  type TeamMember,
  type UserProfile,
  type UserRole,
} from '../types';

type AdminTab =
  | 'overview'
  | 'analytics'
  | 'articles'
  | 'events'
  | 'announcements'
  | 'publications'
  | 'schools'
  | 'requests'
  | 'registrations'
  | 'team'
  | 'messages'
  | 'users'
  | 'settings'
  | 'logs';

const EMPTY_LOCALIZED: LocalizedText = { ku: '', ar: '', en: '' };
const TODAY = new Date().toISOString().slice(0, 10);

export const AdminDashboard: React.FC = () => {
  const {
    lang,
    t,
    profile,
    isStaff,
    isContentManager,
    isAdminOrSuper,
    isSuperAdmin,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(false);

  const [counts, setCounts] = useState({
    articles: 0,
    events: 0,
    announcements: 0,
    publications: 0,
    schools: 0,
    team: 0,
    schoolRequests: 0,
    registrations: 0,
    contactMessages: 0,
    users: 0,
  });

  const [articles, setArticles] = useState<Article[]>([]);
  const [events, setEvents] = useState<HavreEvent[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [publications, setPublications] = useState<Publication[]>([]);
  const [schools, setSchools] = useState<School[]>([]);
  const [requests, setRequests] = useState<SchoolRequest[]>([]);
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  // Forms
  const [artForm, setArtForm] = useState({
    title: { ...EMPTY_LOCALIZED },
    summary: { ...EMPTY_LOCALIZED },
    content: { ...EMPTY_LOCALIZED },
    categoryId: 'mental_health_awareness' as AwarenessCategoryId,
    authorName: '',
    coverImageUrl: '',
    readingTimeMinutes: 4,
    publishedDate: TODAY,
    featured: false,
    status: 'published' as 'draft' | 'published',
  });

  const [evtForm, setEvtForm] = useState({
    title: { ...EMPTY_LOCALIZED },
    description: { ...EMPTY_LOCALIZED },
    outcomeReport: { ...EMPTY_LOCALIZED },
    eventType: 'seminar' as EventType,
    timing: 'upcoming' as 'upcoming' | 'previous',
    eventDate: TODAY,
    eventTime: '',
    location: { ...EMPTY_LOCALIZED },
    coverImageUrl: '',
    capacity: 50,
    studentsReached: 0,
    registrationOpen: true,
    status: 'published' as 'draft' | 'published',
  });

  const [annForm, setAnnForm] = useState({
    title: { ...EMPTY_LOCALIZED },
    body: { ...EMPTY_LOCALIZED },
    type: 'announcement' as 'announcement' | 'campaign',
    priority: 'normal' as 'normal' | 'important',
    linkUrl: '',
    publishedDate: TODAY,
    status: 'published' as 'draft' | 'published',
  });

  const [pubForm, setPubForm] = useState({
    title: { ...EMPTY_LOCALIZED },
    description: { ...EMPTY_LOCALIZED },
    type: 'pdf_guide' as PublicationType,
    categoryId: 'general' as AwarenessCategoryId | 'general',
    documentUrl: '',
    authorName: '',
    publishedYear: String(new Date().getFullYear()),
    status: 'published' as 'draft' | 'published',
  });

  const [schForm, setSchForm] = useState({
    name: { ...EMPTY_LOCALIZED },
    district: { ...EMPTY_LOCALIZED },
    educationLevel: 'preparatory' as EducationLevel,
    description: { ...EMPTY_LOCALIZED },
    cooperationHistory: { ...EMPTY_LOCALIZED },
    status: 'active' as 'active' | 'inactive',
  });

  const [tmForm, setTmForm] = useState({
    name: { ...EMPTY_LOCALIZED },
    roleTitle: { ...EMPTY_LOCALIZED },
    bio: { ...EMPTY_LOCALIZED },
    photoUrl: '',
    order: 0,
    isVisible: true,
  });

  const [orgForm, setOrgForm] = useState<Omit<OrgSettings, 'updatedBy' | 'updatedAt'>>({
    email: '',
    phone: '',
    address: { ...EMPTY_LOCALIZED },
    workingHours: { ...EMPTY_LOCALIZED },
    facebookUrl: '',
    instagramUrl: '',
    youtubeUrl: '',
    telegramUrl: '',
    linkedinUrl: '',
    websiteUrl: '',
  });

  const loadTab = useCallback(
    async (target: AdminTab) => {
      if (!profile || !isStaff) return;
      setLoading(true);
      try {
        if (target === 'overview') {
          const c = await fetchAdminCounts(isAdminOrSuper);
          setCounts(c);
        } else if (target === 'articles') {
          setArticles(await fetchAllCollection<Article>('articles'));
        } else if (target === 'events') {
          setEvents(await fetchAllCollection<HavreEvent>('events'));
        } else if (target === 'announcements') {
          setAnnouncements(await fetchAllCollection<Announcement>('announcements'));
        } else if (target === 'publications') {
          setPublications(await fetchAllCollection<Publication>('publications'));
        } else if (target === 'schools') {
          setSchools(await fetchAllCollection<School>('schools'));
        } else if (target === 'requests' && isAdminOrSuper) {
          setRequests(await fetchAllCollection<SchoolRequest>('school_requests'));
        } else if (target === 'registrations' && isAdminOrSuper) {
          setRegistrations(await fetchAllCollection<EventRegistration>('event_registrations'));
        } else if (target === 'team') {
          setTeam(await fetchAllCollection<TeamMember>('team_members'));
        } else if (target === 'messages' && isAdminOrSuper) {
          setMessages(await fetchAllCollection<ContactMessage>('contact_messages'));
        } else if (target === 'users' && isAdminOrSuper) {
          setUsers(await fetchAllUsers(100));
        } else if (target === 'settings' && isAdminOrSuper) {
          const s = await fetchOrgSettings();
          if (s) {
            setOrgForm({
              email: s.email || '',
              phone: s.phone || '',
              address: s.address || { ...EMPTY_LOCALIZED },
              workingHours: s.workingHours || { ...EMPTY_LOCALIZED },
              facebookUrl: s.facebookUrl || '',
              instagramUrl: s.instagramUrl || '',
              youtubeUrl: s.youtubeUrl || '',
              telegramUrl: s.telegramUrl || '',
              linkedinUrl: s.linkedinUrl || '',
              websiteUrl: s.websiteUrl || '',
            });
          }
        } else if (target === 'logs' && isAdminOrSuper) {
          setLogs(await fetchActivityLogs(80));
        }
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to load data', 'error');
      } finally {
        setLoading(false);
      }
    },
    [profile, isStaff, isAdminOrSuper, showToast]
  );

  useEffect(() => {
    setShowForm(false);
    setEditingId(null);
    void loadTab(tab);
  }, [tab, loadTab]);

  if (!profile || !isStaff) {
    return (
      <div className="max-w-lg mx-auto rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-10 text-center space-y-3">
        <ShieldAlert className="w-10 h-10 mx-auto text-[#F6AA20]" />
        <h1 className="text-xl font-bold text-[#0A264C] dark:text-white">{t.admin.title}</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">{t.admin.accessDenied}</p>
      </div>
    );
  }

  const allTabs: { id: AdminTab; label: string; visible: boolean }[] = [
    { id: 'overview', label: t.admin.overview, visible: true },
    { id: 'analytics', label: t.admin.analytics, visible: isAdminOrSuper },
    { id: 'articles', label: t.admin.articles, visible: isContentManager },
    { id: 'events', label: t.admin.events, visible: isContentManager },
    { id: 'announcements', label: t.admin.announcements, visible: isContentManager },
    { id: 'publications', label: t.admin.publications, visible: isContentManager },
    { id: 'schools', label: t.admin.schools, visible: isContentManager },
    { id: 'team', label: t.admin.team, visible: isAdminOrSuper },
    { id: 'requests', label: t.admin.requests, visible: isAdminOrSuper },
    { id: 'registrations', label: t.admin.registrations, visible: isAdminOrSuper },
    { id: 'messages', label: t.admin.messages, visible: isAdminOrSuper },
    { id: 'users', label: t.admin.users, visible: isAdminOrSuper },
    { id: 'settings', label: t.admin.settings, visible: isAdminOrSuper },
    { id: 'logs', label: t.admin.logs, visible: isAdminOrSuper },
  ];
  const tabs = allTabs.filter((x) => x.visible);

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveArticle(profile, artForm, editingId || undefined);
      showToast(t.actions.save, 'success');
      setShowForm(false);
      setEditingId(null);
      await loadTab('articles');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    }
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveEvent(profile, evtForm, editingId || undefined);
      showToast(t.actions.save, 'success');
      setShowForm(false);
      setEditingId(null);
      await loadTab('events');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    }
  };

  const handleSaveAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveAnnouncement(profile, annForm, editingId || undefined);
      showToast(t.actions.save, 'success');
      setShowForm(false);
      setEditingId(null);
      await loadTab('announcements');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    }
  };

  const handleSavePublication = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await savePublication(profile, pubForm, editingId || undefined);
      showToast(t.actions.save, 'success');
      setShowForm(false);
      setEditingId(null);
      await loadTab('publications');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    }
  };

  const handleSaveSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveSchool(profile, schForm, editingId || undefined);
      showToast(t.actions.save, 'success');
      setShowForm(false);
      setEditingId(null);
      await loadTab('schools');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    }
  };

  const handleSaveTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveTeamMember(profile, tmForm, editingId || undefined);
      showToast(t.actions.save, 'success');
      setShowForm(false);
      setEditingId(null);
      await loadTab('team');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    }
  };

  const handleSaveOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveOrgSettings(profile, orgForm);
      showToast(t.actions.save, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    }
  };

  const handleDelete = async (col: string, id: string, refresh: AdminTab) => {
    try {
      await deleteEntity(profile, col, id);
      showToast(t.actions.delete, 'success');
      await loadTab(refresh);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  const inputCls = 'havre-input';

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={ROLE_LABELS[isSuperAdmin ? 'super_admin' : profile.role][lang]}
        title={t.admin.title}
        subtitle={t.admin.liveCounts}
      >
        <button
          type="button"
          onClick={() => void loadTab(tab)}
          className="havre-btn-secondary min-h-[42px] px-4 py-2 text-xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>{t.actions.retry}</span>
        </button>
      </PageHeader>

      {/* Executive Tab Navigation */}
      <div className="havre-card p-2 flex flex-wrap gap-1.5">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-3.5 py-2 min-h-[38px] rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
              tab === item.id
                ? 'bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#061325] shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-[#F5F7FA] dark:hover:bg-[#12284A]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[
            { label: t.admin.articles, val: counts.articles },
            { label: t.admin.events, val: counts.events },
            { label: t.admin.announcements, val: counts.announcements },
            { label: t.admin.publications, val: counts.publications },
            { label: t.admin.schools, val: counts.schools },
            { label: t.admin.team, val: counts.team },
            ...(isAdminOrSuper
              ? [
                  { label: t.admin.requests, val: counts.schoolRequests },
                  { label: t.admin.registrations, val: counts.registrations },
                  { label: t.admin.messages, val: counts.contactMessages },
                  { label: t.admin.users, val: counts.users },
                ]
              : []),
          ].map((stat) => (
            <div
              key={stat.label}
              className="havre-card p-5 space-y-1.5"
            >
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{stat.label}</p>
              <p className="text-3xl font-extrabold text-[#0A264C] dark:text-[#FBCA51] tabular-nums tracking-tight">
                {stat.val}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* STATISTICS & ANALYTICS (Admin Only) */}
      {tab === 'analytics' && isAdminOrSuper && <AnalyticsPanel />}

      {/* ARTICLES */}
      {tab === 'articles' && (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setArtForm({
                title: { ...EMPTY_LOCALIZED },
                summary: { ...EMPTY_LOCALIZED },
                content: { ...EMPTY_LOCALIZED },
                categoryId: 'mental_health_awareness',
                authorName: profile.displayName || '',
                coverImageUrl: '',
                readingTimeMinutes: 4,
                publishedDate: TODAY,
                featured: false,
                status: 'published',
              });
              setShowForm(!showForm);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C] text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {t.actions.create}
          </button>

          {showForm && (
            <form onSubmit={handleSaveArticle} className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-5 space-y-4">
              <LocalizedFieldInputs label="Title" required value={artForm.title} onChange={(v) => setArtForm({ ...artForm, title: v })} />
              <LocalizedFieldInputs label="Summary" multiline rows={2} value={artForm.summary} onChange={(v) => setArtForm({ ...artForm, summary: v })} />
              <LocalizedFieldInputs label="Content" multiline rows={5} value={artForm.content} onChange={(v) => setArtForm({ ...artForm, content: v })} />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select value={artForm.categoryId} onChange={(e) => setArtForm({ ...artForm, categoryId: e.target.value as AwarenessCategoryId })} className={inputCls}>
                  {OFFICIAL_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>{c.label[lang]}</option>
                  ))}
                </select>
                <input placeholder="Author Name" required value={artForm.authorName} onChange={(e) => setArtForm({ ...artForm, authorName: e.target.value })} className={inputCls} />
                <input placeholder="https:// cover image URL" dir="ltr" value={artForm.coverImageUrl} onChange={(e) => setArtForm({ ...artForm, coverImageUrl: e.target.value })} className={inputCls} />
                <input type="number" min={1} max={120} value={artForm.readingTimeMinutes} onChange={(e) => setArtForm({ ...artForm, readingTimeMinutes: Number(e.target.value) })} className={inputCls} />
                <input type="date" value={artForm.publishedDate} onChange={(e) => setArtForm({ ...artForm, publishedDate: e.target.value })} className={inputCls} />
                <select value={artForm.status} onChange={(e) => setArtForm({ ...artForm, status: e.target.value as 'draft' | 'published' })} className={inputCls}>
                  <option value="published">{t.status.published}</option>
                  <option value="draft">{t.status.draft}</option>
                </select>
              </div>
              <div className="flex gap-2">
                <button type="submit" className="px-5 py-2 rounded-lg bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C] text-xs font-bold cursor-pointer">{t.actions.save}</button>
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg text-xs text-slate-600 dark:text-slate-300 cursor-pointer">{t.actions.cancel}</button>
              </div>
            </form>
          )}

          {articles.length === 0 ? (
            <p className="text-sm text-slate-500 py-6">{t.admin.noItems}</p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-white/10 rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 px-4">
              {articles.map((art) => (
                <div key={art.id} className="py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold truncate">{pickLocalized(art.title, lang)}</p>
                    <p className="text-xs text-slate-500 tabular-nums">{art.publishedDate} · {t.status[art.status]} · {art.authorName}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(art.id);
                        setArtForm({
                          title: art.title,
                          summary: art.summary,
                          content: art.content,
                          categoryId: art.categoryId,
                          authorName: art.authorName,
                          coverImageUrl: art.coverImageUrl,
                          readingTimeMinutes: art.readingTimeMinutes,
                          publishedDate: art.publishedDate,
                          featured: art.featured,
                          status: art.status,
                        });
                        setShowForm(true);
                      }}
                      className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button type="button" onClick={() => void handleDelete('articles', art.id, 'articles')} className="p-2 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 cursor-pointer">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* EVENTS */}
      {tab === 'events' && (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setEvtForm({
                title: { ...EMPTY_LOCALIZED },
                description: { ...EMPTY_LOCALIZED },
                outcomeReport: { ...EMPTY_LOCALIZED },
                eventType: 'seminar',
                timing: 'upcoming',
                eventDate: TODAY,
                eventTime: '',
                location: { ...EMPTY_LOCALIZED },
                coverImageUrl: '',
                capacity: 50,
                studentsReached: 0,
                registrationOpen: true,
                status: 'published',
              });
              setShowForm(!showForm);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C] text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {t.actions.create}
          </button>

          {showForm && (
            <form onSubmit={handleSaveEvent} className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-5 space-y-4">
              <LocalizedFieldInputs label="Event Title" required value={evtForm.title} onChange={(v) => setEvtForm({ ...evtForm, title: v })} />
              <LocalizedFieldInputs label="Location" value={evtForm.location} onChange={(v) => setEvtForm({ ...evtForm, location: v })} />
              <LocalizedFieldInputs label="Description" multiline rows={3} value={evtForm.description} onChange={(v) => setEvtForm({ ...evtForm, description: v })} />
              <LocalizedFieldInputs label="Outcome Report (previous events)" multiline rows={3} value={evtForm.outcomeReport} onChange={(v) => setEvtForm({ ...evtForm, outcomeReport: v })} />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select value={evtForm.eventType} onChange={(e) => setEvtForm({ ...evtForm, eventType: e.target.value as EventType })} className={inputCls}>
                  <option value="seminar">{t.events.seminar}</option>
                  <option value="school_visit">{t.events.school_visit}</option>
                  <option value="campaign">{t.events.campaign}</option>
                  <option value="workshop">{t.events.workshop}</option>
                </select>
                <select value={evtForm.timing} onChange={(e) => setEvtForm({ ...evtForm, timing: e.target.value as 'upcoming' | 'previous' })} className={inputCls}>
                  <option value="upcoming">{t.events.upcoming}</option>
                  <option value="previous">{t.events.previous}</option>
                </select>
                <input type="date" value={evtForm.eventDate} onChange={(e) => setEvtForm({ ...evtForm, eventDate: e.target.value })} className={inputCls} />
                <input placeholder="Time (e.g. 10:00)" value={evtForm.eventTime} onChange={(e) => setEvtForm({ ...evtForm, eventTime: e.target.value })} className={inputCls} />
                <input type="number" min={0} max={10000} placeholder={t.events.capacity} title={t.events.capacity} value={evtForm.capacity} onChange={(e) => setEvtForm({ ...evtForm, capacity: Number(e.target.value) })} className={inputCls} />
                <input type="number" min={0} max={50000} placeholder={t.events.studentsReached} title={t.events.studentsReached} value={evtForm.studentsReached} onChange={(e) => setEvtForm({ ...evtForm, studentsReached: Number(e.target.value) })} className={inputCls} />
                <input placeholder="https:// cover image URL" dir="ltr" value={evtForm.coverImageUrl} onChange={(e) => setEvtForm({ ...evtForm, coverImageUrl: e.target.value })} className={inputCls} />
                <select value={evtForm.status} onChange={(e) => setEvtForm({ ...evtForm, status: e.target.value as 'draft' | 'published' })} className={inputCls}>
                  <option value="published">{t.status.published}</option>
                  <option value="draft">{t.status.draft}</option>
                </select>
                <label className="flex items-center gap-2 text-xs font-semibold px-2">
                  <input type="checkbox" checked={evtForm.registrationOpen} onChange={(e) => setEvtForm({ ...evtForm, registrationOpen: e.target.checked })} />
                  Registration open
                </label>
              </div>
              <div className="flex gap-2">
                <button type="submit" className="px-5 py-2 rounded-lg bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C] text-xs font-bold cursor-pointer">{t.actions.save}</button>
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg text-xs cursor-pointer">{t.actions.cancel}</button>
              </div>
            </form>
          )}

          {events.length === 0 ? (
            <p className="text-sm text-slate-500 py-6">{t.admin.noItems}</p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-white/10 rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 px-4">
              {events.map((evt) => (
                <div key={evt.id} className="py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold truncate">{pickLocalized(evt.title, lang)}</p>
                    <p className="text-xs text-slate-500 tabular-nums">{evt.eventDate} · {t.events[evt.timing]} · {t.status[evt.status]}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(evt.id);
                        setEvtForm({
                          title: evt.title,
                          description: evt.description,
                          outcomeReport: evt.outcomeReport,
                          eventType: evt.eventType,
                          timing: evt.timing,
                          eventDate: evt.eventDate,
                          eventTime: evt.eventTime,
                          location: evt.location,
                          coverImageUrl: evt.coverImageUrl,
                          capacity: evt.capacity,
                          studentsReached: evt.studentsReached ?? 0,
                          registrationOpen: evt.registrationOpen,
                          status: evt.status,
                        });
                        setShowForm(true);
                      }}
                      className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button type="button" onClick={() => void handleDelete('events', evt.id, 'events')} className="p-2 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 cursor-pointer">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ANNOUNCEMENTS */}
      {tab === 'announcements' && (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setAnnForm({ title: { ...EMPTY_LOCALIZED }, body: { ...EMPTY_LOCALIZED }, type: 'announcement', priority: 'normal', linkUrl: '', publishedDate: TODAY, status: 'published' });
              setShowForm(!showForm);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C] text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {t.actions.create}
          </button>

          {showForm && (
            <form onSubmit={handleSaveAnnouncement} className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-5 space-y-4">
              <LocalizedFieldInputs label="Title" required value={annForm.title} onChange={(v) => setAnnForm({ ...annForm, title: v })} />
              <LocalizedFieldInputs label="Body" multiline rows={3} value={annForm.body} onChange={(v) => setAnnForm({ ...annForm, body: v })} />
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <select value={annForm.type} onChange={(e) => setAnnForm({ ...annForm, type: e.target.value as 'announcement' | 'campaign' })} className={inputCls}>
                  <option value="announcement">Announcement</option>
                  <option value="campaign">Campaign</option>
                </select>
                <input type="date" value={annForm.publishedDate} onChange={(e) => setAnnForm({ ...annForm, publishedDate: e.target.value })} className={inputCls} />
                <input placeholder="https:// link URL" dir="ltr" value={annForm.linkUrl} onChange={(e) => setAnnForm({ ...annForm, linkUrl: e.target.value })} className={inputCls} />
                <select value={annForm.status} onChange={(e) => setAnnForm({ ...annForm, status: e.target.value as 'draft' | 'published' })} className={inputCls}>
                  <option value="published">{t.status.published}</option>
                  <option value="draft">{t.status.draft}</option>
                </select>
              </div>
              <div className="flex gap-2">
                <button type="submit" className="px-5 py-2 rounded-lg bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C] text-xs font-bold cursor-pointer">{t.actions.save}</button>
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg text-xs cursor-pointer">{t.actions.cancel}</button>
              </div>
            </form>
          )}

          {announcements.length === 0 ? (
            <p className="text-sm text-slate-500 py-6">{t.admin.noItems}</p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-white/10 rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 px-4">
              {announcements.map((ann) => (
                <div key={ann.id} className="py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold truncate">{pickLocalized(ann.title, lang)}</p>
                    <p className="text-xs text-slate-500 tabular-nums">{ann.type} · {ann.publishedDate} · {t.status[ann.status]}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button type="button" onClick={() => { setEditingId(ann.id); setAnnForm({ title: ann.title, body: ann.body, type: ann.type, priority: ann.priority, linkUrl: ann.linkUrl, publishedDate: ann.publishedDate, status: ann.status }); setShowForm(true); }} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"><Edit3 className="w-4 h-4" /></button>
                    <button type="button" onClick={() => void handleDelete('announcements', ann.id, 'announcements')} className="p-2 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* PUBLICATIONS */}
      {tab === 'publications' && (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setPubForm({ title: { ...EMPTY_LOCALIZED }, description: { ...EMPTY_LOCALIZED }, type: 'pdf_guide', categoryId: 'general', documentUrl: '', authorName: '', publishedYear: String(new Date().getFullYear()), status: 'published' });
              setShowForm(!showForm);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C] text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {t.actions.create}
          </button>

          {showForm && (
            <form onSubmit={handleSavePublication} className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-5 space-y-4">
              <LocalizedFieldInputs label="Title" required value={pubForm.title} onChange={(v) => setPubForm({ ...pubForm, title: v })} />
              <LocalizedFieldInputs label="Description" multiline rows={2} value={pubForm.description} onChange={(v) => setPubForm({ ...pubForm, description: v })} />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select value={pubForm.type} onChange={(e) => setPubForm({ ...pubForm, type: e.target.value as PublicationType })} className={inputCls}>
                  <option value="booklet">{t.library.booklet}</option>
                  <option value="pdf_guide">{t.library.pdf_guide}</option>
                  <option value="scientific_article">{t.library.scientific_article}</option>
                  <option value="student_resource">{t.library.student_resource}</option>
                </select>
                <select value={pubForm.categoryId} onChange={(e) => setPubForm({ ...pubForm, categoryId: e.target.value as AwarenessCategoryId | 'general' })} className={inputCls}>
                  <option value="general">{t.awareness.allCategories}</option>
                  {OFFICIAL_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label[lang]}</option>)}
                </select>
                <input placeholder="https:// PDF/Document URL" dir="ltr" value={pubForm.documentUrl} onChange={(e) => setPubForm({ ...pubForm, documentUrl: e.target.value })} className={inputCls} />
                <input placeholder="Author" value={pubForm.authorName} onChange={(e) => setPubForm({ ...pubForm, authorName: e.target.value })} className={inputCls} />
                <input placeholder="Year" value={pubForm.publishedYear} onChange={(e) => setPubForm({ ...pubForm, publishedYear: e.target.value })} className={inputCls} />
                <select value={pubForm.status} onChange={(e) => setPubForm({ ...pubForm, status: e.target.value as 'draft' | 'published' })} className={inputCls}>
                  <option value="published">{t.status.published}</option>
                  <option value="draft">{t.status.draft}</option>
                </select>
              </div>
              <div className="flex gap-2">
                <button type="submit" className="px-5 py-2 rounded-lg bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C] text-xs font-bold cursor-pointer">{t.actions.save}</button>
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg text-xs cursor-pointer">{t.actions.cancel}</button>
              </div>
            </form>
          )}

          {publications.length === 0 ? (
            <p className="text-sm text-slate-500 py-6">{t.admin.noItems}</p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-white/10 rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 px-4">
              {publications.map((pub) => (
                <div key={pub.id} className="py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold truncate">{pickLocalized(pub.title, lang)}</p>
                    <p className="text-xs text-slate-500 tabular-nums">{t.library[pub.type]} · {pub.viewCount} {t.library.views}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button type="button" onClick={() => { setEditingId(pub.id); setPubForm({ title: pub.title, description: pub.description, type: pub.type, categoryId: pub.categoryId, documentUrl: pub.documentUrl, authorName: pub.authorName, publishedYear: pub.publishedYear, status: pub.status }); setShowForm(true); }} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"><Edit3 className="w-4 h-4" /></button>
                    <button type="button" onClick={() => void handleDelete('publications', pub.id, 'publications')} className="p-2 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SCHOOLS */}
      {tab === 'schools' && (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setSchForm({ name: { ...EMPTY_LOCALIZED }, district: { ...EMPTY_LOCALIZED }, educationLevel: 'preparatory', description: { ...EMPTY_LOCALIZED }, cooperationHistory: { ...EMPTY_LOCALIZED }, status: 'active' });
              setShowForm(!showForm);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C] text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {t.actions.create}
          </button>

          {showForm && (
            <form onSubmit={handleSaveSchool} className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-5 space-y-4">
              <LocalizedFieldInputs label="School Name" required value={schForm.name} onChange={(v) => setSchForm({ ...schForm, name: v })} />
              <LocalizedFieldInputs label="District" value={schForm.district} onChange={(v) => setSchForm({ ...schForm, district: v })} />
              <LocalizedFieldInputs label="Description" multiline rows={2} value={schForm.description} onChange={(v) => setSchForm({ ...schForm, description: v })} />
              <LocalizedFieldInputs label="Cooperation History" multiline rows={2} value={schForm.cooperationHistory} onChange={(v) => setSchForm({ ...schForm, cooperationHistory: v })} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select value={schForm.educationLevel} onChange={(e) => setSchForm({ ...schForm, educationLevel: e.target.value as EducationLevel })} className={inputCls}>
                  <option value="primary">{t.schools.educationLevels.primary}</option>
                  <option value="basic">{t.schools.educationLevels.basic}</option>
                  <option value="preparatory">{t.schools.educationLevels.preparatory}</option>
                  <option value="vocational">{t.schools.educationLevels.vocational}</option>
                  <option value="mixed">{t.schools.educationLevels.mixed}</option>
                </select>
                <select value={schForm.status} onChange={(e) => setSchForm({ ...schForm, status: e.target.value as 'active' | 'inactive' })} className={inputCls}>
                  <option value="active">{t.status.active}</option>
                  <option value="inactive">{t.status.inactive}</option>
                </select>
              </div>
              <div className="flex gap-2">
                <button type="submit" className="px-5 py-2 rounded-lg bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C] text-xs font-bold cursor-pointer">{t.actions.save}</button>
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg text-xs cursor-pointer">{t.actions.cancel}</button>
              </div>
            </form>
          )}

          {schools.length === 0 ? (
            <p className="text-sm text-slate-500 py-6">{t.admin.noItems}</p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-white/10 rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 px-4">
              {schools.map((s) => (
                <div key={s.id} className="py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold truncate">{pickLocalized(s.name, lang)}</p>
                    <p className="text-xs text-slate-500">{pickLocalized(s.district, lang)} · {t.status[s.status]}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button type="button" onClick={() => { setEditingId(s.id); setSchForm({ name: s.name, district: s.district, educationLevel: s.educationLevel, description: s.description, cooperationHistory: s.cooperationHistory, status: s.status }); setShowForm(true); }} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"><Edit3 className="w-4 h-4" /></button>
                    <button type="button" onClick={() => void handleDelete('schools', s.id, 'schools')} className="p-2 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TEAM MEMBERS */}
      {tab === 'team' && isAdminOrSuper && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setTmForm({ name: { ...EMPTY_LOCALIZED }, roleTitle: { ...EMPTY_LOCALIZED }, bio: { ...EMPTY_LOCALIZED }, photoUrl: '', order: 0, isVisible: true });
                setShowForm(!showForm);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C] text-xs font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {t.actions.create}
            </button>

            {team.length === 0 && (
              <button
                type="button"
                onClick={async () => {
                  try {
                    for (const member of OFFICIAL_LEADERSHIP_TEAM) {
                      await saveTeamMember(
                        profile,
                        {
                          name: member.name,
                          roleTitle: member.roleTitle,
                          bio: member.bio,
                          photoUrl: member.photoUrl,
                          order: member.order,
                          isVisible: member.isVisible,
                        },
                        member.id
                      );
                    }
                    showToast(t.actions.save, 'success');
                    await loadTab('team');
                  } catch (err) {
                    showToast(err instanceof Error ? err.message : 'Save failed', 'error');
                  }
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl border border-[#F6AA20] text-[#0A264C] dark:text-[#FBCA51] text-xs font-bold cursor-pointer hover:bg-[#F6AA20]/10"
              >
                {lang === 'ku'
                  ? 'زێدەکرنا ئەندامێن سەرکردایەتیا فەرمی د داتابەیسی دا (3)'
                  : lang === 'ar'
                  ? 'حفظ أعضاء القيادة الرسميين في قاعدة البيانات (3)'
                  : 'Save Official Leadership to Database (3)'}
              </button>
            )}
          </div>

          {showForm && (
            <form onSubmit={handleSaveTeam} className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-5 space-y-4">
              <LocalizedFieldInputs label="Full Name" required value={tmForm.name} onChange={(v) => setTmForm({ ...tmForm, name: v })} />
              <LocalizedFieldInputs label="Role / Title" value={tmForm.roleTitle} onChange={(v) => setTmForm({ ...tmForm, roleTitle: v })} />
              <LocalizedFieldInputs label="Bio" multiline rows={2} value={tmForm.bio} onChange={(v) => setTmForm({ ...tmForm, bio: v })} />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input placeholder="https:// photo URL" dir="ltr" value={tmForm.photoUrl} onChange={(e) => setTmForm({ ...tmForm, photoUrl: e.target.value })} className={inputCls} />
                <input type="number" min={0} max={1000} value={tmForm.order} onChange={(e) => setTmForm({ ...tmForm, order: Number(e.target.value) })} className={inputCls} />
                <label className="flex items-center gap-2 text-xs font-semibold px-2">
                  <input type="checkbox" checked={tmForm.isVisible} onChange={(e) => setTmForm({ ...tmForm, isVisible: e.target.checked })} />
                  Visible publicly
                </label>
              </div>
              <div className="flex gap-2">
                <button type="submit" className="px-5 py-2 rounded-lg bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C] text-xs font-bold cursor-pointer">{t.actions.save}</button>
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg text-xs cursor-pointer">{t.actions.cancel}</button>
              </div>
            </form>
          )}

          {team.length === 0 ? (
            <p className="text-sm text-slate-500 py-6">{t.admin.noItems}</p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-white/10 rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 px-4">
              {team.map((m) => (
                <div key={m.id} className="py-3.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold">{pickLocalized(m.name, lang)}</p>
                    <p className="text-xs text-slate-500">{pickLocalized(m.roleTitle, lang)}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => { setEditingId(m.id); setTmForm({ name: m.name, roleTitle: m.roleTitle, bio: m.bio, photoUrl: m.photoUrl, order: m.order, isVisible: m.isVisible }); setShowForm(true); }} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"><Edit3 className="w-4 h-4" /></button>
                    <button type="button" onClick={() => void handleDelete('team_members', m.id, 'team')} className="p-2 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SCHOOL REQUESTS */}
      {tab === 'requests' && isAdminOrSuper && (
        <div className="space-y-3">
          {requests.length === 0 ? (
            <p className="text-sm text-slate-500 py-6">{t.admin.noItems}</p>
          ) : (
            requests.map((req) => (
              <div key={req.id} className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold">{req.schoolName} — {req.district}</h3>
                    <p className="text-xs text-slate-500">{req.requesterName} · {req.requesterEmail} · {req.preferredDate}</p>
                  </div>
                  <select
                    value={req.status}
                    onChange={(e) => {
                      const next = e.target.value as SchoolRequestStatus;
                      void updateSchoolRequestStatus(profile, req.id, next, req.adminNotes || '')
                        .then(() => {
                          setRequests((prev) => prev.map((r) => (r.id === req.id ? { ...r, status: next } : r)));
                          showToast(t.actions.save, 'success');
                        })
                        .catch((err) => {
                          showToast(err instanceof Error ? err.message : 'Update failed', 'error');
                        });
                    }}
                    className="havre-input w-auto min-h-[38px] py-1.5 text-xs font-semibold"
                  >
                    {(['pending', 'reviewing', 'approved', 'completed', 'declined'] as const).map((st) => (
                      <option key={st} value={st}>{t.status[st]}</option>
                    ))}
                  </select>
                </div>
                {req.notes && <p className="text-xs text-slate-600 dark:text-slate-300">{req.notes}</p>}
              </div>
            ))
          )}
        </div>
      )}

      {/* EVENT REGISTRATIONS */}
      {tab === 'registrations' && isAdminOrSuper && (
        <div className="space-y-3">
          {registrations.length === 0 ? (
            <p className="text-sm text-slate-500 py-6">{t.admin.noItems}</p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-white/10 rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 px-4">
              {registrations.map((reg) => (
                <div key={reg.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold">{reg.fullName} — {reg.eventTitleEn}</p>
                    <p className="text-xs text-slate-500">{reg.email} · {reg.phone || '-'} · {reg.affiliation || '-'}</p>
                  </div>
                  <select
                    value={reg.status}
                    onChange={(e) => {
                      const next = e.target.value as EventRegistrationStatus;
                      void updateRegistrationStatus(profile, reg.id, next)
                        .then(() => {
                          setRegistrations((prev) => prev.map((r) => (r.id === reg.id ? { ...r, status: next } : r)));
                          showToast(t.actions.save, 'success');
                        })
                        .catch((err) => {
                          showToast(err instanceof Error ? err.message : 'Update failed', 'error');
                        });
                    }}
                    className="havre-input w-auto min-h-[38px] py-1.5 text-xs font-semibold"
                  >
                    {(['pending', 'confirmed', 'attended', 'cancelled'] as const).map((st) => (
                      <option key={st} value={st}>{t.status[st]}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* CONTACT MESSAGES */}
      {tab === 'messages' && isAdminOrSuper && (
        <div className="space-y-3">
          {messages.length === 0 ? (
            <p className="text-sm text-slate-500 py-6">{t.admin.noItems}</p>
          ) : (
            messages.map((msg) => (
              <div key={msg.id} className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold">{msg.subject}</h3>
                    <p className="text-xs text-slate-500">{msg.senderName} · {msg.senderEmail} · {t.contact.types[msg.type]}</p>
                  </div>
                  <select
                    value={msg.status}
                    onChange={(e) => {
                      const next = e.target.value as ContactMessageStatus;
                      void updateContactMessageStatus(profile, msg.id, next, msg.adminReply || '')
                        .then(() => {
                          setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, status: next } : m)));
                          showToast(t.actions.save, 'success');
                        })
                        .catch((err) => {
                          showToast(err instanceof Error ? err.message : 'Update failed', 'error');
                        });
                    }}
                    className="havre-input w-auto min-h-[38px] py-1.5 text-xs font-semibold"
                  >
                    {(['new', 'in_progress', 'resolved'] as const).map((st) => (
                      <option key={st} value={st}>{t.status[st]}</option>
                    ))}
                  </select>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-wrap">{msg.message}</p>
              </div>
            ))
          )}
        </div>
      )}

      {/* USERS & ROLES */}
      {tab === 'users' && isAdminOrSuper && (
        <div className="space-y-4">
          <div className="havre-card p-4 text-xs text-slate-600 dark:text-slate-300 leading-relaxed flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span>
              {lang === 'ku'
                ? 'سەرپەرشتیارێ سەرەکی دکاریت ڕاستەوخۆ هەر هەژمارەکێ بلند بکەت بۆ خودانێ ڕێکخراوێ (super_admin).'
                : lang === 'ar'
                ? 'يمكن للمالك ترقية أي حساب مسجّل مباشرةً إلى دور المالك (super_admin) عبر القائمة أو الزر السريع.'
                : 'Super Admins can directly promote any registered account to Owner (super_admin) using the dropdown or quick button.'}
            </span>
          </div>

          {users.length === 0 ? (
            <div className="havre-card p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              {t.admin.noItems}
            </div>
          ) : (
            <div className="havre-card divide-y divide-slate-200/80 dark:divide-white/[0.08] px-5">
              {users.map((u) => {
                const isTargetSuper = u.role === 'super_admin';
                return (
                  <div key={u.uid} className="py-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#0A264C] dark:text-white">{u.displayName}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400" dir="ltr">{u.email}</p>
                      <p className="text-[11px] font-semibold mt-0.5 text-[#C9840A] dark:text-[#FBCA51]">
                        {ROLE_LABELS[u.role][lang]}
                      </p>
                    </div>
                    {isSuperAdmin ? (
                      <div className="flex flex-wrap items-center gap-2">
                        {!isTargetSuper && (
                          <button
                            type="button"
                            onClick={() => {
                              void updateUserRole(profile, u.uid, 'super_admin', true)
                                .then(() => {
                                  setUsers((prev) =>
                                    prev.map((x) =>
                                      x.uid === u.uid ? { ...x, role: 'super_admin', isActive: true } : x
                                    )
                                  );
                                  showToast(
                                    lang === 'ar'
                                      ? `تمت ترقية ${u.email} إلى المالك`
                                      : lang === 'ku'
                                      ? `${u.email} هاتە بلندکرن بۆ خودان`
                                      : `${u.email} promoted to Owner`,
                                    'success'
                                  );
                                })
                                .catch((err) => {
                                  showToast(err instanceof Error ? err.message : 'Update failed', 'error');
                                });
                            }}
                            className="havre-btn-primary min-h-[38px] px-3.5 py-1.5 text-xs"
                          >
                            {lang === 'ar' ? 'ترقية إلى مالك' : lang === 'ku' ? 'بلندکرن بۆ خودان' : 'Promote to Owner'}
                          </button>
                        )}
                        <select
                          value={u.role}
                          onChange={(e) => {
                            const next = e.target.value as UserRole;
                            void updateUserRole(profile, u.uid, next, u.isActive)
                              .then(() => {
                                setUsers((prev) => prev.map((x) => (x.uid === u.uid ? { ...x, role: next } : x)));
                                showToast(t.actions.save, 'success');
                              })
                              .catch((err) => {
                                showToast(err instanceof Error ? err.message : 'Update failed', 'error');
                              });
                          }}
                          className="havre-input w-auto min-h-[38px] py-1.5 text-xs font-semibold"
                        >
                          {(['super_admin', 'admin', 'editor', 'member', 'user'] as const).map((r) => (
                            <option key={r} value={r}>{ROLE_LABELS[r][lang]}</option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <span className="text-xs font-semibold text-slate-500">{ROLE_LABELS[u.role][lang]}</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ORG SETTINGS */}
      {tab === 'settings' && isAdminOrSuper && (
        <form onSubmit={handleSaveOrg} className="rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input placeholder="Official Email" dir="ltr" value={orgForm.email} onChange={(e) => setOrgForm({ ...orgForm, email: e.target.value })} className={inputCls} />
            <input placeholder="Official Phone" dir="ltr" value={orgForm.phone} onChange={(e) => setOrgForm({ ...orgForm, phone: e.target.value })} className={inputCls} />
          </div>
          <LocalizedFieldInputs label="Address" value={orgForm.address} onChange={(v) => setOrgForm({ ...orgForm, address: v })} />
          <LocalizedFieldInputs label="Working Hours" value={orgForm.workingHours} onChange={(v) => setOrgForm({ ...orgForm, workingHours: v })} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input placeholder="https:// Facebook URL" dir="ltr" value={orgForm.facebookUrl} onChange={(e) => setOrgForm({ ...orgForm, facebookUrl: e.target.value })} className={inputCls} />
            <input placeholder="https:// Instagram URL" dir="ltr" value={orgForm.instagramUrl} onChange={(e) => setOrgForm({ ...orgForm, instagramUrl: e.target.value })} className={inputCls} />
            <input placeholder="https:// YouTube URL" dir="ltr" value={orgForm.youtubeUrl} onChange={(e) => setOrgForm({ ...orgForm, youtubeUrl: e.target.value })} className={inputCls} />
            <input placeholder="https:// Telegram URL" dir="ltr" value={orgForm.telegramUrl} onChange={(e) => setOrgForm({ ...orgForm, telegramUrl: e.target.value })} className={inputCls} />
            <input placeholder="https:// LinkedIn URL" dir="ltr" value={orgForm.linkedinUrl} onChange={(e) => setOrgForm({ ...orgForm, linkedinUrl: e.target.value })} className={inputCls} />
            <input placeholder="https:// Website URL" dir="ltr" value={orgForm.websiteUrl} onChange={(e) => setOrgForm({ ...orgForm, websiteUrl: e.target.value })} className={inputCls} />
          </div>
          <button type="submit" className="px-6 py-2.5 min-h-[44px] rounded-xl bg-[#0A264C] text-white dark:bg-[#F6AA20] dark:text-[#0A264C] text-sm font-bold cursor-pointer">
            {t.actions.save}
          </button>
        </form>
      )}

      {/* ACTIVITY LOGS */}
      {tab === 'logs' && isAdminOrSuper && (
        <div className="divide-y divide-slate-200 dark:divide-white/10 rounded-2xl bg-white dark:bg-[#0D203B] border border-slate-200 dark:border-white/10 px-4">
          {logs.length === 0 ? (
            <p className="text-sm text-slate-500 py-6">{t.admin.noItems}</p>
          ) : (
            logs.map((log) => (
              <div key={log.id} className="py-3 text-xs flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-bold text-[#0A264C] dark:text-[#FBCA51]">{log.action}</span>{' '}
                  · {log.entityType} · {log.summary}
                </div>
                <span className="text-slate-500" dir="ltr">{log.actorEmail}</span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

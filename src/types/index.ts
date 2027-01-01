export type Language = 'ku' | 'ar' | 'en';

export interface LocalizedText {
  ku: string;
  ar: string;
  en: string;
}

export type UserRole = 'super_admin' | 'admin' | 'editor' | 'member' | 'user';

export type AwarenessCategoryId =
  | 'anxiety_stress'
  | 'school_bullying'
  | 'psychological_safety'
  | 'self_confidence'
  | 'emotional_intelligence'
  | 'academic_pressure'
  | 'social_relationships'
  | 'adolescent_psychology'
  | 'motivation'
  | 'mental_health_awareness';

export type RouteId =
  | 'home'
  | 'awareness'
  | 'events'
  | 'schools'
  | 'library'
  | 'about'
  | 'contact'
  | 'profile'
  | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  role: UserRole;
  preferredLanguage: Language;
  emailNotifications: boolean;
  eventAlerts: boolean;
  isActive: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Article {
  id: string;
  title: LocalizedText;
  summary: LocalizedText;
  content: LocalizedText;
  categoryId: AwarenessCategoryId;
  authorName: string;
  coverImageUrl: string;
  readingTimeMinutes: number;
  publishedDate: string;
  featured: boolean;
  status: 'draft' | 'published';
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type EventType = 'seminar' | 'school_visit' | 'campaign' | 'workshop';

export interface HavreEvent {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  outcomeReport: LocalizedText;
  eventType: EventType;
  timing: 'upcoming' | 'previous';
  eventDate: string;
  eventTime: string;
  location: LocalizedText;
  coverImageUrl: string;
  capacity: number;
  studentsReached?: number;
  registrationOpen: boolean;
  status: 'draft' | 'published';
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Announcement {
  id: string;
  title: LocalizedText;
  body: LocalizedText;
  type: 'announcement' | 'campaign';
  priority: 'normal' | 'important';
  linkUrl: string;
  publishedDate: string;
  status: 'draft' | 'published';
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type PublicationType = 'booklet' | 'pdf_guide' | 'scientific_article' | 'student_resource';

export interface Publication {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  type: PublicationType;
  categoryId: AwarenessCategoryId | 'general';
  documentUrl: string;
  authorName: string;
  publishedYear: string;
  viewCount: number;
  status: 'draft' | 'published';
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type EducationLevel = 'primary' | 'basic' | 'preparatory' | 'vocational' | 'mixed';

export interface School {
  id: string;
  name: LocalizedText;
  district: LocalizedText;
  educationLevel: EducationLevel;
  description: LocalizedText;
  cooperationHistory: LocalizedText;
  status: 'active' | 'inactive';
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type SchoolRequestType = 'cooperation' | 'seminar' | 'school_visit' | 'workshop';
export type SchoolRequestStatus = 'pending' | 'reviewing' | 'approved' | 'completed' | 'declined';

export interface SchoolRequest {
  id: string;
  ownerId: string;
  requesterName: string;
  requesterEmail: string;
  requesterPhone: string;
  schoolName: string;
  district: string;
  requestType: SchoolRequestType;
  preferredDate: string;
  studentCount: number;
  notes: string;
  status: SchoolRequestStatus;
  adminNotes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type EventRegistrationStatus = 'pending' | 'confirmed' | 'cancelled' | 'attended';

export interface EventRegistration {
  id: string;
  ownerId: string;
  eventId: string;
  eventTitleEn: string;
  fullName: string;
  email: string;
  phone: string;
  affiliation: string;
  notes: string;
  status: EventRegistrationStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TeamMember {
  id: string;
  name: LocalizedText;
  roleTitle: LocalizedText;
  bio: LocalizedText;
  photoUrl: string;
  order: number;
  isVisible: boolean;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ContactMessageType = 'general_inquiry' | 'school_collaboration' | 'suggestion';
export type ContactMessageStatus = 'new' | 'in_progress' | 'resolved';

export interface ContactMessage {
  id: string;
  ownerId: string;
  senderName: string;
  senderEmail: string;
  type: ContactMessageType;
  subject: string;
  message: string;
  status: ContactMessageStatus;
  adminReply: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrgSettings {
  email: string;
  phone: string;
  address: LocalizedText;
  workingHours: LocalizedText;
  facebookUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  telegramUrl: string;
  linkedinUrl: string;
  websiteUrl: string;
  updatedBy: string;
  updatedAt?: unknown;
}

export interface ActivityLog {
  id: string;
  actorId: string;
  actorEmail: string;
  actorRole: UserRole;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  createdAt?: unknown;
}

export interface PublicSiteStats {
  totalVisits: number;
  uniqueVisitors: number;
  pageViews: number;
  dailyDate: string;
  dailyVisits: number;
  weeklyKey: string;
  weeklyVisits: number;
  monthlyKey: string;
  monthlyVisits: number;
  updatedAt?: unknown;
}

export interface DailySiteStat {
  date: string;
  visits: number;
  uniqueVisitors: number;
  pageViews: number;
  updatedAt?: unknown;
}

export interface LiveOrgStats {
  participatingSchools: number;
  studentsReached: number;
  completedSeminars: number;
  completedWorkshops: number;
  completedCampaigns: number;
  publishedResources: number;
  activeMembers: number;
}

export function isValidSafeHttpsUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (/[\u0000-\u001F\u007F\s]/.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return false;
    if (parsed.username || parsed.password) return false;
    if (!parsed.hostname || !parsed.hostname.includes('.')) return false;
    return true;
  } catch {
    return false;
  }
}

export function sanitizeHttpsUrl(url: string): string {
  const trimmed = url.trim();
  return isValidSafeHttpsUrl(trimmed) ? trimmed : '';
}

export function pickLocalized(text: LocalizedText | undefined, lang: Language): string {
  if (!text) return '';
  return text[lang] || text.en || text.ar || text.ku || '';
}

export function makeSafeId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : Math.random().toString(36).slice(2, 14);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
}

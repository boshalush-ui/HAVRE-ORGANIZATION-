import {
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  increment,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  makeSafeId,
  sanitizeHttpsUrl,
  type ActivityLog,
  type Announcement,
  type Article,
  type ContactMessage,
  type ContactMessageStatus,
  type EventRegistration,
  type EventRegistrationStatus,
  type HavreEvent,
  type OrgSettings,
  type Publication,
  type School,
  type SchoolRequest,
  type SchoolRequestStatus,
  type TeamMember,
  type UserProfile,
  type UserRole,
} from '../types';

export async function logActivity(
  actor: UserProfile,
  action: string,
  entityType: string,
  entityId: string,
  summary: string
): Promise<void> {
  const path = 'activity_logs';
  const id = makeSafeId('log');
  try {
    await setDoc(doc(db, path, id), {
      actorId: actor.uid,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: action.slice(0, 80),
      entityType: entityType.slice(0, 60),
      entityId: entityId.slice(0, 128),
      summary: summary.slice(0, 300),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Activity log write skipped:', err);
  }
}

// ---------- Public Reads (Guest-Safe) ----------
export async function fetchPublishedArticles(maxItems = 50): Promise<Article[]> {
  const path = 'articles';
  try {
    const q = query(collection(db, path), where('status', '==', 'published'), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Article, 'id'>) }))
      .sort((a, b) => (b.publishedDate || '').localeCompare(a.publishedDate || ''));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchPublishedEvents(maxItems = 50): Promise<HavreEvent[]> {
  const path = 'events';
  try {
    const q = query(collection(db, path), where('status', '==', 'published'), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<HavreEvent, 'id'>) }))
      .sort((a, b) => (a.eventDate || '').localeCompare(b.eventDate || ''));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchPublishedAnnouncements(maxItems = 30): Promise<Announcement[]> {
  const path = 'announcements';
  try {
    const q = query(collection(db, path), where('status', '==', 'published'), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Announcement, 'id'>) }))
      .sort((a, b) => (b.publishedDate || '').localeCompare(a.publishedDate || ''));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchPublishedPublications(maxItems = 60): Promise<Publication[]> {
  const path = 'publications';
  try {
    const q = query(collection(db, path), where('status', '==', 'published'), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Publication, 'id'>) }))
      .sort((a, b) => (b.publishedYear || '').localeCompare(a.publishedYear || ''));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchActiveSchools(maxItems = 60): Promise<School[]> {
  const path = 'schools';
  try {
    const q = query(collection(db, path), where('status', '==', 'active'), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<School, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchVisibleTeamMembers(maxItems = 50): Promise<TeamMember[]> {
  const path = 'team_members';
  try {
    const q = query(collection(db, path), where('isVisible', '==', true), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<TeamMember, 'id'>) }))
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchOrgSettings(): Promise<OrgSettings | null> {
  const path = 'org_settings/public';
  try {
    const snap = await getDoc(doc(db, 'org_settings', 'public'));
    if (!snap.exists()) return null;
    return snap.data() as OrgSettings;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

// ---------- User-Scoped Reads & Writes ----------
export async function incrementPublicationView(publicationId: string): Promise<void> {
  const path = `publications/${publicationId}`;
  try {
    await updateDoc(doc(db, 'publications', publicationId), {
      viewCount: increment(1),
    });
  } catch (err) {
    console.warn('View count update skipped:', err);
  }
}

export async function fetchMySchoolRequests(uid: string): Promise<SchoolRequest[]> {
  const path = 'school_requests';
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SchoolRequest, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function submitSchoolRequest(
  uid: string,
  payload: Omit<SchoolRequest, 'id' | 'ownerId' | 'status' | 'adminNotes' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const id = makeSafeId('sreq');
  const path = `school_requests/${id}`;
  try {
    await setDoc(doc(db, 'school_requests', id), {
      ownerId: uid,
      requesterName: payload.requesterName.trim().slice(0, 120),
      requesterEmail: payload.requesterEmail.trim().slice(0, 200),
      requesterPhone: payload.requesterPhone.trim().slice(0, 40),
      schoolName: payload.schoolName.trim().slice(0, 180),
      district: payload.district.trim().slice(0, 120),
      requestType: payload.requestType,
      preferredDate: payload.preferredDate.trim().slice(0, 20),
      studentCount: Math.max(0, Math.min(10000, Number(payload.studentCount) || 0)),
      notes: payload.notes.trim().slice(0, 2000),
      status: 'pending',
      adminNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function fetchMyEventRegistrations(uid: string): Promise<EventRegistration[]> {
  const path = 'event_registrations';
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EventRegistration, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function submitEventRegistration(
  uid: string,
  payload: Omit<EventRegistration, 'id' | 'ownerId' | 'status' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const id = `${payload.eventId}_${uid}`.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  const path = `event_registrations/${id}`;
  try {
    await setDoc(doc(db, 'event_registrations', id), {
      ownerId: uid,
      eventId: payload.eventId,
      eventTitleEn: payload.eventTitleEn.trim().slice(0, 200) || 'Event',
      fullName: payload.fullName.trim().slice(0, 120),
      email: payload.email.trim().slice(0, 200),
      phone: payload.phone.trim().slice(0, 40),
      affiliation: payload.affiliation.trim().slice(0, 180),
      notes: payload.notes.trim().slice(0, 1000),
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function cancelMyEventRegistration(registrationId: string): Promise<void> {
  const path = `event_registrations/${registrationId}`;
  try {
    await updateDoc(doc(db, 'event_registrations', registrationId), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function fetchMyContactMessages(uid: string): Promise<ContactMessage[]> {
  const path = 'contact_messages';
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ContactMessage, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function submitContactMessage(
  uid: string,
  payload: Omit<ContactMessage, 'id' | 'ownerId' | 'status' | 'adminReply' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const id = makeSafeId('msg');
  const path = `contact_messages/${id}`;
  try {
    await setDoc(doc(db, 'contact_messages', id), {
      ownerId: uid,
      senderName: payload.senderName.trim().slice(0, 120),
      senderEmail: payload.senderEmail.trim().slice(0, 200),
      type: payload.type,
      subject: payload.subject.trim().slice(0, 200),
      message: payload.message.trim().slice(0, 3000),
      status: 'new',
      adminReply: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

// ---------- Admin / Editor Operations ----------
export async function fetchAdminCounts(isAdmin: boolean) {
  const countCol = async (name: string) => {
    try {
      const res = await getCountFromServer(collection(db, name));
      return res.data().count;
    } catch {
      return 0;
    }
  };

  const [articles, events, announcements, publications, schools, team] = await Promise.all([
    countCol('articles'),
    countCol('events'),
    countCol('announcements'),
    countCol('publications'),
    countCol('schools'),
    countCol('team_members'),
  ]);

  let schoolRequests = 0;
  let registrations = 0;
  let contactMessages = 0;
  let users = 0;
  if (isAdmin) {
    [schoolRequests, registrations, contactMessages, users] = await Promise.all([
      countCol('school_requests'),
      countCol('event_registrations'),
      countCol('contact_messages'),
      countCol('users'),
    ]);
  }

  return {
    articles,
    events,
    announcements,
    publications,
    schools,
    team,
    schoolRequests,
    registrations,
    contactMessages,
    users,
  };
}

export async function fetchAllCollection<T extends { id: string }>(colName: string, maxItems = 100): Promise<T[]> {
  try {
    const snap = await getDocs(query(collection(db, colName), limit(maxItems)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) })) as T[];
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, colName);
  }
}

export async function fetchAllUsers(maxItems = 100): Promise<UserProfile[]> {
  const path = 'users';
  try {
    const snap = await getDocs(query(collection(db, path), limit(maxItems)));
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveArticle(
  actor: UserProfile,
  data: Omit<Article, 'id' | 'createdBy' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId || makeSafeId('art');
  const path = `articles/${id}`;
  const cleanPayload = {
    title: {
      ku: data.title.ku.slice(0, 220),
      ar: data.title.ar.slice(0, 220),
      en: data.title.en.slice(0, 220),
    },
    summary: {
      ku: data.summary.ku.slice(0, 600),
      ar: data.summary.ar.slice(0, 600),
      en: data.summary.en.slice(0, 600),
    },
    content: {
      ku: data.content.ku.slice(0, 15000),
      ar: data.content.ar.slice(0, 15000),
      en: data.content.en.slice(0, 15000),
    },
    categoryId: data.categoryId,
    authorName: data.authorName.trim().slice(0, 120) || actor.displayName || 'HAVRE',
    coverImageUrl: sanitizeHttpsUrl(data.coverImageUrl).slice(0, 500),
    readingTimeMinutes: Math.max(1, Math.min(120, Number(data.readingTimeMinutes) || 3)),
    publishedDate: data.publishedDate.slice(0, 20),
    featured: Boolean(data.featured),
    status: data.status,
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(doc(db, 'articles', id), cleanPayload);
      await logActivity(actor, 'update', 'article', id, `Updated article: ${cleanPayload.title.en || cleanPayload.title.ku}`);
    } else {
      await setDoc(doc(db, 'articles', id), {
        ...cleanPayload,
        createdBy: actor.uid,
        createdAt: serverTimestamp(),
      });
      await logActivity(actor, 'create', 'article', id, `Created article: ${cleanPayload.title.en || cleanPayload.title.ku}`);
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function saveEvent(
  actor: UserProfile,
  data: Omit<HavreEvent, 'id' | 'createdBy' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId || makeSafeId('evt');
  const path = `events/${id}`;
  const cleanPayload = {
    title: { ku: data.title.ku.slice(0, 220), ar: data.title.ar.slice(0, 220), en: data.title.en.slice(0, 220) },
    description: {
      ku: data.description.ku.slice(0, 4000),
      ar: data.description.ar.slice(0, 4000),
      en: data.description.en.slice(0, 4000),
    },
    outcomeReport: {
      ku: data.outcomeReport.ku.slice(0, 4000),
      ar: data.outcomeReport.ar.slice(0, 4000),
      en: data.outcomeReport.en.slice(0, 4000),
    },
    eventType: data.eventType,
    timing: data.timing,
    eventDate: data.eventDate.slice(0, 20),
    eventTime: data.eventTime.slice(0, 40),
    location: {
      ku: data.location.ku.slice(0, 220),
      ar: data.location.ar.slice(0, 220),
      en: data.location.en.slice(0, 220),
    },
    coverImageUrl: sanitizeHttpsUrl(data.coverImageUrl).slice(0, 500),
    capacity: Math.max(0, Math.min(10000, Number(data.capacity) || 0)),
    studentsReached: Math.max(0, Math.min(50000, Number(data.studentsReached) || 0)),
    registrationOpen: Boolean(data.registrationOpen),
    status: data.status,
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(doc(db, 'events', id), cleanPayload);
      await logActivity(actor, 'update', 'event', id, `Updated event: ${cleanPayload.title.en || cleanPayload.title.ku}`);
    } else {
      await setDoc(doc(db, 'events', id), {
        ...cleanPayload,
        createdBy: actor.uid,
        createdAt: serverTimestamp(),
      });
      await logActivity(actor, 'create', 'event', id, `Created event: ${cleanPayload.title.en || cleanPayload.title.ku}`);
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function saveAnnouncement(
  actor: UserProfile,
  data: Omit<Announcement, 'id' | 'createdBy' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId || makeSafeId('ann');
  const path = `announcements/${id}`;
  const cleanPayload = {
    title: { ku: data.title.ku.slice(0, 220), ar: data.title.ar.slice(0, 220), en: data.title.en.slice(0, 220) },
    body: { ku: data.body.ku.slice(0, 3000), ar: data.body.ar.slice(0, 3000), en: data.body.en.slice(0, 3000) },
    type: data.type,
    priority: data.priority,
    linkUrl: sanitizeHttpsUrl(data.linkUrl).slice(0, 500),
    publishedDate: data.publishedDate.slice(0, 20),
    status: data.status,
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(doc(db, 'announcements', id), cleanPayload);
      await logActivity(actor, 'update', 'announcement', id, `Updated announcement: ${cleanPayload.title.en || cleanPayload.title.ku}`);
    } else {
      await setDoc(doc(db, 'announcements', id), {
        ...cleanPayload,
        createdBy: actor.uid,
        createdAt: serverTimestamp(),
      });
      await logActivity(actor, 'create', 'announcement', id, `Created announcement: ${cleanPayload.title.en || cleanPayload.title.ku}`);
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function savePublication(
  actor: UserProfile,
  data: Omit<Publication, 'id' | 'viewCount' | 'createdBy' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId || makeSafeId('pub');
  const path = `publications/${id}`;
  const cleanPayload = {
    title: { ku: data.title.ku.slice(0, 220), ar: data.title.ar.slice(0, 220), en: data.title.en.slice(0, 220) },
    description: {
      ku: data.description.ku.slice(0, 2000),
      ar: data.description.ar.slice(0, 2000),
      en: data.description.en.slice(0, 2000),
    },
    type: data.type,
    categoryId: data.categoryId,
    documentUrl: sanitizeHttpsUrl(data.documentUrl).slice(0, 600),
    authorName: data.authorName.trim().slice(0, 120),
    publishedYear: data.publishedYear.trim().slice(0, 10),
    status: data.status,
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(doc(db, 'publications', id), cleanPayload);
      await logActivity(actor, 'update', 'publication', id, `Updated publication: ${cleanPayload.title.en || cleanPayload.title.ku}`);
    } else {
      await setDoc(doc(db, 'publications', id), {
        ...cleanPayload,
        viewCount: 0,
        createdBy: actor.uid,
        createdAt: serverTimestamp(),
      });
      await logActivity(actor, 'create', 'publication', id, `Created publication: ${cleanPayload.title.en || cleanPayload.title.ku}`);
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function saveSchool(
  actor: UserProfile,
  data: Omit<School, 'id' | 'createdBy' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId || makeSafeId('sch');
  const path = `schools/${id}`;
  const cleanPayload = {
    name: { ku: data.name.ku.slice(0, 220), ar: data.name.ar.slice(0, 220), en: data.name.en.slice(0, 220) },
    district: {
      ku: data.district.ku.slice(0, 140),
      ar: data.district.ar.slice(0, 140),
      en: data.district.en.slice(0, 140),
    },
    educationLevel: data.educationLevel,
    description: {
      ku: data.description.ku.slice(0, 2000),
      ar: data.description.ar.slice(0, 2000),
      en: data.description.en.slice(0, 2000),
    },
    cooperationHistory: {
      ku: data.cooperationHistory.ku.slice(0, 3000),
      ar: data.cooperationHistory.ar.slice(0, 3000),
      en: data.cooperationHistory.en.slice(0, 3000),
    },
    status: data.status,
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(doc(db, 'schools', id), cleanPayload);
      await logActivity(actor, 'update', 'school', id, `Updated school: ${cleanPayload.name.en || cleanPayload.name.ku}`);
    } else {
      await setDoc(doc(db, 'schools', id), {
        ...cleanPayload,
        createdBy: actor.uid,
        createdAt: serverTimestamp(),
      });
      await logActivity(actor, 'create', 'school', id, `Created school: ${cleanPayload.name.en || cleanPayload.name.ku}`);
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function saveTeamMember(
  actor: UserProfile,
  data: Omit<TeamMember, 'id' | 'createdBy' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId || makeSafeId('tm');
  const path = `team_members/${id}`;
  const cleanPayload = {
    name: { ku: data.name.ku.slice(0, 160), ar: data.name.ar.slice(0, 160), en: data.name.en.slice(0, 160) },
    roleTitle: {
      ku: data.roleTitle.ku.slice(0, 180),
      ar: data.roleTitle.ar.slice(0, 180),
      en: data.roleTitle.en.slice(0, 180),
    },
    bio: { ku: data.bio.ku.slice(0, 1500), ar: data.bio.ar.slice(0, 1500), en: data.bio.en.slice(0, 1500) },
    photoUrl: sanitizeHttpsUrl(data.photoUrl).slice(0, 500),
    order: Math.max(0, Math.min(1000, Number(data.order) || 0)),
    isVisible: Boolean(data.isVisible),
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(doc(db, 'team_members', id), cleanPayload);
      await logActivity(actor, 'update', 'team_member', id, `Updated team member: ${cleanPayload.name.en || cleanPayload.name.ku}`);
    } else {
      await setDoc(doc(db, 'team_members', id), {
        ...cleanPayload,
        createdBy: actor.uid,
        createdAt: serverTimestamp(),
      });
      await logActivity(actor, 'create', 'team_member', id, `Added team member: ${cleanPayload.name.en || cleanPayload.name.ku}`);
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteEntity(actor: UserProfile, colName: string, id: string): Promise<void> {
  const path = `${colName}/${id}`;
  try {
    await deleteDoc(doc(db, colName, id));
    await logActivity(actor, 'delete', colName, id, `Deleted ${colName} record ${id}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function updateSchoolRequestStatus(
  actor: UserProfile,
  id: string,
  status: SchoolRequestStatus,
  adminNotes: string
): Promise<void> {
  const path = `school_requests/${id}`;
  try {
    await updateDoc(doc(db, 'school_requests', id), {
      status,
      adminNotes: adminNotes.slice(0, 1500),
      updatedAt: serverTimestamp(),
    });
    await logActivity(actor, 'update_status', 'school_request', id, `Set status to ${status}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function updateRegistrationStatus(
  actor: UserProfile,
  id: string,
  status: EventRegistrationStatus
): Promise<void> {
  const path = `event_registrations/${id}`;
  try {
    await updateDoc(doc(db, 'event_registrations', id), {
      status,
      updatedAt: serverTimestamp(),
    });
    await logActivity(actor, 'update_status', 'event_registration', id, `Set status to ${status}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function updateContactMessageStatus(
  actor: UserProfile,
  id: string,
  status: ContactMessageStatus,
  adminReply: string
): Promise<void> {
  const path = `contact_messages/${id}`;
  try {
    await updateDoc(doc(db, 'contact_messages', id), {
      status,
      adminReply: adminReply.slice(0, 2000),
      updatedAt: serverTimestamp(),
    });
    await logActivity(actor, 'update_status', 'contact_message', id, `Set status to ${status}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function updateUserRole(
  actor: UserProfile,
  targetUid: string,
  role: UserRole,
  isActive: boolean
): Promise<void> {
  const path = `users/${targetUid}`;
  try {
    await updateDoc(doc(db, 'users', targetUid), {
      role,
      isActive,
      updatedAt: serverTimestamp(),
    });
    await logActivity(actor, 'update_role', 'user', targetUid, `Set role=${role}, active=${isActive}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function saveOrgSettings(
  actor: UserProfile,
  data: Omit<OrgSettings, 'updatedBy' | 'updatedAt'>
): Promise<void> {
  const path = 'org_settings/public';
  try {
    await setDoc(doc(db, 'org_settings', 'public'), {
      email: data.email.trim().slice(0, 200),
      phone: data.phone.trim().slice(0, 60),
      address: {
        ku: data.address.ku.slice(0, 400),
        ar: data.address.ar.slice(0, 400),
        en: data.address.en.slice(0, 400),
      },
      workingHours: {
        ku: data.workingHours.ku.slice(0, 240),
        ar: data.workingHours.ar.slice(0, 240),
        en: data.workingHours.en.slice(0, 240),
      },
      facebookUrl: sanitizeHttpsUrl(data.facebookUrl).slice(0, 300),
      instagramUrl: sanitizeHttpsUrl(data.instagramUrl).slice(0, 300),
      youtubeUrl: sanitizeHttpsUrl(data.youtubeUrl).slice(0, 300),
      telegramUrl: sanitizeHttpsUrl(data.telegramUrl).slice(0, 300),
      linkedinUrl: sanitizeHttpsUrl(data.linkedinUrl).slice(0, 300),
      websiteUrl: sanitizeHttpsUrl(data.websiteUrl).slice(0, 300),
      updatedBy: actor.uid,
      updatedAt: serverTimestamp(),
    });
    await logActivity(actor, 'update', 'org_settings', 'public', 'Updated organization settings');
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function fetchActivityLogs(maxItems = 80): Promise<ActivityLog[]> {
  const path = 'activity_logs';
  try {
    const snap = await getDocs(query(collection(db, path), limit(maxItems)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ActivityLog, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export function normalizeClaimCode(raw: string): string {
  const ascii = raw
    .replace(/[\u2010-\u2015\u2212]/g, '-')
    .replace(/[^A-Za-z0-9-]/g, '')
    .toUpperCase();
  const compact = ascii.replace(/-/g, '');
  if (/^HVR[0-9A-F]{16}$/.test(compact)) {
    return `${compact.slice(0, 3)}-${compact.slice(3, 7)}-${compact.slice(7, 11)}-${compact.slice(11, 15)}-${compact.slice(15, 19)}`;
  }
  return ascii;
}

export interface OwnerClaimUserMeta {
  uid: string;
  email: string;
  emailVerified: boolean;
  displayName: string;
  photoURL: string;
  preferredLanguage: 'ku' | 'ar' | 'en';
}

export async function claimOwnerWithOneTimeCode(
  userMeta: OwnerClaimUserMeta,
  rawCode: string
): Promise<void> {
  if (!userMeta.emailVerified) {
    throw new Error('EMAIL_NOT_VERIFIED');
  }
  const normalized = normalizeClaimCode(rawCode);
  if (!/^HVR-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/.test(normalized)) {
    throw new Error('BAD_FORMAT');
  }

  const userRef = doc(db, 'users', userMeta.uid);
  let userDocExists = false;
  try {
    const snap = await getDoc(userRef);
    userDocExists = snap.exists();
  } catch (err) {
    const code = (err as { code?: string })?.code || 'precheck-failed';
    console.error('Owner claim pre-check failed:', err);
    throw new Error(`CLAIM_FAILED:read-${code}`);
  }

  const batch = writeBatch(db);
  batch.set(doc(db, 'owner_claims', 'bootstrap_v1'), {
    claimedBy: userMeta.uid,
    claimCode: normalized,
    claimedAt: serverTimestamp(),
  });

  if (userDocExists) {
    batch.update(userRef, {
      role: 'super_admin',
      isActive: true,
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.set(userRef, {
      uid: userMeta.uid,
      email: userMeta.email,
      displayName: (userMeta.displayName || userMeta.email.split('@')[0] || 'Owner').slice(0, 120),
      photoURL: sanitizeHttpsUrl(userMeta.photoURL || '').slice(0, 500),
      role: 'super_admin',
      preferredLanguage: userMeta.preferredLanguage,
      emailNotifications: true,
      eventAlerts: true,
      isActive: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (err) {
    const code = (err as { code?: string })?.code || 'unknown';
    const message = err instanceof Error ? err.message : String(err);
    console.error('Owner claim failed:', { code, message, userDocExists, emailVerified: userMeta.emailVerified });
    throw new Error(`CLAIM_FAILED:${userDocExists ? 'upd' : 'new'}-${code}`);
  }
}

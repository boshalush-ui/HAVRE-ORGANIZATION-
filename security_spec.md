# HAVRE – هەڤرێ Firestore Security Specification

## 1. Data Invariants & Master Source of Truth
- **RBAC Source of Truth**: `/users/{uid}.role` (`super_admin | admin | editor | member | user`). Bootstrapped super admin: `pubgpubggoat@gmail.com` ONLY when `request.auth.token.email_verified == true`.
- **Guest / Preview Mode**: Unauthenticated users may ONLY read published/active/visible public records (`articles`, `events`, `announcements`, `publications`, `schools`, `team_members`, `org_settings/public`). Zero unauthenticated writes are allowed anywhere.
- **PII Isolation**: `users`, `school_requests`, `event_registrations`, and `contact_messages` restrict `get`/`list` strictly to the record owner (`request.auth.uid == ownerId`) or `admin` / `super_admin`.
- **Content Editor Scope**: `editor` (alongside `admin` / `super_admin`) can create, update, and delete `articles`, `events`, `announcements`, `publications`, `schools`, and `team_members`, and append immutable `activity_logs`. Editors cannot change user roles, read private contact messages/school requests, or modify `org_settings`.
- **Temporal Integrity**: All `createdAt` and `updatedAt` fields must equal `request.time` on creation/full update. `createdAt` and `createdBy`/`ownerId` are immutable.
- **Safe URLs**: Any external `documentUrl`, `coverImageUrl`, `photoUrl`, or social URL must be either empty `""` or start with `https://`.
- **Deterministic Registration IDs**: Event registrations require that the referenced `/events/{eventId}` document exists and is `published`.

## 2. The "Dirty Dozen" Attack Payloads (Must Return PERMISSION_DENIED)
1. **Self-Assigned Super Admin on Signup**: Regular user creates `/users/{uid}` with `{"role": "super_admin"}`.
2. **Role Escalation Update**: Regular user updates `/users/{uid}` changing `{"role": "admin"}`.
3. **Unverified Admin Email Spoof**: Caller with `email: "pubgpubggoat@gmail.com"` and `email_verified: false` reads `/users` or writes `/articles`.
4. **Shadow Field Injection**: Editor creates `/articles/{id}` with extra field `{"isOfficialVerified": true}`.
5. **Unauthenticated Write**: Anonymous client writes to `/contact_messages/{id}`.
6. **Cross-User PII Read**: User A reads `/school_requests/{requestOfUserB}` or lists `/school_requests` without scoping `ownerId == uid`.
7. **Orphaned Event Registration**: User creates `/event_registrations/{id}` referencing nonexistent `eventId: "missing-event"`.
8. **Status Shortcutting on Request**: User creates `/school_requests/{id}` with `{"status": "approved"}`.
9. **View Count Poisoning**: User updates `/publications/{id}` setting `{"viewCount": 99999}` instead of `existing + 1`.
10. **Javascript URI Injection**: Editor creates `/publications/{id}` with `{"documentUrl": "javascript:alert(1)"}`.
11. **Path ID Poisoning**: User writes `/school_requests/` with a 200-char ID or invalid characters (`foo$bar`).
12. **Activity Log Tampering**: Admin attempts to `update` or `delete` an existing `/activity_logs/{id}` record.

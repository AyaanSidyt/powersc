# POS™ Quality Assurance & Acceptance Checklist

This checklist documents the end-to-end acceptance criteria required to verify the POS™ Marketplace MVP before production release.

---

## 1. Authentication & Session Security

- [ ] **Creator Registration**: Create a new creator account via mobile. Verify account status is `active`, role is `creator`, and `CreatorProfile` is automatically created.
- [ ] **Publisher Registration**: Create a new publisher account. Verify account status is `active`, role is `publisher`, and `PublisherProfile` has `verificationStatus: 'not_submitted'`.
- [ ] **Role Escalation Protection**: Attempt to supply `role: "admin"` during public registration. Verify backend ignores or rejects client-supplied role and enforces registered selection.
- [ ] **Token Rotation**: Inspect access token and refresh token responses. When the access token expires or is refreshed, verify the old refresh token is invalidated.
- [ ] **Token Reuse Detection**: Replay an already-rotated refresh token. Verify the backend detects reuse and revokes the entire compromised session chain immediately.
- [ ] **Admin MFA**: Log in with an admin account. Verify TOTP code is required. Test with correct 6-digit authenticator code and verify login succeeds.

---

## 2. Publisher Verification Workflow

- [ ] **Unverified Publisher Barrier**: As an unverified publisher, attempt to publish a live opportunity. Verify the backend rejects with HTTP 403 (`"Official publisher verification required"`).
- [ ] **Verification Submission**: As a publisher, navigate to `/publisher-verification` on mobile or the Web Dashboard. Upload corporate credentials (e.g. Certificate of Incorporation).
- [ ] **Admin Verification Queue**: Log into the Web Dashboard as Admin (`/admin/verifications`). Verify the new request appears in the queue with private evidence links.
- [ ] **Request Changes**: Select "Request Changes" with feedback. Verify the publisher's status changes to `changes_requested` and feedback is visible.
- [ ] **Admin Approval**: As Admin, approve the publisher. Verify the publisher's profile updates to `verificationStatus: 'approved'`.
- [ ] **Evidence Privacy**: Make a GET request to `/publishers/profile/:id` as an unauthenticated or creator user. Verify raw verification document URLs are **never** returned.

---

## 3. Opportunities & Deterministic Matching

- [ ] **Create Opportunity**: As an approved publisher, create an opportunity with title, category, compensation, skills, deadline, and screening questions. Set to `open`.
- [ ] **Marketplace Discovery**: Log in as a creator on mobile. Pull down to refresh the search/explore tab. Verify the opportunity appears.
- [ ] **Deterministic Match Explanation**: Inspect the "For You" / recommended tab. Verify the UI displays matching reasons (e.g., *"Matches your Music category and Remote preference"*). Verify no misleading "AI" claims are made.
- [ ] **Search & Filtering**: Search by category (e.g., "Music") and keywords. Verify instant filtering.

---

## 4. Application Pitch & Private Evaluation

- [ ] **Submit Application**: As a creator, tap on an open opportunity. Fill in pitch text, select portfolio assets, and answer screening questions. Submit.
- [ ] **Duplicate Application Prevention**: Attempt to submit a second application to the same opportunity. Verify backend rejects with HTTP 409 (compound unique index `creatorId + opportunityId`).
- [ ] **Application Snapshot Freezing**: Verify the submitted application preserves a frozen snapshot of the creator's portfolio and pitch at submission time.
- [ ] **Closed Opportunity Rejection**: As publisher, close an opportunity. Have another creator attempt to apply. Verify submission is rejected.
- [ ] **Publisher Review Pipeline**: As publisher in the Dashboard or Mobile app:
  - Move application to `under_review`
  - Move to `shortlisted`
  - Move to `selected`
  - Verify creator sees updated status in their Activity feed.
- [ ] **Private Notes Isolation**: As publisher, add an internal evaluation note (e.g., *"Great voice, offer $8,500"*). As creator, fetch the application via `/applications/mine`. Verify the private note field is completely omitted.

---

## 5. Realtime 1-on-1 Messaging

- [ ] **Conversation Authorization**: Verify creators cannot initiate unsolicited messages to publishers. Conversations must be started by the publisher from an active application.
- [ ] **Publisher Initiates**: From the shortlisted application, publisher clicks "Start Conversation".
- [ ] **Socket.IO Room Authorization**: Creator and publisher join the conversation room. Verify Socket.IO validates JWT tokens and ensures third-party users cannot join room.
- [ ] **Realtime Delivery**: Send a message from publisher. Verify instant receipt on creator's device without manual page refresh.
- [ ] **Idempotency**: Verify messages sent with duplicate idempotency keys are not duplicated in the database.
- [ ] **User Blocking**: As creator or publisher, block the other party. Verify further message sends are blocked.

---

## 6. Pilot Entitlements & Subscription Grants

- [ ] **Audited Admin Grant**: As Admin in Dashboard (`/admin/subscriptions`), issue a 30-day "Creator Gold" entitlement to a test user.
- [ ] **Entitlement Verification**: Log in as that creator. Verify increased portfolio limits and entitlement status reflect the grant.
- [ ] **Audit Trail Record**: In `/admin/audit-logs`, verify an immutable audit log entry exists documenting who issued the grant, target ID, reason, and duration.

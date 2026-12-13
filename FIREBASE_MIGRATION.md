# PowerSeen Firebase migration — partial implementation
This is not a completed MVP or a production build. The supplied ZIP lacks the API routes, middleware/config modules, and dashboard pages/context/styles referenced by its entry points. Existing API and dashboard folders are retained for reference; they cannot build as supplied. The new Firebase callable backend replaces the mobile REST transport for the implemented endpoints.

## Setup
1. In Firebase console project powerscreen-d7bde enable Email/Password Authentication, create Firestore, and enable billing for Cloud Functions and scheduled jobs. Do not deploy over existing rules without reviewing: supplied rules deny direct client access and Storage is intentionally disabled.
2. Run `npm install` in root (lockfile needs regeneration), then `npm install --prefix functions`. Install Firebase CLI and sign in with your own account. `firebase deploy --only functions,firestore:rules` after review. Run `npx expo start`.
3. Register an account, verify email, sign in again. To grant admin, set the Firebase Auth custom claim `admin: true` using Admin SDK from a trusted administrator environment, then sign in again. Never grant admin through client registration. Mobile admin route `/admin` is a minimal queue, not the full desktop dashboard.
4. Android and iOS identifiers now match supplied Firebase registrations: com.powerscreen.app. If preserving an existing Play Store listing, restore original package and register that package in Firebase instead. Native config files are included. JS Firebase SDK is used; native messaging is not implemented.

## Implemented in source, not runtime verified
Firebase email/password registration/login, email verification, callable authorization, verification metadata and admin decisions, opportunity creation/list/detail/save, application submission with deterministic receipt, publisher status updates, receipt confirmation endpoint, scheduled basic overdue escalation, private conversation records and polling chat, notifications. Existing UI remains largely intact.

## Remaining before MVP acceptance
Actual private media/document uploads, ownership declarations, malware scanning, review and appeal, verified evidence access, profile editing, email resend/reset UI and native persistent auth, complete response guarantee (day 14 reminders, qualifying event window, immutable history and review dates), creator receipt confirmation UI, deal room/agreements/milestones/payment evidence, feed/likes/report/block, distribution intake, notification delivery, complete admin desktop dashboard, draft preview/publish lifecycle, accurate home metrics and removal of all sample data, settings/deletion, accessibility and offline/error states. Existing screens may still show sample content. No payment, distribution or calling provider configured. No production migration or deployment performed.

## Validation
`node --check functions/index.js` passes syntax only. Dependencies not installed, no emulator, native build or end-to-end acceptance test run. Do not treat this archive as release-ready. Review callable validation and authorization, add rate limits/App Check, indexes, pagination and transaction coverage before launch.

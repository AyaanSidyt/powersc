# POS™ Remaining Production Dependencies

This document provides a realistic, transparent inventory of external third-party provider accounts, credentials, and legal filings required prior to launching POS™ publicly in production.

---

## 1. Apple Developer Program & In-App Purchases (iOS)

- **Apple Developer Enterprise / Organization Account**: Required to publish the POS™ iOS mobile app to the Apple App Store.
- **In-App Purchase (IAP) Products**:
  - Apple App Store Review Guideline 3.1.1 mandates that digital subscriptions and content unlocked inside mobile apps must use Apple In-App Purchase. External card processing checkout flows (e.g. bare Stripe webviews) inside the iOS app for digital subscriptions will cause App Store rejection.
  - Setup: Create StoreKit subscription products in App Store Connect corresponding to Creator Silver ($39.99/mo), Gold ($64.99/mo), and Platinum ($99/mo).
  - Webhook: Configure App Store Server Notifications V2 to deliver signed subscription renewal and cancellation events to `/api/v1/billing/webhook/apple`.

---

## 2. Google Play Developer Console & Play Billing (Android)

- **Google Play Console Organization Account**: Required to publish the Android APK/AAB bundle.
- **Google Play Billing Library**: Digital subscriptions on Android must integrate Google Play Billing.
- **Real-time Developer Notifications (RTDN)**: Configure Google Cloud Pub/Sub topic to deliver purchase tokens to `/api/v1/billing/webhook/google`.

---

## 3. Object Storage (S3 / Cloudflare R2)

In local development, POS™ automatically falls back to local disk storage (`uploads_local/`). In production, configure an S3-compatible bucket:
- **Cloudflare R2** (Zero egress fees, high performance) or **AWS S3**
- Required configuration:
  - Private bucket policy (no public reads)
  - CORS policy allowing `PUT` from mobile and web origins
  - IAM user or API token with `PutObject`, `GetObject`, `DeleteObject` permissions on `pos-production-media/*`
  - Set `STORAGE_ENDPOINT`, `STORAGE_REGION`, `STORAGE_BUCKET`, `STORAGE_ACCESS_KEY_ID`, `STORAGE_SECRET_ACCESS_KEY`.

---

## 4. Transactional Email Provider

In development, emails are logged to the console / simulated. In production, configure:
- **Resend**, **SendGrid**, or **Amazon SES**
- Required configuration:
  - Verified sending domain (e.g., `notifications.posmarketplace.com`)
  - SPF, DKIM, and DMARC DNS records configured on your domain registrar
  - Set `EMAIL_PROVIDER=resend`, `EMAIL_API_KEY`, `EMAIL_FROM=POS Notifications <no-reply@posmarketplace.com>`.

---

## 5. Expo Push Notifications

- **Expo Application Services (EAS)** Project ID
- Generate an **Expo Push Access Token** from [expo.dev/settings/access-tokens](https://expo.dev/settings/access-tokens).
- For iOS: Upload Apple Push Notification Service (APNs) Key (`.p8`) to EAS Credentials.
- For Android: Upload Firebase Cloud Messaging (FCM) V1 service account JSON key to EAS Credentials.
- Set `EXPO_ACCESS_TOKEN` in `services/api/.env`.

---

## 6. Publisher Enterprise Billing & Invoicing (Web)

- For high-tier enterprise publisher subscriptions (e.g., Diamond $250,000+/year, Platinum $120,000/year), publishers typically pay via ACH wire or automated corporate invoicing rather than mobile in-app purchase.
- Configure a verified **Stripe Billing** account for web invoice generation, or use the built-in audited administrator entitlement grant workflow.

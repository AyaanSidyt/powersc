# POS™ Production Deployment Guide

This document outlines the deployment process for the POS™ Marketplace services, web dashboard, and mobile applications.

---

## 1. Architecture Overview

```
                      ┌──────────────────────┐
                      │  POS Mobile (Expo)   │
                      └──────────┬───────────┘
                                 │ HTTPS / WSS
                      ┌──────────▼───────────┐
                      │ POS Admin/Publisher  │
                      │ Dashboard (Vite SPA) │
                      └──────────┬───────────┘
                                 │
     ┌───────────────────────────┴───────────────────────────┐
     │                                                       │
┌────▼─────────────────────────┐                ┌────────────▼──────────────┐
│  API Service (Node/Express)  │                │ Worker Service (Node.js)  │
│  - REST Endpoints (/api/v1)  │                │ - MongoDB Job Queue       │
│  - Socket.IO Realtime Server │                │ - Async Video Processing  │
│  - Signed URL Generator      │                │ - Push & Email Deliveries │
└──────────────┬───────────────┘                └─────────────┬─────────────┘
               │                                              │
               ├──────────────────────┬───────────────────────┤
               │                      │                       │
      ┌────────▼────────┐    ┌────────▼────────┐    ┌─────────▼────────┐
      │  MongoDB Atlas  │    │  S3 / R2 Bucket │    │  Expo Push /     │
      │  Replica Set    │    │  (Private ACL)  │    │  Email Provider  │
      └─────────────────┘    └─────────────────┘    └──────────────────┘
```

---

## 2. Backend API & Worker Deployment

### Target Environments:
- **Render / Railway / Fly.io / AWS ECS / DigitalOcean App Platform**

### Dockerfile (Services/API)
Create a standard multi-stage build:
```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --only=production
COPY --from=builder /app/dist ./dist
EXPOSE 4000
CMD ["node", "dist/server.js"]
```

### Production Environment Variables:
```env
NODE_ENV=production
PORT=4000
API_PUBLIC_URL=https://api.posmarketplace.com
DASHBOARD_ORIGIN=https://workspace.posmarketplace.com
MONGODB_URI=mongodb+srv://<USER>:<PASS>@production.mongodb.net/pos_production?retryWrites=true&w=majority
JWT_ACCESS_SECRET=<64-char-random-hex>
JWT_REFRESH_SECRET=<64-char-random-hex>
TOKEN_HASH_SECRET=<64-char-random-hex>
MFA_ENCRYPTION_KEY=<32-char-random-hex>
STORAGE_ENDPOINT=https://<account-id>.r2.cloudflarestorage.com # or s3.us-east-1.amazonaws.com
STORAGE_REGION=auto # or us-east-1
STORAGE_BUCKET=pos-production-media
STORAGE_ACCESS_KEY_ID=<IAM_ACCESS_KEY>
STORAGE_SECRET_ACCESS_KEY=<IAM_SECRET_KEY>
EMAIL_PROVIDER=resend # or ses
EMAIL_API_KEY=<KEY>
EMAIL_FROM=no-reply@posmarketplace.com
BILLING_PROVIDER=development # or stripe once merchant account approved
EXPO_ACCESS_TOKEN=<EXPO_PUSH_ACCESS_TOKEN>
```

### Worker Process:
The background queue runner is embedded directly in `server.ts` or can run as an isolated worker container via:
```bash
node dist/services/worker.service.js
```

---

## 3. Web Dashboard Deployment (Vite SPA)

Deploy to **Vercel**, **Cloudflare Pages**, or **AWS S3 + CloudFront**:

1. Build command:
   ```bash
   cd apps/dashboard
   npm ci
   npm run build
   ```
2. Output directory: `apps/dashboard/dist`
3. Environment variables:
   ```env
   VITE_API_URL=https://api.posmarketplace.com/api/v1
   VITE_SOCKET_URL=https://api.posmarketplace.com
   ```
4. Configure SPA fallback: redirect all 404 routes to `/index.html`.

---

## 4. MongoDB Atlas Production Configuration

1. **Cluster Tier**: Deploy an **M10** or higher cluster with dedicated RAM and automated scaling.
2. **Backups**: Enable **Continuous Cloud Backups** with 35-day Point-In-Time Restore (PITR).
3. **Network Access**: Add the static IP addresses of your API and Worker containers. Avoid `0.0.0.0/0` in production.
4. **TLS**: Enforce TLS 1.3 encryption in transit.
5. **Database User Privileges**:
   - `readWrite` on `pos_production` only. No cluster-admin rights for application users.

---

## 5. S3-Compatible Storage Configuration

Whether using AWS S3, Cloudflare R2, or MinIO:
1. **Private Buckets**: Block all public read/write access. All file access must require presigned URLs generated server-side.
2. **CORS Configuration**:
   ```json
   [
     {
       "AllowedHeaders": ["*"],
       "AllowedMethods": ["GET", "PUT", "POST", "HEAD"],
       "AllowedOrigins": ["https://workspace.posmarketplace.com", "https://api.posmarketplace.com"],
       "ExposeHeaders": ["ETag"]
     }
   ]
   ```
3. **Lifecycle Rule**: Configure automatic expiration for items in `temp/` or `abandoned/` uploads after 48 hours.

---

## 6. Mobile Application EAS Build

Use EAS (Expo Application Services) to generate release artifacts without local Xcode or Android Studio.

1. Install EAS CLI:
   ```bash
   npx eas-cli@latest login
   ```
2. Build Android App Bundle (`.aab` for Google Play):
   ```bash
   npx eas-cli@latest build --platform android --profile production
   ```
3. Build iOS Archive (`.ipa` for App Store Connect):
   ```bash
   npx eas-cli@latest build --platform ios --profile production
   ```
4. Submit automatically:
   ```bash
   npx eas-cli@latest submit --platform all
   ```

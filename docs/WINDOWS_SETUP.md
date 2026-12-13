# POS™ Windows Setup & Local Execution Guide

This guide walks you through setting up and running the entire POS™ Marketplace stack (Backend API + Worker, Web Dashboard, and Mobile App) on Windows.

---

## 1. Prerequisites

- **Node.js**: v20+ LTS installed ([nodejs.org](https://nodejs.org/)).
- **MongoDB Atlas** account (or local MongoDB Community Server on Windows).
- **Git** for Windows.
- **Expo Go** app installed on your physical mobile device (available on App Store / Google Play).

---

## 2. MongoDB Atlas Configuration (Private & Secure)

1. Log in to [MongoDB Atlas](https://cloud.mongodb.com/).
2. Create or select a project and deploy a free **M0 Sandbox** cluster (or M10+ for production).
3. **Database Access**:
   - Go to **Security → Database Access → Add New Database User**.
   - Authentication Method: **Password**.
   - Username: e.g., `pos_api_dev`.
   - Set a strong password (e.g., alphanumeric with no reserved URL characters, or URL-encoded).
   - User Privileges: `Read and write to any database`.
4. **Network Access**:
   - Go to **Security → Network Access → Add IP Address**.
   - For local development, click **Add Current IP Address** (or `0.0.0.0/0` if your ISP IP changes dynamically).
5. **Connection String**:
   - Go to **Database → Connect → Drivers (Node.js)**.
   - Copy your connection string:
     ```
     mongodb+srv://pos_api_dev:<PASSWORD>@<CLUSTER>.mongodb.net/pos_marketplace?retryWrites=true&w=majority
     ```

---

## 3. Backend API Setup (`services/api`)

1. Open PowerShell and navigate to the backend directory:
   ```powershell
   cd A:\powerscreen\services\api
   ```
2. Install dependencies:
   ```powershell
   npm install
   ```
3. Create your `.env` file from `.env.example`:
   ```powershell
   Copy-Item .env.example .env
   ```
4. Open `.env` and fill in your MongoDB Atlas connection string and generated secrets:
   ```env
   NODE_ENV=development
   PORT=4000
   API_PUBLIC_URL=http://localhost:4000
   DASHBOARD_ORIGIN=http://localhost:5173
   MONGODB_URI=mongodb+srv://pos_api_dev:YOUR_PASSWORD@cluster.mongodb.net/pos_marketplace?retryWrites=true&w=majority
   JWT_ACCESS_SECRET=e798fbc1859c0494cf3f3d790e668bba3a647d6d782168f1f516a56763a453ef
   JWT_REFRESH_SECRET=7f58924b17b6dc196929ae186e8cbef2c73229b4698547211bf5a3f2d2ba1331
   TOKEN_HASH_SECRET=0e7fcae8c2ecab76ea0a0058b88d3d924dfd23635790a614d95ea7fc714aa032
   MFA_ENCRYPTION_KEY=6440263f69b1836109968412e848fa58ee95a3baad63c18b763ec403eef591be
   BILLING_PROVIDER=development
   ```
   *(Generate 32-byte hex secrets in PowerShell via: `[BitConverter]::ToString((1..32|%{Get-Random -Max 256})) -replace '-'`)*

5. **Seed Demo Data** (12 creators, 5 publishers, 20 opportunities, pitches, chats):
   ```powershell
   npm run seed
   ```

6. **Create an Admin Account (Interactive CLI with MFA)**:
   ```powershell
   npm run admin:create
   ```
   Follow the prompts to configure an admin email, password, and generate a TOTP QR code/recovery codes.

7. **Start Backend Server**:
   ```powershell
   npm run dev
   ```
   The API will listen on `http://0.0.0.0:4000`. Test via browser: `http://localhost:4000/api/v1/health`.
   OpenAPI documentation is available at `http://localhost:4000/api-docs`.

---

## 4. Web Dashboard Setup (`apps/dashboard`)

1. Open a new PowerShell terminal:
   ```powershell
   cd A:\powerscreen\apps\dashboard
   npm install
   npm run dev
   ```
2. The dashboard runs on `http://localhost:5173`.
3. Open `http://localhost:5173` in Chrome/Edge.
4. Click **"Super Admin"** or **"Publisher (A24)"** on the login screen for 1-click test credentials, or log in with your credentials.

---

## 5. Mobile App Setup (Expo & Physical Phone Connection)

### Important Windows Networking Rule:
A physical phone **cannot reach `localhost` or `127.0.0.1`** on your PC. It must connect to your computer's Local Area Network (LAN) IP.

1. Find your Windows LAN IP:
   ```powershell
   ipconfig
   ```
   Look for `IPv4 Address` under your active Wi-Fi or Ethernet adapter (e.g., `192.168.1.150`).

2. Update your mobile `.env` or set `EXPO_PUBLIC_API_URL`:
   In `A:\powerscreen\.env`:
   ```env
   EXPO_PUBLIC_API_URL=http://192.168.1.150:4000/api/v1
   EXPO_PUBLIC_SOCKET_URL=http://192.168.1.150:4000
   ```

3. **Windows Firewall Rule**:
   Ensure inbound connections to port 4000 are allowed:
   ```powershell
   # Run in PowerShell as Administrator if needed:
   New-NetFirewallRule -DisplayName "POS API Dev Port 4000" -Direction Inbound -LocalPort 4000 -Protocol TCP -Action Allow
   ```

4. Make sure your phone and Windows PC are on the **same Wi-Fi network**.

5. Start Expo:
   ```powershell
   cd A:\powerscreen
   npx expo start -c
   ```
6. Scan the QR code using the **Expo Go** app (Android) or the **Camera app** (iOS).

---

## 6. One-Command Full Stack Development

From the project root `A:\powerscreen`, you can run any part of the stack directly:
- `npm run dev:api` - Start the Node.js API server & worker
- `npm run dev:dashboard` - Start the Vite React publisher/admin dashboard
- `npm run dev:mobile` - Start Expo development server
- `npm run seed` - Re-seed mock data idempotently
- `npm run admin:create` - Create new admin with MFA
- `npm run test:api` - Run automated test suite

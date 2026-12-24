# CareFlow — Health Care Client (Next.js 16 Frontend)

A production-ready Next.js 16 App Router healthcare platform with email/password + Google OAuth 2.0 authentication, `httpOnly` JWT cookie session management, server-side Proxy & BFF role-based access control (RBAC), SSLCommerz sandbox checkout, Redux Toolkit + RTK Query data layer, and dedicated dashboards for **Patient**, **Doctor**, and **Admin** users.

---

## Live Links & Repositories

| Resource | URL |
| --- | --- |
| **Frontend App (Local / Live)** | `http://localhost:3000` *(update with deployed Vercel URL)* |
| **Backend API (Local / Live)** | `http://localhost:5000` *(update with deployed Render/Railway URL)* |
| **Frontend Repository** | https://github.com/Sizzad-Hosen/health-care-client |
| **Backend Repository** | https://github.com/Sizzad-Hosen/Health_Care_Server |

---

## The Problem

Patients often struggle to discover verified specialists, see real-time slot availability, pay consultation fees securely online, and keep track of prescriptions and receipts in one place—while doctors and admins lack unified tools to manage schedules, appointment states, payments, and user access.

**CareFlow** provides a fast, role-aware web application backed by a strict server-verified API so patients can book and pay in minutes, doctors can manage consultations and prescriptions, and admins can oversee users, roles, and revenue from a single dashboard.

---

## User Roles

| Role | Dashboard | Capabilities |
| --- | --- | --- |
| **Patient (`PATIENT`)** | `/dashboard/patient` | Search/filter doctors by specialty, book slots, complete SSLCommerz online payment, track payment history & payment methods (`/dashboard/patient/payments`), view prescriptions, submit reviews, and manage profile/password. |
| **Doctor (`DOCTOR`)** | `/dashboard/doctor` | Manage assigned schedule slots, advance paid appointments (`INPROGRESS` / `COMPLETED`), write digital prescriptions, and view earnings. |
| **Admin (`ADMIN`)** | `/dashboard/admin` | View analytics & total revenue, view all users, **change user roles** (`PATIENT` / `DOCTOR` / `ADMIN`), **block/unblock users** (`/dashboard/admin/users`), and manage doctors, patients, specialties, schedules, appointments, and prescriptions. |

---

## Core Features

- **Email/Password + Google OAuth 2.0 Authentication:** Login, registration, forgot/reset/change password, and one-click Google sign-in (`/api/auth/google`).
- **Complete Booking & SSLCommerz Checkout Flow:** Browse doctors → open doctor details → select slot → confirm booking → pay on SSLCommerz Sandbox → verified return pages (`/payment/success`, `/payment/fail`, `/payment/cancel`).
- **Role-Based Status Flow:** Supports the full 5-state `PaymentStatus` lifecycle (`PENDING`, `PAID`, `APPROVED`, `COMPLETED`, `CANCELLED`) alongside appointment states (`SCHEDULED`, `INPROGRESS`, `COMPLETED`, `CANCELED`), with server-enforced no-double-booking protection.
- **Patient Payment History:** Dedicated `/dashboard/patient/payments` page displaying each doctor, appointment slot, fee, transaction ID, payment status badge, payment method (bKash/Nagad/Visa/MasterCard/etc.), and one-click "Pay Now" for `PENDING` bookings.
- **Admin User Management:** View all platform users, filter by role/status/search, promote/demote roles, and block/unblock accounts with instant feedback.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Server Components, Route Handlers, `src/proxy.ts`)
- **Language:** TypeScript
- **Styling & UI:** Tailwind CSS v4, Framer Motion, Lucide React, Radix UI primitives
- **State & Data Fetching:** Redux Toolkit & RTK Query (proxied through `/api/backend/*`)
- **Validation:** React Hook Form + Zod

---

## Demo & Admin Login Credentials

After running `npm run seed` in the backend repository:

| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@healthcare.com` | `Admin@1234` |
| **Doctor** | `dr.arif.rahman@healthcare.com` | `Doctor@1234` |
| **Patient** | `rakibul.hasan@patient.com` | `Patient@1234` |

---

## Secrets & Where Tokens Are Stored — and Why

### 1. Environment Variables
All secrets live in `.env.local` (gitignored) and are never committed to source control. Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

| Variable | Scope | Description |
| --- | --- | --- |
| `API_BASE_URL` | Server-only | Express backend origin (e.g. `http://localhost:5000`) |
| `NEXT_PUBLIC_API_BASE_URL` | Public | Versioned public API base (e.g. `http://localhost:5000/api/v1`) |
| `JWT_ACCESS_SECRET` | Server-only | Optional shared HMAC secret for cryptographic JWT verification in Next.js Proxy/BFF |
| `GOOGLE_CLIENT_ID` | Server-only | Google Cloud OAuth 2.0 Client ID |
| `GOOGLE_CLIENT_SECRET` | Server-only | Google Cloud OAuth 2.0 Client Secret |
| `GOOGLE_REDIRECT_URI` | Server-only | Optional callback override; leave unset in production to auto-detect `https://<your-domain>/api/auth/google/callback` |
| `GOOGLE_AUTH_BRIDGE_SECRET` | Server-only | Random 32-byte HMAC secret for signing OAuth state & bridging Google users |

#### Google OAuth Production Deployment Checklist (Vercel / Render / Netlify)
1. **Hosting Environment Variables:** Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_AUTH_BRIDGE_SECRET`, and `API_BASE_URL` (pointing to your deployed HTTPS Express backend, **not** `localhost`) in your hosting dashboard and redeploy. Leave `GOOGLE_REDIRECT_URI` unset (it auto-detects `https://<your-deployed-domain>/api/auth/google/callback`).
2. **Google Cloud Console -> APIs & Services -> Credentials -> OAuth 2.0 Client ID:**
   - **Authorized JavaScript origins:** Add `https://<your-deployed-domain>` (keep `http://localhost:3000` for local dev).
   - **Authorized redirect URIs:** Add `https://<your-deployed-domain>/api/auth/google/callback` (keep `http://localhost:3000/api/auth/google/callback` for local dev).

### 2. Where JWT Tokens Are Stored — and Why
JWTs are **never** stored in `localStorage`, `sessionStorage`, or JS-readable cookies. Instead, tokens are stored exclusively in **server-managed `httpOnly` cookies** (`src/lib/server/backend.ts`):

| Cookie | Purpose | Flags | Lifespan |
| --- | --- | --- | --- |
| `hc_access_token` | Short-lived signed JWT used to authorize private API calls | `httpOnly`, `SameSite=Lax`, `Secure` (in production), `Path=/` | 1 hour |
| `hc_refresh_token` | Refresh JWT used by the BFF to silently rotate expired access tokens | `httpOnly`, `SameSite=Lax`, `Secure` (in production), `Path=/` | 7 days |

**Why we store JWTs in `httpOnly` cookies instead of `localStorage`:**
1. **XSS Protection:** Browser JavaScript cannot read `httpOnly` cookies via `document.cookie`, preventing XSS payloads or third-party scripts from stealing bearer tokens.
2. **Server-First RBAC (`src/proxy.ts` & `/api/backend/[...path]`):** Because the browser sends cookies automatically on same-origin requests, Next.js verifies the JWT and user role *on the server* before rendering protected dashboards or forwarding API calls.
3. **CSRF Mitigation:** `SameSite=Lax` prevents cross-site POST requests from attaching cookies, and Google OAuth uses a dedicated `httpOnly` CSRF `state` cookie (`hc_google_oauth_state`).
4. **Silent Refresh & Minimal Client State:** When `hc_access_token` expires, the BFF automatically refreshes it using `hc_refresh_token`. Redux (`authSlice`) holds only non-sensitive profile metadata (`{ id, name, email, role, profilePhoto }`)—never the raw token.

---

## Key Design Decision & Why

### Same-Origin Next.js BFF Proxy (`/api/backend/[...path]`) for Authenticated Requests

**Decision:** Instead of calling the Express server (`localhost:5000`) directly from browser RTK Query hooks with tokens stored in `localStorage`, all authenticated frontend API calls route through the Next.js same-origin BFF proxy (`/api/backend/[...path]`), which reads the `httpOnly` `hc_access_token` cookie on the server, attaches the `Authorization: Bearer` header, enforces role checks (`verifyAdmin`, `verifyDoctor`, `verifyPatient`), and silently refreshes expired tokens before forwarding to Express.

**Why:**
- Keeps JWTs completely inaccessible to client-side JavaScript (`httpOnly` cookies) without breaking cross-port local development or production deployments.
- Enforces defense-in-depth RBAC at **both** the Next.js edge/BFF layer and the Express API layer.
- Preserves intended post-login redirects (e.g., `/login?redirect=/doctors/{id}?schedule={slotId}`) safely via `resolvePostAuthPath`.

---

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Quality Checks

```bash
npm run typecheck
npm run lint
npm run build
```

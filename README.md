# CareFlow — Health Care Client

A production-ready Next.js 16 App Router healthcare platform with email/password + Google OAuth 2.0 authentication, HTTP-only JWT cookie session management, server-side Proxy & BFF role-based access control (RBAC), Redux Toolkit + RTK Query data layer, and dedicated workspaces for **Patient**, **Doctor**, **Admin**, and **Super Admin** users.

## Tech Stack

- **Framework:** Next.js 16 (App Router, Server Components, Route Handlers, `src/proxy.ts`)
- **Language:** TypeScript
- **Styling & Motion:** Tailwind CSS v4, Framer Motion, Lucide React, Radix UI primitives
- **State & Data Fetching:** Redux Toolkit & RTK Query
- **Validation:** React Hook Form + Zod

---

## Authentication, JWT Storage & RBAC Architecture

### 1. Sign-In & Registration Methods
- **Email & Password Registration (`/register`)**: Role-specific registration for Patients (`POST /api/v1/user/create-patient`) and Doctors (`POST /api/v1/user/create-doctor`), followed by automatic session creation.
- **Email & Password Login (`/login`)**: Authenticates via `POST /api/auth/login` -> Express `POST /api/v1/auth/login`.
- **Google OAuth 2.0 Login (`Continue with Google`)**:
  - `GET /api/auth/google` generates a cryptographic CSRF `state` token stored in a short-lived `httpOnly` cookie (`hc_google_oauth_state`) and redirects to Google's OAuth 2.0 authorization endpoint.
  - `GET /api/auth/google/callback` verifies the `state` cookie, exchanges the authorization code at Google's token endpoint, verifies the OpenID Connect email profile (`email_verified === true`), exchanges/provisions the user with the Express backend to obtain a signed backend JWT, sets the `httpOnly` auth cookies, and redirects the user to their intended page.

### 2. Where JWT Tokens Are Stored — and Why
JWTs are **never** stored in `localStorage`, `sessionStorage`, or non-`httpOnly` cookies. Instead, tokens are stored exclusively in **server-managed `httpOnly` cookies** (`src/lib/server/backend.ts`):

| Cookie | Purpose | Flags | Lifespan |
| --- | --- | --- | --- |
| `hc_access_token` | Short-lived signed JWT used to authorize private API calls | `httpOnly`, `SameSite=Lax`, `Secure` (in production), `Path=/` | 1 hour |
| `hc_refresh_token` | Refresh JWT used by the BFF to silently rotate expired access tokens | `httpOnly`, `SameSite=Lax`, `Secure` (in production), `Path=/` | 7 days |

**Why we store JWTs in `httpOnly` cookies instead of `localStorage`:**
1. **XSS Protection:** Any JavaScript running in the browser (including third-party scripts or an injected XSS payload) cannot read `httpOnly` cookies via `document.cookie` or exfiltrate raw bearer tokens, whereas `localStorage` is trivially readable by any script on the origin.
2. **Server-First Enforcement (`src/proxy.ts` & Route Handlers):** Because the browser automatically attaches cookies on same-origin requests, Next.js `src/proxy.ts` and `/api/backend/[...path]` can verify the JWT and check the user's role *on the server* before a protected page renders or a backend request is forwarded.
3. **CSRF Mitigation:** `SameSite=Lax` prevents cross-site POST requests from silently sending session cookies, and Google OAuth uses a dedicated `httpOnly` cryptographic `state` cookie.
4. **Seamless Silent Refresh:** When `hc_access_token` expires, `authenticatedBackendRequest` (`src/lib/server/backend.ts`) automatically uses `hc_refresh_token` to obtain a fresh JWT from `/api/v1/auth/refreshtoken` without logging the user out.
5. **Minimal Client Memory State:** Redux (`authSlice`) stores only non-sensitive UI profile metadata (`{ id, name, email, role, profilePhoto }`) hydrated from `GET /api/auth/me` — `accessToken` is kept `null` in client memory.

### 3. JWT Verification & Role-Checking Middleware (`verifyAdmin`, etc.)
Every private request is protected at **two server boundaries** in addition to the Express backend's own JWT/RBAC middleware:
- **Next.js 16 Proxy (`src/proxy.ts`)** and **BFF Proxy (`src/app/api/backend/[...path]/route.ts`)** call `verifyJwtToken` (`src/lib/server/jwt.ts`), which validates token structure, expiration (`exp`), role claims, and—when `JWT_ACCESS_SECRET` is set—cryptographic HMAC (`HS256`/`HS384`/`HS512`) signatures via Web Crypto.
- **Role-Checking Guards (`src/lib/server/jwt.ts`):**
  - `verifySuperAdmin` (`["super_admin"]`) — protects `/api/v1/admin/*`, `POST /api/v1/user/create-admin`, and `/dashboard/admin/admins*`.
  - `verifyAdmin` (`["admin", "super_admin"]`) — protects `/api/v1/user*`, `/api/v1/patient*`, doctor/specialty/schedule mutations, platform-wide appointments/prescriptions, and `/dashboard/admin*`.
  - `verifyDoctor` (`["doctor"]`) — protects doctor schedule assignments, prescription creation (`POST /api/v1/prescriptions`), and `/dashboard/doctor*`.
  - `verifyPatient` (`["patient"]`) — protects appointment booking (`POST /api/v1/appointments`), payment initiation, patient prescriptions/payments, review creation, and `/dashboard/patient*`.
  - Calling an API outside the user's role returns **`403 Forbidden`** even with a valid JWT.

### 4. Private Frontend Routes & Post-Login Redirect
- Visiting any protected route (`/dashboard/*`, `/payment/[appointmentId]`) while signed out redirects to `/login?redirect=<encoded-intended-path>` via `src/proxy.ts`, `ProtectedRoute`, and `RoleGuard`.
- Unauthenticated appointment booking on `/doctors/[id]` preserves the chosen slot via `/login?redirect=/doctors/{id}?schedule={slotId}`.
- After signing in (email/password or Google) or registering, `resolvePostAuthPath` (`src/lib/auth.ts`) validates that `redirect` is a safe same-origin relative path permitted for the user's role (preventing open-redirect attacks and auth-page loops) and returns the user directly to their intended page.

---

## Environment Variables

All secrets live in `.env.local` (gitignored) and are never committed to source control. Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

| Variable | Scope | Description |
| --- | --- | --- |
| `API_BASE_URL` | Server-only | Express backend origin (e.g. `http://localhost:5000`) |
| `NEXT_PUBLIC_API_BASE_URL` | Public | Versioned public API base (e.g. `http://localhost:5000/api/v1`) |
| `NEXT_PUBLIC_SITE_URL` | Public | Frontend canonical origin (e.g. `http://localhost:3000`) |
| `JWT_ACCESS_SECRET` | Server-only | Optional shared HMAC secret for cryptographic JWT verification in Next.js Proxy/BFF |
| `GOOGLE_CLIENT_ID` | Server-only | Google Cloud OAuth 2.0 Client ID |
| `GOOGLE_CLIENT_SECRET` | Server-only | Google Cloud OAuth 2.0 Client Secret |
| `GOOGLE_REDIRECT_URI` | Server-only | Authorized Google callback URL (`http://localhost:3000/api/auth/google/callback`) |
| `GOOGLE_AUTH_BRIDGE_SECRET` | Server-only | Random 32-byte HMAC secret for bridging verified Google users with the Express backend |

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

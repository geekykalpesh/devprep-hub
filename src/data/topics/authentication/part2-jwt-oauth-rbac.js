import { makeTopicHelpers } from "../backend-helper.js";

const { q, makeTopic } = makeTopicHelpers("authentication", ["auth", "jwt", "oauth", "rbac"]);

export const authPart2JwtOauthRbac = [
  makeTopic(
    4,
    "refresh-tokens-rotation",
    "Refresh Tokens & Automatic Reuse Detection",
    "Intermediate",
    ["refresh-token", "rotation", "security"],
    [
      q(
        31,
        "Why pair short-lived Access Tokens (`15m`) with long-lived Refresh Tokens (`7–30d`)?",
        "Short-lived Access Tokens minimize damage if stolen and stay stateless for fast API requests. Long-lived **Refresh Tokens** keep users signed in for weeks without re-entering passwords, stored in DB/Redis so sessions can still be revoked or audited."
      ),
      q(
        32,
        "How does Refresh Token Rotation work?",
        "Every time the client calls `POST /auth/refresh` with `refreshToken_v1`: 1) Verify `v1` exists in DB (`revoked = false`, not expired). 2) Mark `v1` as revoked/used and issue a brand-new `(accessToken_v2, refreshToken_v2)` pair atomically in a transaction! Every refresh token is strictly single-use."
      ),
      q(
        33,
        "What is Refresh Token Reuse Detection (and how does it catch token theft)?",
        "If an already-used/revoked Refresh Token (`v1`) gets submitted a second time, EITHER the attacker replayed a stolen token OR the legitimate user refreshed with an old stolen token! Detect that reuse immediately and **revoke the entire token family** for that user/session so the attacker is locked out right away."
      ),
      q(
        34,
        "Should you store raw Refresh Tokens in PostgreSQL?",
        "No! Store ONLY a fast cryptographic **SHA-256 hash** of the opaque refresh token inside your `refresh_tokens` table (`tokenHash`), just like password reset tokens—so a read-only database breach cannot impersonate users."
      ),
      q(
        35,
        "How do you avoid race conditions when React / Mobile fires 3 concurrent API calls right as the Access Token expires?",
        "If 3 requests get `401` simultaneously and each triggers `/auth/refresh`, the 2nd & 3rd calls could falsely trigger reuse detection after the 1st rotates `v1 -> v2`! Fix on the client with a **single-flight shared refresh promise** (lock so only 1 refresh network call runs while queuing retries), and optionally allow a tiny 5-second grace window on the server."
      ),
      q(
        36,
        "How do you scope `Refresh Token` cookies tightly (`path: '/api/auth'`)?",
        "Set `path: '/api/auth'` on the refresh cookie so browsers ONLY transmit the long-lived refresh token on `/auth/refresh` and `/auth/logout` requests—not on every normal `/api/posts` or image request!"
      ),
      q(
        37,
        "What fields belong in a production `RefreshToken` table?",
        "`id`, `userId` (FK cascade), `familyId` (for revoking entire session lineage on reuse!), `tokenHash` (unique index), `expiresAt`, `revokedAt`, `userAgent` / `ip` (for 'Active Devices' security screens)."
      ),
      q(
        38,
        "How does `POST /auth/logout` clean up safely?",
        "Hash the incoming refresh token (if present), mark that record (or `familyId`) revoked in DB, and call `res.clearCookie('access_token')` + `res.clearCookie('refresh_token', { path: '/api/auth' })`."
      ),
      q(
        39,
        "What happens if a user changes or resets their password?",
        "Inside the password-update transaction, revoke ALL active `refresh_tokens` for `userId` AND bump `tokenVersion` so any stolen device or compromised session is kicked out immediately."
      ),
      q(
        40,
        "Practice: Write Refresh Token Rotation + Reuse Detection inside a Prisma `$transaction`.",
        "Task: Verify hashed refresh token; if `revokedAt` is already set, revoke entire `familyId` and return 401; otherwise mark old used and issue new token.",
        `// Practice Solution:
const hash = crypto.createHash("sha256").update(rawRefreshToken).digest("hex");
const existing = await prisma.refreshToken.findUnique({ where: { tokenHash: hash } });

if (!existing || existing.expiresAt < new Date()) {
  throw new AppError("Invalid refresh token", 401);
}

if (existing.revokedAt) {
  // Reuse detected -> revoke entire token family!
  await prisma.refreshToken.updateMany({
    where: { familyId: existing.familyId },
    data: { revokedAt: new Date() },
  });
  throw new AppError("Token reuse detected. Please log in again.", 401);
}`
      ),
    ]
  ),
  makeTopic(
    5,
    "oauth2-oidc-pkce",
    "OAuth 2.0, OIDC & PKCE Flow",
    "Intermediate",
    ["oauth2", "oidc", "pkce", "sso"],
    [
      q(
        41,
        "What is OAuth 2.0 vs OpenID Connect (OIDC)?",
        "**OAuth 2.0** is an **authorization** framework letting an app access user resources (like Google Drive) via an Access Token without knowing the user's password. **OpenID Connect (OIDC)** sits cleanly on top of OAuth 2.0 to add **authentication**—returning an **`id_token` (JWT)** proving who the user is (`sub`, `email`, `name`)."
      ),
      q(
        42,
        "How does the Authorization Code Flow work step by step ('Continue with Google')?",
        "1) App redirects user to Google `/authorize?client_id=...&redirect_uri=...&state=...&scope=openid email`. 2) User logs in and consents on Google. 3) Google redirects back with a short-lived one-time `code` + matching `state`. 4) Your **backend** secretly exchanges `code + client_secret` at Google `/token` (back-channel!) for `access_token` + `id_token`. 5) Backend verifies `id_token` and issues your app's own session/JWT."
      ),
      q(
        43,
        "What is the `state` parameter in OAuth 2.0 and why is it mandatory?",
        "An attacker could start OAuth on their account, grab the callback `?code=...`, and trick a victim into visiting it—linking the attacker's Google account to the victim's profile (Login CSRF)! Always generate a random `state` stored in an `HttpOnly` cookie and verify `req.query.state === cookieState` before exchanging the code."
      ),
      q(
        44,
        "What is PKCE (Proof Key for Code Exchange) and why is it required for SPAs & Mobile apps?",
        "Mobile apps (React Native) and SPAs are **public clients**—they cannot hide a `client_secret` inside shipped app bundles! With **PKCE**, the app generates a random `code_verifier`, hashes it (`SHA-256`) into `code_challenge` sent on `/authorize`, and sends the original `code_verifier` on `/token`—proving the exact same app that started login is exchanging the code!"
      ),
      q(
        45,
        "Why was the legacy OAuth Implicit Flow deprecated?",
        "Implicit Flow returned Access Tokens directly inside the URL `#fragment`, exposing tokens in browser history, Referer headers, and malicious extensions. Modern SPAs & mobile apps MUST use **Authorization Code Flow with PKCE**."
      ),
      q(
        46,
        "What is the Client Credentials Flow used for?",
        "For **machine-to-machine (M2M)** communication with no human user involved (like a backend billing service calling an analytics service), the service authenticates directly at `/token` using `client_id` + `client_secret` (`grant_type=client_credentials`)."
      ),
      q(
        47,
        "What are OAuth Scopes and Least Privilege?",
        "Scopes request narrow granular permissions (`openid email profile` instead of full `gmail.modify` + `drive`). Users reject over-scoped permission prompts, and narrower scopes shrink blast radius."
      ),
      q(
        48,
        "How do you link an OAuth Google login cleanly to an existing Email/Password account?",
        "Match primarily on provider's immutable `providerAccountId` (`sub` claim—emails can change!). If linking by email, ONLY auto-merge when the provider asserts `email_verified === true`; otherwise an attacker could register an unverified email on another provider to hijack accounts!"
      ),
      q(
        49,
        "What is JWKS (JSON Web Key Set) in OIDC verification?",
        "Auth providers (Google, Auth0, Clerk, Cognito) publish their rotating public signing keys at `/.well-known/jwks.json`. Your backend fetches and caches those public keys by `kid` (Key ID) to verify `id_token` or API JWT signatures locally in microseconds."
      ),
      q(
        50,
        "Practice: Generate a PKCE `code_verifier` and `S256` `code_challenge` in Node.js.",
        "Task: Use `node:crypto` to produce URL-safe Base64Url strings without padding (`=`).",
        `// Practice Solution:
import crypto from "node:crypto";

const codeVerifier = crypto.randomBytes(32).toString("base64url");
const codeChallenge = crypto
  .createHash("sha256")
  .update(codeVerifier)
  .digest("base64url");`
      ),
    ]
  ),
  makeTopic(
    6,
    "rbac-abac-api-keys-security",
    "RBAC, ABAC, API Keys & Security Checklist",
    "Advanced",
    ["rbac", "abac", "api-keys", "multi-tenant", "owasp"],
    [
      q(
        51,
        "What is RBAC (Role-Based Access Control) vs Permission-Based RBAC?",
        "**RBAC** assigns users roles (`admin`, `editor`, `viewer`) and gates routes with `requireRole('admin')`. For larger apps, map Roles -> granular **Permissions** (`orders:read`, `orders:refund`, `users:ban`) so controllers check `requirePermission('orders:refund')` rather than hardcoding role strings everywhere!"
      ),
      q(
        52,
        "What is ABAC (Attribute-Based Access Control) and when does RBAC fall short?",
        "Pure RBAC cannot express rules like *'an `editor` can update a `Document` ONLY if `doc.authorId === user.id` AND `doc.status === 'draft'` AND `user.department === doc.department`'*. **ABAC** evaluates attributes of the User, Resource, Action, and Environment dynamically—most real backends combine RBAC + resource ownership policies."
      ),
      q(
        53,
        "How do you model Multi-Tenant SaaS Authorization cleanly (`Organization` + `Membership`)?",
        "Never put `role` only on `User` if a user can be `'admin'` in Acme Org and `'viewer'` in Beta Org! Store a junction table `Membership(userId, orgId, role)` and resolve active `orgId` permissions on every tenant-scoped request (`WHERE org_id = $1`)."
      ),
      q(
        54,
        "How should Developer API Keys (like Stripe `sk_live_...`) be designed and stored?",
        "1) Give keys a recognizable prefix (`sk_live_` + random 32 bytes) so secret scanners (GitHub) detect accidental leaks! 2) Store ONLY the **SHA-256 hash** + non-secret display prefix (`sk_live_ab12...`) in DB. 3) Support scoped permissions, expiry, and zero-downtime key rotation."
      ),
      q(
        55,
        "What is SSRF (Server-Side Request Forgery) and how can user-supplied URLs exploit backends?",
        "If an endpoint fetches user-provided URLs (webhooks, avatar URLs, PDF previews), an attacker passes `http://169.254.169.254/latest/meta-data/` or `http://127.0.0.1:6379` to steal AWS IAM credentials or hit internal Redis! Block non-HTTP(S) schemes, resolve DNS first, and reject private/loopback/link-local IP ranges (`10.x`, `127.x`, `169.254.x`, `::1`)."
      ),
      q(
        56,
        "How do `HttpOnly`, `Secure`, `SameSite`, and `__Host-` cookie prefixes work together?",
        "`HttpOnly` blocks JS reads (XSS protection); `Secure` requires HTTPS; `SameSite=Lax` blocks cross-site POST CSRF; prefixing cookie names with `__Host-` forces browsers to require `Secure`, `Path=/`, and NO `Domain` (preventing subdomain cookie tampering!)."
      ),
      q(
        57,
        "What are the top OWASP API Security risks every backend developer must guard against?",
        "1) **BOLA/IDOR** (missing ownership checks). 2) **Broken Auth** (weak JWT/session config, no rate limit). 3) **Mass Assignment** (spreading raw `req.body` into DB updates). 4) **Excessive Data Exposure** (returning `passwordHash` or internal fields). 5) **SSRF** & **Missing Rate Limits**."
      ),
      q(
        58,
        "How do Audit Logs strengthen security & compliance?",
        "Record append-only events (`actorId`, `action`, `targetId`, `ip`, `timestamp`, `metadata`) for sensitive actions (`LOGIN_FAILED`, `ROLE_CHANGED`, `API_KEY_CREATED`, `REFUND_ISSUED`) so security teams can trace incidents cleanly."
      ),
      q(
        59,
        "Should JWT permissions be stale or live-checked?",
        "Embedding `permissions: [...]` inside a 15-minute JWT makes checks ultra-fast without DB hits, though revoking a user's admin role takes up to 15 minutes to propagate unless you check Redis/DB `tokenVersion` or keep access tokens short (`5m`)."
      ),
      q(
        60,
        "Practice: Write a Permission Middleware supporting Role -> Permissions mapping in Express.",
        "Task: Map roles to permission Sets and export `requirePermission(perm)` returning `401` if unauthenticated or `403` if missing permission.",
        `// Practice Solution:
const ROLE_PERMISSIONS = {
  viewer: new Set(["posts:read"]),
  editor: new Set(["posts:read", "posts:write"]),
  admin: new Set(["posts:read", "posts:write", "posts:delete", "users:manage"]),
};

export function requirePermission(permission) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    const perms = ROLE_PERMISSIONS[req.user.role];
    if (!perms || !perms.has(permission)) {
      return res.status(403).json({ error: "Missing permission: " + permission });
    }
    next();
  };
}`
      ),
    ]
  ),
];

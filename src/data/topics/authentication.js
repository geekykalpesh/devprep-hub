export const authenticationTopics = [
  {
    id: "auth-authn-authz",
    subjectId: "authentication",
    title: "Authentication vs Authorization",
    difficulty: "Beginner",
    readTime: "3 min",
    tags: ["authn", "authz", "401", "403"],
    updatedAt: "2026-12-01",
    simpleAnalogy:
      "**Authentication** is showing your ID at the hotel front desk (who you are). **Authorization** is your keycard only opening Room 304 and not the manager's office (what you can access).",
    interviewPitch:
      "Authentication (AuthN) verifies identity ('who are you?') and returns `401 Unauthorized` on failure. Authorization (AuthZ) verifies permissions ('what can you do?') and returns `403 Forbidden` if an authenticated user lacks access.",
    definition:
      "AuthN proves user identity; AuthZ enforces resource permissions after identity is known.",
    whyItMatters:
      "Separating identity from permissions keeps security boundaries clean and prevents privilege escalation.",
    flowSteps: [
      "Request arrives",
      "AuthN: Valid identity? (No -> 401)",
      "AuthZ: Has permission? (No -> 403)",
      "200 OK Resource",
    ],
    codeExample: {
      title: "AuthN + AuthZ Middleware",
      language: "javascript",
      code: `const authenticate = (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: "Login required" });
  next();
};

const requireAdmin = (req, res, next) => {
  if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
  next();
};`,
    },
    codeWalkthrough: [
      "Missing identity -> `401`; logged-in non-admin -> `403`.",
    ],
    commonMistakes: [
      "Only hiding admin buttons in React without enforcing `requireAdmin` on the backend.",
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        question: "Difference between AuthN and AuthZ?",
        answer: "AuthN verifies who you are; AuthZ verifies what you are permitted to do.",
      },
      {
        difficulty: "Intermediate",
        question: "HTTP 401 vs 403?",
        answer: "`401` means unauthenticated/invalid credentials; `403` means authenticated but forbidden.",
      },
      {
        difficulty: "Advanced",
        question: "Why must authorization always run server-side?",
        answer: "Clients can bypass UI restrictions with `curl` or DevTools; only the server is a trusted security boundary.",
      },
    ],
  },
  {
    id: "auth-password",
    subjectId: "authentication",
    title: "Password Hashing (Argon2 & bcrypt)",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["passwords", "bcrypt", "argon2", "salt"],
    updatedAt: "2026-12-01",
    simpleAnalogy:
      "Hashing is turning a potato into mashed potatoes—easy to do one way, impossible to un-mash back. A **salt** is adding a unique secret spice per user so two identical passwords look completely different.",
    interviewPitch:
      "Passwords must be one-way hashed using slow, salted algorithms like **Argon2id** or **bcrypt**—never encrypted or hashed with fast SHA-256. Per-user salts defeat rainbow tables, and slow work factors defeat GPU brute-force.",
    definition:
      "Verifying passwords using salted, memory-hard/slow one-way cryptographic hashes.",
    whyItMatters:
      "Protects user credentials even if the database is leaked.",
    flowSteps: [
      "Plain Password + Random Salt",
      "Argon2id / bcrypt (Slow Hash)",
      "Store Hash String in DB",
      "Login: Constant-time Compare",
    ],
    codeExample: {
      title: "Hashing & Verifying with bcrypt",
      language: "javascript",
      code: `import bcrypt from "bcrypt";

const hash = await bcrypt.hash(plainPassword, 12);
const isValid = await bcrypt.compare(submittedPassword, hash);`,
    },
    codeWalkthrough: [
      "Cost factor `12` controls how computationally expensive the hash is.",
    ],
    commonMistakes: [
      "Using fast hashes like MD5 or SHA-256 for passwords.",
      "Returning 'Email not found' vs 'Wrong password' (enables user enumeration).",
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        question: "Why hash passwords instead of encrypting them?",
        answer: "Encryption is reversible with a key; hashing is one-way.",
      },
      {
        difficulty: "Intermediate",
        question: "What does a salt do?",
        answer: "Adds unique random data per user so identical passwords produce different hashes, defeating rainbow tables.",
      },
      {
        difficulty: "Advanced",
        question: "Why is Argon2id preferred over bcrypt?",
        answer: "Argon2id is memory-hard (resistant to GPU/ASIC cracking) and has no 72-byte password length limit.",
      },
    ],
  },
  {
    id: "auth-jwt",
    subjectId: "authentication",
    title: "JWT Authentication",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["jwt", "tokens", "stateless"],
    updatedAt: "2026-12-01",
    visualizer: "jwt",
    simpleAnalogy:
      "A JWT is a **tamper-proof wristband** at a festival: anyone can read what's printed on it (Payload), but only the organizer has the secret stamp (Signature) to prove it wasn't forged.",
    interviewPitch:
      "A JWT has three Base64Url parts: Header, Payload, and Signature. It enables stateless auth so any service can verify identity locally without a DB lookup. Crucially, the payload is encoded—not encrypted—so never store secrets inside it.",
    definition:
      "JSON Web Token (`header.payload.signature`) is a compact, digitally signed token for stateless claims.",
    whyItMatters:
      "Scales across microservices without centralized session lookups.",
    flowSteps: [
      "POST /login -> Verify Credentials",
      "Server Signs JWT (Header.Payload.Sig)",
      "Client Sends Authorization: Bearer",
      "Server Verifies Signature & exp",
    ],
    codeExample: {
      title: "Signing Short-Lived Access JWT",
      language: "javascript",
      code: `import jwt from "jsonwebtoken";

const token = jwt.sign(
  { sub: user.id, role: user.role },
  process.env.JWT_SECRET,
  { expiresIn: "15m" }
);`,
    },
    codeWalkthrough: [
      "Keep access token expiry short (`15m`) because stateless JWTs aren't trivially revoked.",
    ],
    commonMistakes: [
      "Putting sensitive data inside the JWT payload (anyone can Base64-decode it).",
      "Storing JWTs in `localStorage` when XSS risk is high—prefer `HttpOnly` cookies.",
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        question: "What are the 3 parts of a JWT?",
        answer: "Header, Payload, and Signature.",
      },
      {
        difficulty: "Intermediate",
        question: "Is a JWT payload encrypted?",
        answer: "No—just Base64Url-encoded. The signature ensures integrity, not confidentiality.",
      },
      {
        difficulty: "Advanced",
        question: "How do you support immediate logout with JWTs?",
        answer: "Use short-lived access tokens + revocable refresh tokens, or maintain a short-TTL Redis blocklist keyed by `jti`.",
      },
    ],
  },
  {
    id: "auth-refresh",
    subjectId: "authentication",
    title: "Refresh Tokens & Rotation",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["refresh-tokens", "rotation", "security"],
    updatedAt: "2026-12-01",
    visualizer: "jwt",
    simpleAnalogy:
      "Access Token is a 15-minute visitor pass. Refresh Token is a one-time-use voucher in a locked safe (`HttpOnly` cookie) that swaps for a brand-new pass + new voucher.",
    interviewPitch:
      "We pair short-lived Access Tokens (5–15 min) with long-lived, `HttpOnly` Refresh Tokens stored hashed in the DB. On each refresh, we rotate the token—invalidating the old one—and if reuse of an old token is detected, we revoke the entire session family.",
    definition:
      "Long-lived revocable credentials used to mint new short-lived access tokens.",
    whyItMatters:
      "Balances strong security (short access lifetime) with seamless UX (no frequent re-logins).",
    flowSteps: [
      "Access Token Expires (401)",
      "POST /auth/refresh (HttpOnly Cookie)",
      "Verify Hash in DB & Rotate",
      "Issue New Access + New Refresh Token",
    ],
    codeExample: {
      title: "Refresh Rotation Concept",
      language: "javascript",
      code: `// 1. Hash incoming refresh token & look up in DB
// 2. If token was already rotated -> REVOKE entire family (theft detected!)
// 3. Otherwise mark old token used, issue new pair, set HttpOnly cookie`,
    },
    codeWalkthrough: [
      "Reuse detection catches stolen refresh tokens immediately.",
    ],
    commonMistakes: [
      "Storing raw unhashed refresh tokens in the database.",
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        question: "Why use both Access and Refresh tokens?",
        answer: "Short-lived access tokens limit leak damage; refresh tokens keep users logged in and can be revoked.",
      },
      {
        difficulty: "Intermediate",
        question: "What is Refresh Token Rotation?",
        answer: "Invalidating the used refresh token and issuing a brand-new one on every refresh call.",
      },
      {
        difficulty: "Advanced",
        question: "How does Reuse Detection stop token theft?",
        answer: "If an already-rotated token is sent again, the server revokes the whole token family and forces re-authentication.",
      },
    ],
  },
  {
    id: "auth-oauth2",
    subjectId: "authentication",
    title: "OAuth 2.0 & OIDC (PKCE)",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["oauth2", "pkce", "oidc", "sso"],
    updatedAt: "2026-12-01",
    simpleAnalogy:
      "OAuth 2.0 is **valet parking**: you give the valet a special limited key that starts the car, without giving them the keys to your house (your Google/GitHub password).",
    interviewPitch:
      "OAuth 2.0 is an authorization framework for scoped API access without sharing passwords, using Authorization Code Flow + PKCE and a `state` parameter against CSRF. OpenID Connect (OIDC) adds an ID Token on top for authentication.",
    definition:
      "Standard delegated authorization protocol (OAuth 2.0) and identity layer (OIDC).",
    whyItMatters:
      "Powers 'Sign in with GitHub/Google' and third-party API integrations safely.",
    flowSteps: [
      "Redirect to Auth Server (+ state & PKCE)",
      "User Approves Consent",
      "Callback with Authorization Code",
      "Exchange Code + code_verifier for Tokens",
    ],
    codeExample: {
      title: "PKCE Challenge Concept",
      language: "javascript",
      code: `// 1. Client creates random code_verifier
// 2. Sends code_challenge = BASE64URL(SHA256(code_verifier)) on /authorize
// 3. Sends raw code_verifier on /token exchange to prove ownership`,
    },
    codeWalkthrough: [
      "PKCE prevents attackers from using an intercepted authorization code.",
    ],
    commonMistakes: [
      "Confusing OAuth 2.0 (authorization) with OIDC (authentication).",
      "Omitting the `state` CSRF parameter.",
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        question: "What problem does OAuth 2.0 solve?",
        answer: "Grants limited, revocable access to user resources without sharing passwords.",
      },
      {
        difficulty: "Intermediate",
        question: "OAuth 2.0 vs OpenID Connect (OIDC)?",
        answer: "OAuth 2.0 handles authorization (Access Token); OIDC adds authentication (ID Token + `/userinfo`).",
      },
      {
        difficulty: "Advanced",
        question: "Why use PKCE even for confidential clients?",
        answer: "Binds the authorization code to the initiating client's `code_verifier`, blocking code interception attacks.",
      },
    ],
  },
  {
    id: "auth-rbac",
    subjectId: "authentication",
    title: "Role-Based Access Control (RBAC)",
    difficulty: "Intermediate",
    readTime: "4 min",
    tags: ["rbac", "permissions", "idor"],
    updatedAt: "2026-12-01",
    simpleAnalogy:
      "Instead of writing individual door rules for 500 employees, you create badges (`viewer`, `editor`, `admin`) with specific room permissions and hand out badges.",
    interviewPitch:
      "RBAC maps Users → Roles → Permissions so routes check capabilities like `requirePermission('notes:write')` instead of hardcoding role names. We also pair RBAC with object-level ownership checks to prevent IDOR.",
    definition:
      "Authorization model assigning permissions to roles and roles to users.",
    whyItMatters:
      "Scales cleanly as roles grow and prevents Insecure Direct Object Reference (IDOR) bugs.",
    flowSteps: [
      "User has Role",
      "Role maps to Permissions",
      "Middleware checks Permission",
      "Service checks Resource Ownership (anti-IDOR)",
    ],
    codeExample: {
      title: "Permission-Based RBAC Middleware",
      language: "javascript",
      code: `const PERMS = {
  viewer: ["notes:read"],
  editor: ["notes:read", "notes:write"],
  admin: ["notes:read", "notes:write", "users:manage"],
};

const requirePerm = (perm) => (req, res, next) => {
  if (!PERMS[req.user?.role]?.includes(perm)) {
    return res.status(403).json({ error: "Forbidden" });
  }
  next();
};`,
    },
    codeWalkthrough: [
      "Checking `notes:write` instead of `role === 'admin' || role === 'editor'` keeps routes clean.",
    ],
    commonMistakes: [
      "Forgetting ownership checks (IDOR): user A editing user B's note by changing `/notes/123` to `/notes/124`.",
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        question: "What are the 3 building blocks of RBAC?",
        answer: "Users, Roles, and Permissions.",
      },
      {
        difficulty: "Intermediate",
        question: "RBAC vs ABAC?",
        answer: "RBAC checks static roles; ABAC evaluates dynamic attributes (owner, department, time, IP).",
      },
      {
        difficulty: "Advanced",
        question: "What is IDOR and why doesn't RBAC alone prevent it?",
        answer: "IDOR occurs when an authorized role accesses another user's record by changing an ID. You must also check `resource.ownerId === req.user.id`.",
      },
    ],
  },
];

import { makeTopicHelpers } from "../backend-helper.js";

const { q, makeTopic } = makeTopicHelpers("authentication", ["auth", "security", "backend"]);

export const authPart1HashingSessions = [
  makeTopic(
    1,
    "authn-vs-authz",
    "Authentication vs Authorization & Threat Basics",
    "Beginner",
    ["authn", "authz", "security", "xss", "csrf"],
    [
      q(
        1,
        "What is the difference between Authentication (AuthN) and Authorization (AuthZ)?",
        "**Authentication (AuthN)** proves who the user is (email/password, OAuth, passkey -> failure returns `401 Unauthorized`). **Authorization (AuthZ)** checks what that verified user is permitted to do (`role === 'admin'`, record ownership -> failure returns `403 Forbidden`).",
        {
          headers: ["Aspect", "Authentication (AuthN)", "Authorization (AuthZ)"],
          rows: [
            ["Core Question", "Who are you?", "What are you allowed to access/do?"],
            ["Failure HTTP Status", "401 Unauthorized", "403 Forbidden"],
            ["Order", "Runs first", "Runs after identity is verified"],
            ["Examples", "Login, JWT verify, Session lookup", "RBAC, ABAC, 'user owns this post' checks"],
          ],
        }
      ),
      q(
        2,
        "Why is client-side auth hiding NOT real Authorization?",
        "Hiding an `<AdminButton />` in React or React Native only hides UI—anyone can fire `curl -X DELETE https://api.site.com/users/5` directly! Every protected mutation MUST enforce AuthN + AuthZ on the backend server."
      ),
      q(
        3,
        "What is IDOR (Broken Object Level Authorization / BOLA) and how do you prevent it?",
        "IDOR happens when `GET /api/orders/105` checks ONLY if you are logged in (`req.user`), forgetting to check whether order `105` belongs to `req.user.id`! Always scope DB queries by owner (`WHERE id = $1 AND user_id = $2`)."
      ),
      q(
        4,
        "What is XSS (Cross-Site Scripting) and how does it steal Auth Tokens?",
        "XSS happens when an attacker injects malicious JavaScript into a web page (via unsanitized user content). If your JWT is stored inside `localStorage` or `sessionStorage`, injected JS reads `localStorage.getItem('token')` immediately! Storing auth tokens in **`HttpOnly` cookies** blocks JavaScript from reading the token."
      ),
      q(
        5,
        "What is CSRF (Cross-Site Request Forgery) and how do `SameSite` cookies stop it?",
        "Because browsers attach cookies automatically on cross-site form/image requests, a malicious site `evil.com` could submit a hidden POST form to `bank.com/transfer` using your active cookie! Setting **`SameSite=Lax`** (or `Strict`), checking `Origin` headers, or adding anti-CSRF tokens stops cross-site cookie hijacking."
      ),
      q(
        6,
        "What is MFA / 2FA (TOTP) and how does it work?",
        "Multi-Factor Authentication combines something you know (password) with something you have (authenticator app TOTP code or SMS/passkey). **TOTP (Time-based One-Time Password)** shares a secret key scanned via QR code; both client and server compute identical 6-digit codes every 30 seconds offline using `HMAC-SHA1(secret, floor(time / 30))`."
      ),
      q(
        7,
        "What are Passkeys / WebAuthn?",
        "Passkeys replace passwords with **public-key cryptography** stored inside the user's device secure enclave (Face ID / Touch ID / hardware key). The server keeps ONLY the public key and verifies cryptographic signatures per domain—making phishing and password-stuffing attacks impossible!"
      ),
      q(
        8,
        "Why should login endpoints always return generic error messages (`Invalid email or password`)?",
        "Returning `'Email not registered'` vs `'Wrong password'` lets attackers run **Account Enumeration** to harvest valid customer emails! Always return `'Invalid email or password'` with identical HTTP `401` and consistent timing."
      ),
      q(
        9,
        "How do you defend Auth endpoints against Brute Force and Credential Stuffing?",
        "Layer IP + per-account rate limiting (`5 failed attempts -> cooldown/lockout`), require progressive delays or CAPTCHA on repeated failures, use strong slow password hashing, and enforce MFA."
      ),
      q(
        10,
        "Practice: Write an IDOR-safe Express controller fetching a private Invoice.",
        "Task: Fetch invoice `:id` strictly scoped to `req.user.id` unless `req.user.role === 'admin'`, returning `404` otherwise.",
        `// Practice Solution:
app.get("/api/invoices/:id", requireAuth, async (req, res) => {
  const where = req.user.role === "admin"
    ? { id: req.params.id }
    : { id: req.params.id, userId: req.user.id };

  const invoice = await prisma.invoice.findFirst({ where });
  if (!invoice) return res.status(404).json({ error: "Invoice not found" });
  res.json({ data: invoice });
});`
      ),
    ]
  ),
  makeTopic(
    2,
    "password-hashing-encryption",
    "Password Hashing: bcrypt, Argon2 & Salting",
    "Beginner",
    ["hashing", "argon2", "bcrypt", "salting", "encryption"],
    [
      q(
        11,
        "What is the difference between Encryption, Encoding, and Hashing?",
        "Understanding these three prevents fundamental security mistakes in interviews.",
        {
          headers: ["Technique", "Reversible?", "Uses Key?", "Purpose"],
          rows: [
            ["Encoding (Base64, URL)", "Yes (anyone can decode)", "No", "Safe data transport (JWT segments, binary -> text)"],
            ["Encryption (AES-256, RSA)", "Yes (with secret/private key)", "Yes", "Hiding data you need back later (SSNs, tokens at rest)"],
            ["Hashing (SHA-256, Argon2id)", "No (strictly one-way)", "No (Salt optional/mandatory)", "Integrity verification & password storage"],
          ],
        }
      ),
      q(
        12,
        "Why must you NEVER hash passwords with SHA-256 or MD5?",
        "`MD5` and `SHA-256` are engineered for **blazing speed**—modern GPUs try tens of billions of SHA-256 guesses per second! Passwords need **intentionally slow, salted, memory-hard** Password Key Derivation Functions (`Argon2id` or `bcrypt`) that throttle brute-force cracking."
      ),
      q(
        13,
        "What is Salting and how does it defeat Rainbow Tables?",
        "A **Salt** is a unique cryptographically random string generated per user and stored inside the hash string itself. Even if 1,000 users share password `'123456'`, each gets a completely different hash—making precomputed **Rainbow Tables** useless."
      ),
      q(
        14,
        "How do `Argon2id`, `bcrypt`, and `scrypt` compare?",
        "**`Argon2id`** (PHC winner, OWASP #1 choice) is memory-hard (resists GPUs AND ASICs by requiring configurable RAM + CPU rounds). **`bcrypt`** is battle-tested everywhere (caps passwords at 72 bytes and defaults to cost factor 10–12). **`scrypt`** (`node:crypto.scrypt` built into Node!) is also memory-hard without external npm packages.",
        {
          headers: ["Algorithm", "Memory-Hard?", "Built into Node?", "Recommendation"],
          rows: [
            ["Argon2id", "Yes (configurable RAM)", "Via argon2 npm", "OWASP #1 first choice for new systems"],
            ["scrypt", "Yes", "Yes (node:crypto)", "Zero-dependency strong Node.js choice"],
            ["bcrypt", "Limited (4 KB)", "Via bcryptjs / bcrypt", "Widely supported; stay cost >= 12"],
          ],
        }
      ),
      q(
        15,
        "What is a Pepper in password security?",
        "Unlike a Salt (unique per user, stored alongside the hash in the DB), a **Pepper** is a single application-wide secret key stored outside the database (env/HSM) mixed via HMAC before hashing—so even a leaked SQL database dump alone cannot verify password guesses offline!"
      ),
      q(
        16,
        "Why must you ALWAYS use async `bcrypt.hash()` / `argon2.hash()`, never `*Sync()`?",
        "Strong password hashing deliberately takes ~100–300ms of CPU time! Calling `bcrypt.hashSync()` inside a Node route handler blocks the Event Loop for every other user on the server; async versions run inside `libuv` worker threads cleanly."
      ),
      q(
        17,
        "What is Timing Attack vulnerability during secret/token comparison (`timingSafeEqual`)?",
        "Standard `a === b` returns `false` immediately on the first mismatched byte—allowing attackers measuring microsecond response differences to guess secret tokens byte-by-byte! Always compare secrets, API keys, and reset token hashes with `crypto.timingSafeEqual()`."
      ),
      q(
        18,
        "How should Password Reset Tokens (`Forgot Password`) be stored in the database?",
        "Generate a random 32-byte token (`crypto.randomBytes(32).toString('hex')`), email the raw token to the user, and store ONLY its **SHA-256 hash** + short expiry (`15 min`) + `usedAt` in your DB—so even a DB read leak can't hijack active reset links!"
      ),
      q(
        19,
        "What happens with `bcrypt`'s 72-byte input limit?",
        "`bcrypt` silently truncates passwords longer than 72 bytes! If someone enters a 90-character passphrase, changing bytes 73–90 still matches! (`Argon2id` has no 72-byte truncation bug)."
      ),
      q(
        20,
        "Practice: Hash and verify passwords cleanly with Node's native `crypto.scrypt` + `timingSafeEqual`.",
        "Task: Implement zero-dependency `hashPassword(pw)` and `verifyPassword(pw, stored)` storing `salt:hash` cleanly.",
        `// Practice Solution:
import crypto from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(crypto.scrypt);

export async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = await scrypt(password, salt, 64);
  return salt + ":" + derived.toString("hex");
}

export async function verifyPassword(password, stored) {
  const [salt, hashHex] = stored.split(":");
  const derived = await scrypt(password, salt, 64);
  return crypto.timingSafeEqual(derived, Buffer.from(hashHex, "hex"));
}`
      ),
    ]
  ),
  makeTopic(
    3,
    "sessions-vs-jwt",
    "Stateful Sessions vs Stateless JWTs",
    "Intermediate",
    ["sessions", "jwt", "cookies", "stateless"],
    [
      q(
        21,
        "How does Stateful Session Authentication work?",
        "On login, the server generates an opaque random `sessionId`, saves `{ sessionId, userId, expiresAt }` in **Redis/PostgreSQL**, and sends ONLY the `sessionId` inside an `HttpOnly; Secure; SameSite=Lax` cookie. On every request, the server looks up `sessionId` in Redis—instant revocation (`DEL session:xyz`) works cleanly!"
      ),
      q(
        22,
        "How does Stateless JWT (JSON Web Token) Authentication work?",
        "On login, the server signs a JSON payload (`{ sub: userId, role, exp }`) using a secret (`HS256`) or private key (`RS256`). Any microservice verifies the signature mathematically without querying a database! Catch: **you cannot easily revoke an active stateless JWT before it expires**, which is why JWT access tokens stay short-lived (`5–15 min`)."
      ),
      q(
        23,
        "How do Sessions vs JWTs compare across security, scaling, and revocation?",
        "Choosing between Sessions + Redis and JWT + Refresh Rotation is a staple senior backend interview topic.",
        {
          headers: ["Feature", "Stateful Session (Cookie + Redis)", "Stateless JWT (Access Token)"],
          rows: [
            ["State Storage", "Session stored in Redis / DB", "No state on server (self-contained token)"],
            ["Instant Logout / Ban", "Easy (delete session key in Redis)", "Hard until short expiry (unless denylist check)"],
            ["Token Size on Wire", "Tiny (~32-byte random ID)", "Larger (Base64 JSON + signature)"],
            ["Mobile / Cross-Domain", "Needs token auth or cookie support", "Natural Authorization: Bearer header"],
            ["Microservices Verification", "Calls Redis or Auth service", "Verified locally with public key"],
          ],
        }
      ),
      q(
        24,
        "What are the three parts of a JWT (`header.payload.signature`)—and is the payload encrypted?",
        "A JWT has three dot-separated Base64Url strings: `Header` (`alg`, `typ`), `Payload` (`sub`, `iat`, `exp` claims), and cryptographic `Signature`. **CRITICAL:** The payload is **Base64Url ENCODED, NOT ENCRYPTED!** Anyone holding a JWT can `atob()` decode it—NEVER put passwords, SSNs, or secrets inside JWT claims!"
      ),
      q(
        25,
        "What is the difference between `HS256` (Symmetric) and `RS256` / `EdDSA` (Asymmetric) JWT signing?",
        "`HS256` uses ONE shared secret key to both sign and verify (simpler for single monolith backends). `RS256`/`EdDSA` signs with a **private key** kept exclusively on the Auth Service and lets API gateways/microservices verify with a public key (`JWKS` endpoint) without ever holding signing power!"
      ),
      q(
        26,
        "Where should Web Apps vs Mobile Apps store Auth Tokens safely?",
        "**Web browsers:** store Access/Refresh tokens (or Session ID) in **`HttpOnly; Secure; SameSite=Lax` cookies** (immune to XSS `document.cookie` theft!). **React Native / Mobile:** there is no browser DOM XSS—store tokens in OS hardware-backed encrypted storage (`expo-secure-store` / Keychain / Keystore), never plain `AsyncStorage`!"
      ),
      q(
        27,
        "Why must you NEVER trust `jwt.decode()` or `'alg': 'none'` attacks?",
        "`jwt.decode()` skips signature verification completely! Always call `jwt.verify(token, secret, { algorithms: ['HS256'] })` specifying explicit `algorithms` so an attacker cannot forge `{ alg: 'none' }` tokens or trick an `RS256` endpoint using the public key string as an `HS256` HMAC secret!"
      ),
      q(
        28,
        "How do you support 'Log out from all devices' even when using JWTs?",
        "Store a `tokenVersion` integer on the `users` table (or `invalidBefore` timestamp in Redis). Embed `ver` inside JWTs (`access + refresh`), and on 'Reset Password' or 'Log out everywhere', increment `tokenVersion` (`+ 1`) so all previously issued tokens immediately fail validation."
      ),
      q(
        29,
        "What is Session Fixation and how do you stop it?",
        "If an app reuses an unauthenticated guest `sessionId` cookie after the user logs in, an attacker who tricked the victim into starting with a known guest ID hijacks the logged-in session! Always regenerate a brand-new `sessionId` immediately upon successful login."
      ),
      q(
        30,
        "Practice: Sign and verify a short-lived `HS256` JWT cleanly and set secure cookie flags.",
        "Task: Issue a 15m JWT cookie configured securely (`httpOnly`, `secure` in prod, `sameSite: 'lax'`).",
        `// Practice Solution:
import jwt from "jsonwebtoken";

export function issueAccessCookie(res, user) {
  const token = jwt.sign(
    { sub: user.id, role: user.role },
    process.env.JWT_SECRET,
    { algorithm: "HS256", expiresIn: "15m" }
  );

  res.cookie("access_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 15 * 60 * 1000,
  });
}`
      ),
    ]
  ),
];

export interface SecurityFinding {
  id: string;
  name: string;
  status: 'secure' | 'warning' | 'missing' | 'detected';
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
  description: string;
  details: string;
  recommendation?: string;
  files?: string[];
}

export interface SecurityResult {
  score: number; // 0-100
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  findings: SecurityFinding[];
  summary: string;
}

export function analyzeSeecurity(files: Record<string, string>): SecurityResult {
  const allCode = Object.values(files).join('\n');
  const findings: SecurityFinding[] = [];

  // Check password hashing
  const hasBcrypt = /bcrypt|argon2|scrypt|pbkdf2/i.test(allCode);
  const hasPlainPassword = /password\s*=\s*['"][^'"]+['"]/i.test(allCode) && !/hash/i.test(allCode);
  findings.push({
    id: 'password-hashing',
    name: 'Password Hashing',
    status: hasBcrypt ? 'secure' : 'missing',
    severity: hasBcrypt ? 'info' : 'critical',
    description: hasBcrypt ? 'bcrypt/argon2 detected for password hashing' : 'No password hashing library found',
    details: hasBcrypt
      ? 'Passwords are properly hashed using a strong cryptographic function. Even if the database is breached, plain text passwords are not exposed.'
      : 'Passwords appear to be stored or compared without hashing. This is a critical security vulnerability — a database breach would expose all user passwords.',
    recommendation: hasBcrypt ? undefined : 'Install bcrypt or argon2 and hash passwords before storing them. Never store or compare plain text passwords.',
  });

  // JWT
  const hasJWT = /jsonwebtoken|jwt\.sign|jwt\.verify|JWT_SECRET/i.test(allCode);
  const hasJWTSecret = /JWT_SECRET|process\.env.*jwt/i.test(allCode);
  findings.push({
    id: 'jwt',
    name: 'JWT Token Authentication',
    status: hasJWT ? 'secure' : 'missing',
    severity: hasJWT ? 'info' : 'medium',
    description: hasJWT ? 'JWT authentication implemented' : 'JWT not detected',
    details: hasJWT
      ? `JWT tokens are used for authentication. ${hasJWTSecret ? 'Secret is stored as an environment variable (good practice).' : 'Ensure JWT_SECRET is stored in environment variables, never hard-coded.'}`
      : 'No JWT authentication found. If this app has user accounts, ensure authentication is properly implemented.',
    recommendation: hasJWT && !hasJWTSecret ? 'Move JWT secret to environment variables: process.env.JWT_SECRET' : undefined,
  });

  // CORS
  const hasCORS = /cors\(|CORS|Access-Control-Allow-Origin/i.test(allCode);
  const hasWildcardCORS = /origin:\s*['"]?\*/i.test(allCode) || /Access-Control-Allow-Origin:\s*\*/i.test(allCode);
  findings.push({
    id: 'cors',
    name: 'CORS Configuration',
    status: hasCORS ? (hasWildcardCORS ? 'warning' : 'secure') : 'missing',
    severity: hasWildcardCORS ? 'high' : hasCORS ? 'info' : 'medium',
    description: hasCORS ? (hasWildcardCORS ? 'CORS with wildcard origin (*) detected' : 'CORS properly configured') : 'CORS middleware not found',
    details: hasCORS
      ? hasWildcardCORS
        ? 'Wildcard CORS (origin: *) allows any domain to make requests to your API. This is acceptable for public APIs but dangerous for authenticated endpoints.'
        : 'CORS is configured with specific allowed origins, which is the recommended approach.'
      : 'No CORS configuration found. Browsers will block cross-origin requests by default, but this should be explicitly configured.',
    recommendation: hasWildcardCORS ? 'Replace wildcard with specific origins: cors({ origin: [\'https://yourdomain.com\'] })' : undefined,
  });

  // Helmet / Security Headers
  const hasHelmet = /helmet\(\)|helmet\.contentSecurityPolicy|X-Frame-Options/i.test(allCode);
  findings.push({
    id: 'security-headers',
    name: 'Security Headers (Helmet)',
    status: hasHelmet ? 'secure' : 'missing',
    severity: hasHelmet ? 'info' : 'medium',
    description: hasHelmet ? 'Security headers configured via Helmet.js' : 'Security headers not configured',
    details: hasHelmet
      ? 'Helmet.js sets important HTTP security headers: Content-Security-Policy, X-Frame-Options, X-XSS-Protection, etc. These protect against common attacks.'
      : 'No security headers middleware found. Without these headers, the app is vulnerable to clickjacking, XSS, and other browser-based attacks.',
    recommendation: hasHelmet ? undefined : 'Add Helmet.js: npm install helmet, then app.use(helmet())',
  });

  // Env variables for secrets
  const hasEnvVars = /process\.env\.|os\.environ\.|getenv\(/i.test(allCode);
  const hasHardcodedSecrets = /(?:password|secret|apikey|api_key)\s*[:=]\s*['"][^'"]{8,}['"]/i.test(allCode);
  findings.push({
    id: 'env-secrets',
    name: 'Secret Management',
    status: hasHardcodedSecrets ? 'warning' : hasEnvVars ? 'secure' : 'missing',
    severity: hasHardcodedSecrets ? 'critical' : 'info',
    description: hasHardcodedSecrets ? 'Potential hard-coded secrets detected' : hasEnvVars ? 'Environment variables used for secrets' : 'No secret management detected',
    details: hasHardcodedSecrets
      ? 'Possible hard-coded credentials detected. Hard-coded secrets in source code are exposed to anyone with repository access and get stored in git history permanently.'
      : hasEnvVars
        ? 'Secrets are loaded from environment variables, keeping them out of source code. This is the recommended approach.'
        : 'No environment variable usage detected. Ensure all sensitive values (DB passwords, API keys) are in environment variables.',
    recommendation: hasHardcodedSecrets ? 'Move all secrets to .env files or environment variables immediately. Add .env to .gitignore.' : undefined,
  });

  // Input validation
  const hasValidation = /joi\.|yup\.|zod\.|validator\.|express-validator|pydantic|@Valid|@NotNull|sanitize/i.test(allCode);
  findings.push({
    id: 'input-validation',
    name: 'Input Validation',
    status: hasValidation ? 'secure' : 'warning',
    severity: hasValidation ? 'info' : 'medium',
    description: hasValidation ? 'Input validation library detected' : 'No input validation library found',
    details: hasValidation
      ? 'The project uses a validation library to verify incoming data. This prevents malformed or malicious data from reaching business logic.'
      : 'No dedicated input validation library found. Without validation, the app may be vulnerable to injection attacks, unexpected data types, or crashes.',
    recommendation: hasValidation ? undefined : 'Add Zod (npm install zod) for TypeScript-first schema validation, or Joi for JavaScript.',
  });

  // Rate limiting
  const hasRateLimit = /rate-limit|rateLimit|throttle|RateLimiter|slowDown/i.test(allCode);
  findings.push({
    id: 'rate-limiting',
    name: 'Rate Limiting',
    status: hasRateLimit ? 'secure' : 'missing',
    severity: hasRateLimit ? 'info' : 'medium',
    description: hasRateLimit ? 'Rate limiting implemented' : 'No rate limiting detected',
    details: hasRateLimit
      ? 'Rate limiting protects the API from abuse, brute-force attacks, and denial-of-service by restricting the number of requests per IP/user.'
      : 'No rate limiting found. Without it, attackers can attempt thousands of login attempts per second or overwhelm the server with requests.',
    recommendation: hasRateLimit ? undefined : 'Add express-rate-limit: npm install express-rate-limit, apply to auth routes at minimum.',
  });

  // HTTPS / TLS
  const hasHTTPS = /https:\/\/|\.createServer|ssl|tls|https\.createServer/i.test(allCode);
  const hasHTTPSConfig = /HTTPS|SSL_CERT|TLS/i.test(Object.keys(files).join('\n') + allCode);
  findings.push({
    id: 'https',
    name: 'HTTPS / TLS Encryption',
    status: hasHTTPS || hasHTTPSConfig ? 'secure' : 'warning',
    severity: 'info',
    description: hasHTTPS ? 'HTTPS/TLS configuration detected' : 'HTTPS enforcement not detected in code',
    details: 'HTTPS encrypts all communication between client and server. Without it, all data (including passwords) travels as plain text and can be intercepted. Usually configured at infrastructure level (Nginx, load balancer) rather than in app code.',
    recommendation: 'Ensure HTTPS is enforced at the infrastructure level (Nginx/reverse proxy). Add HSTS headers via Helmet.',
  });

  // SQL injection check
  const hasSQLConcatenation = /["'`]\s*\+\s*\w+\s*\+\s*["'`].*(?:SELECT|INSERT|UPDATE|DELETE|WHERE)/i.test(allCode);
  if (hasSQLConcatenation) {
    findings.push({
      id: 'sql-injection',
      name: 'SQL Injection Risk',
      status: 'warning',
      severity: 'critical',
      description: 'Potential SQL injection vulnerability detected',
      details: 'String concatenation in SQL queries detected. This is a classic SQL injection vulnerability. An attacker can manipulate the query by injecting SQL code through user input.',
      recommendation: 'Always use parameterized queries or prepared statements. With raw SQL: db.query("SELECT * FROM users WHERE id = $1", [userId])',
    });
  }

  // Calculate score
  const criticalIssues = findings.filter(f => f.severity === 'critical' && f.status !== 'secure').length;
  const highIssues = findings.filter(f => f.severity === 'high' && f.status !== 'secure').length;
  const mediumIssues = findings.filter(f => f.severity === 'medium' && f.status !== 'secure').length;
  const secureCount = findings.filter(f => f.status === 'secure').length;

  let score = 100;
  score -= criticalIssues * 25;
  score -= highIssues * 15;
  score -= mediumIssues * 8;
  score = Math.max(0, Math.min(100, score));

  const grade: SecurityResult['grade'] = score >= 90 ? 'A' : score >= 75 ? 'B' : score >= 60 ? 'C' : score >= 40 ? 'D' : 'F';

  return {
    score,
    grade,
    findings,
    summary: `Security score: ${score}/100 (${grade}). ${secureCount} secure practices detected. ${criticalIssues} critical, ${highIssues} high, ${mediumIssues} medium severity issues.`,
  };
}

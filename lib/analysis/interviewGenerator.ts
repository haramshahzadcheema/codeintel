import type { TechStackResult } from './techStack';
import type { Concept } from './conceptDetector';
import type { SecurityResult } from './securityAnalyzer';

export interface InterviewQuestion {
  id: string;
  question: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  sampleAnswer: string;
  followUps: string[];
}

export interface InterviewResult {
  questions: InterviewQuestion[];
  topics: string[];
  studyGuide: Array<{ topic: string; priority: 'high' | 'medium' | 'low'; description: string }>;
}

// ── Universal questions asked in almost every interview ──
const UNIVERSAL_QUESTIONS: InterviewQuestion[] = [
  {
    id: 'project-overview',
    question: 'Can you walk me through the overall architecture of this project?',
    category: 'System Design',
    difficulty: 'intermediate',
    sampleAnswer: 'I would start by explaining the high-level architecture — what the system does, how the frontend and backend communicate, what database is used, and how the different modules interact. A good answer covers the request lifecycle: how a user action on the frontend triggers an API call, how the backend processes it, queries the database, and returns a response. I would also mention any key design decisions like why certain technologies were chosen.',
    followUps: ['How would you scale this architecture to handle 10x more traffic?', 'What would you change if you were starting from scratch?', 'How are different services communicating with each other?'],
  },
  {
    id: 'biggest-challenge',
    question: 'What was the most technically challenging part of building this project?',
    category: 'Project Experience',
    difficulty: 'beginner',
    sampleAnswer: 'A strong answer picks a specific technical problem — not a vague one. Examples: handling race conditions in concurrent requests, optimizing a slow database query from 2s to 50ms, implementing real-time features with WebSockets, or designing a scalable file upload system. Explain what made it hard, what you tried, what failed, and what ultimately worked. Interviewers want to see your problem-solving process.',
    followUps: ['How did you debug that issue?', 'What did you learn from it?', 'How would you prevent that problem in future projects?'],
  },
  {
    id: 'improvements',
    question: 'If you had more time, what would you improve or add to this project?',
    category: 'Project Experience',
    difficulty: 'beginner',
    sampleAnswer: 'Good answers show self-awareness and technical depth. Examples: adding comprehensive test coverage (unit + integration), implementing proper error monitoring (Sentry), adding pagination to avoid loading too much data at once, improving security hardening, adding caching for frequently accessed data, writing better API documentation, or refactoring tightly coupled components. Prioritize improvements by impact and explain why each matters.',
    followUps: ['How would you prioritize these improvements?', 'Which improvement would have the biggest impact on users?', 'Have you identified any technical debt?'],
  },
  {
    id: 'testing-strategy',
    question: 'How did you approach testing in this project? What types of tests did you write?',
    category: 'Testing',
    difficulty: 'intermediate',
    sampleAnswer: 'Testing pyramid: unit tests (fast, test individual functions in isolation), integration tests (test how modules work together, e.g. API + database), and end-to-end tests (simulate real user flows). Unit tests should make up the majority — they\'re fast and pinpoint bugs exactly. Integration tests catch issues between layers. E2E tests (Cypress/Playwright) are slow but verify the whole system works. Also mention what you would mock (external APIs, databases) and why.',
    followUps: ['How do you decide what to unit test vs integration test?', 'How do you test code that depends on external APIs?', 'What is test coverage and how much is enough?'],
  },
  {
    id: 'git-workflow',
    question: 'How did you manage version control and collaboration on this project?',
    category: 'Engineering Practices',
    difficulty: 'beginner',
    sampleAnswer: 'Describe your branching strategy: main/master for production, develop for integration, feature branches for new work (feature/user-auth), hotfix branches for urgent fixes. Explain commit message conventions (conventional commits: feat:, fix:, chore:), how you used pull requests for code review, and how you resolved merge conflicts. Mention any CI/CD pipelines that run tests automatically on every push.',
    followUps: ['What is the difference between merge and rebase?', 'How do you resolve a merge conflict?', 'What is a good commit message?'],
  },
  {
    id: 'error-handling',
    question: 'How does this project handle errors and what happens when something goes wrong?',
    category: 'Engineering Practices',
    difficulty: 'intermediate',
    sampleAnswer: 'Good error handling has multiple layers: (1) Input validation — reject bad data before it reaches business logic, (2) try/catch around database calls and external API requests, (3) Global error handler middleware that catches unhandled errors and returns consistent JSON error responses, (4) Logging errors with enough context to debug (user ID, request ID, stack trace), (5) Returning appropriate HTTP status codes (400 for client errors, 500 for server errors, 404 for not found). Never expose internal error details to clients.',
    followUps: ['What HTTP status codes do you use and when?', 'How do you log errors in production?', 'What is the difference between operational errors and programmer errors?'],
  },
  {
    id: 'performance',
    question: 'How did you think about performance when building this project?',
    category: 'Performance',
    difficulty: 'intermediate',
    sampleAnswer: 'Performance optimization should be data-driven — measure first, optimize second. Tools: browser DevTools for frontend, query analyzers for databases. Common optimizations: database indexing on frequently queried columns, pagination instead of loading all records, caching expensive computations (Redis), lazy loading components, image optimization, avoiding N+1 queries (use joins or eager loading), connection pooling for databases. Also mention that premature optimization is the root of all evil — optimize what actually matters.',
    followUps: ['How would you find a performance bottleneck?', 'What is lazy loading?', 'How do you optimize database queries?'],
  },
  {
    id: 'api-design',
    question: 'How did you design the API for this project? What conventions did you follow?',
    category: 'API Design',
    difficulty: 'intermediate',
    sampleAnswer: 'REST API design principles: (1) Resource-based URLs — /users/123 not /getUser?id=123, (2) HTTP verbs for actions — GET=read, POST=create, PUT=full update, PATCH=partial update, DELETE=remove, (3) Consistent response format — always return JSON with predictable structure, (4) Proper HTTP status codes, (5) Versioning — /api/v1/ to allow breaking changes without breaking existing clients, (6) Pagination for list endpoints, (7) Filtering and sorting via query params. Document the API with tools like Swagger/OpenAPI.',
    followUps: ['What is the difference between PUT and PATCH?', 'How do you version an API?', 'How would you handle breaking API changes?'],
  },
  {
    id: 'database-design',
    question: 'Walk me through the database design — how did you structure your data?',
    category: 'Database',
    difficulty: 'intermediate',
    sampleAnswer: 'Explain the main entities (tables/collections) and their relationships: one-to-many (one user has many posts), many-to-many (users and roles), one-to-one. Discuss normalization — splitting data to avoid duplication. Explain your indexing strategy — indexes on primary keys automatically, plus on columns frequently used in WHERE clauses, foreign keys, and columns used in ORDER BY. Mention any specific design decisions like using UUIDs vs auto-increment IDs, soft deletes (deleted_at) vs hard deletes, or denormalization for performance.',
    followUps: ['What is database normalization?', 'When would you denormalize data?', 'How do you handle database migrations?'],
  },
  {
    id: 'security-general',
    question: 'What security measures did you implement in this project?',
    category: 'Security',
    difficulty: 'intermediate',
    sampleAnswer: 'Security in layers: (1) Authentication — verify who the user is (JWT/sessions), (2) Authorization — verify what they can do (role-based access control), (3) Input validation — never trust user input, validate and sanitize everything, (4) Password security — bcrypt hashing, never store plain text, (5) HTTPS — encrypt data in transit, (6) Security headers — Helmet.js sets X-Frame-Options, Content-Security-Policy, HSTS, (7) Rate limiting — prevent brute force attacks, (8) CORS — restrict which origins can call your API, (9) Dependency security — regularly audit npm packages.',
    followUps: ['What is the difference between authentication and authorization?', 'What is CSRF and how do you prevent it?', 'What is XSS and how do you prevent it?'],
  },
  {
    id: 'deployment',
    question: 'How is this application deployed and what does the deployment process look like?',
    category: 'DevOps',
    difficulty: 'intermediate',
    sampleAnswer: 'Describe the deployment pipeline: code pushed to git → CI runs tests → if tests pass, build the application → deploy to staging for QA → deploy to production. Common platforms: Vercel/Netlify for frontend, Railway/Render/Heroku for backends, AWS/GCP/Azure for enterprise. Environment-specific configs via environment variables. Zero-downtime deployments using rolling updates or blue-green deployments. Rollback strategy if something goes wrong.',
    followUps: ['What is CI/CD?', 'What is a blue-green deployment?', 'How do you manage environment variables in production?'],
  },
  {
    id: 'scalability',
    question: 'If this application needed to handle 100x more users, what changes would you make?',
    category: 'System Design',
    difficulty: 'advanced',
    sampleAnswer: 'Scale in phases based on actual bottlenecks: (1) Vertical scaling first — upgrade server specs (quick wins), (2) Add caching layer (Redis) to reduce database load dramatically, (3) Horizontal scaling — run multiple app instances behind a load balancer, (4) Database optimization — read replicas for read-heavy workloads, connection pooling, query optimization, (5) CDN for static assets, (6) Async processing — move slow tasks (emails, reports) to background job queues, (7) Database sharding for extreme scale, (8) Microservices if specific components are bottlenecks. Always measure first — don\'t over-engineer before you need to.',
    followUps: ['What is horizontal vs vertical scaling?', 'What is a load balancer?', 'How do you prevent a single point of failure?'],
  },
  {
    id: 'code-review',
    question: 'What do you look for when reviewing someone else\'s code?',
    category: 'Engineering Practices',
    difficulty: 'intermediate',
    sampleAnswer: 'Code review checklist: (1) Correctness — does it actually solve the problem? Are edge cases handled? (2) Security — any SQL injection, XSS, exposed secrets, missing auth checks? (3) Performance — any obvious N+1 queries, missing indexes, unnecessary loops? (4) Readability — can you understand it without comments? Are variable names clear? (5) Tests — are new features tested? Do tests actually test meaningful behavior? (6) Error handling — are all errors handled gracefully? (7) DRY principle — is logic duplicated unnecessarily? (8) Consistency — does it follow existing code conventions?',
    followUps: ['How do you give constructive feedback in code reviews?', 'What would make you block a PR from merging?', 'How do you handle disagreements in code reviews?'],
  },
  {
    id: 'debugging',
    question: 'Walk me through how you would debug a bug that only appears in production.',
    category: 'Engineering Practices',
    difficulty: 'advanced',
    sampleAnswer: 'Production debugging process: (1) Check logs immediately — what errors appear around the time the bug started? (2) Check error monitoring (Sentry) for stack traces, (3) Check metrics — did CPU, memory, response time, or error rate spike? (4) Try to reproduce locally — check if it\'s related to specific data, user, or environment, (5) Check recent deployments — did a recent change cause it? (6) Add temporary logging to narrow down the issue, (7) Never debug on live production traffic — use feature flags or canary deployments. For intermittent bugs: add detailed logging, use distributed tracing.',
    followUps: ['What tools do you use for debugging?', 'What is a stack trace and how do you read one?', 'How do you debug async code?'],
  },
  {
    id: 'solid-principles',
    question: 'What software design principles did you apply when building this project?',
    category: 'Software Design',
    difficulty: 'intermediate',
    sampleAnswer: 'SOLID principles: (S) Single Responsibility — each class/function does one thing, (O) Open/Closed — open for extension, closed for modification, (L) Liskov Substitution — subclasses should be substitutable for parent classes, (I) Interface Segregation — don\'t force classes to implement interfaces they don\'t need, (D) Dependency Inversion — depend on abstractions not concrete implementations. Also: DRY (Don\'t Repeat Yourself), KISS (Keep It Simple), YAGNI (You Ain\'t Gonna Need It). The goal is code that is easy to change, test, and understand.',
    followUps: ['What is the Single Responsibility Principle with an example?', 'What is dependency injection?', 'What is the difference between composition and inheritance?'],
  },
  {
    id: 'monolith-vs-microservices',
    question: 'Would you build this as a monolith or microservices? Why?',
    category: 'System Design',
    difficulty: 'advanced',
    sampleAnswer: 'Start with a monolith unless you have a very good reason not to. Monoliths are simpler to develop, test, deploy, and debug — everything is in one place. Microservices add enormous operational complexity: distributed transactions, network latency between services, service discovery, distributed tracing, independent deployments. Only move to microservices when specific parts of your monolith need to scale independently, when different parts need different tech stacks, or when you have separate teams that need to work independently. Most startups should start monolithic and extract services only when they hit specific scaling problems.',
    followUps: ['What problems do microservices solve?', 'What is a service mesh?', 'How do microservices communicate with each other?'],
  },
  {
    id: 'data-structures',
    question: 'Which data structures did you use in this project and why?',
    category: 'Computer Science',
    difficulty: 'intermediate',
    sampleAnswer: 'Common choices: Arrays/Lists for ordered collections of items, HashMaps/Objects for O(1) key-value lookups (caching, grouping), Sets for unique values and O(1) membership checks, Queues for job processing (FIFO), Trees for hierarchical data (file systems, categories). Database choice is also a data structure decision: SQL for structured relational data with ACID guarantees, NoSQL (MongoDB) for flexible schemas and horizontal scaling, Redis for in-memory key-value with TTL. Always choose based on access patterns — how will the data be read and written?',
    followUps: ['What is the time complexity of a HashMap lookup?', 'When would you use a Set over an Array?', 'What is Big O notation?'],
  },
  {
    id: 'third-party-apis',
    question: 'How do you handle failures when calling external/third-party APIs?',
    category: 'Engineering Practices',
    difficulty: 'intermediate',
    sampleAnswer: 'External APIs will fail — design for it: (1) Timeouts — always set a timeout, never wait forever, (2) Retry logic — retry with exponential backoff for transient failures (network blips), (3) Circuit breaker pattern — if an API fails repeatedly, stop calling it for a period to avoid cascading failures, (4) Fallbacks — have a degraded mode when the API is down (cached data, default values), (5) Idempotency — make sure retrying a request doesn\'t create duplicate actions, (6) Async processing — for non-critical API calls, use background jobs so failures don\'t block the user.',
    followUps: ['What is exponential backoff?', 'What is the circuit breaker pattern?', 'How do you make API calls idempotent?'],
  },
  {
    id: 'env-management',
    question: 'How do you manage configuration and environment variables across different environments?',
    category: 'DevOps',
    difficulty: 'beginner',
    sampleAnswer: 'Never hardcode configuration — use environment variables for anything that changes between environments (dev/staging/production): database URLs, API keys, feature flags, port numbers. Use .env files locally (never commit to git — add to .gitignore). Provide a .env.example file with all required variables and dummy values so new developers know what to configure. In production, set environment variables via your hosting platform (Vercel dashboard, Docker secrets, AWS Parameter Store). Use a validation library (Zod) to validate all env vars at startup and fail fast if required ones are missing.',
    followUps: ['What should never be in environment variables?', 'How do you handle secrets in CI/CD pipelines?', 'What is the 12-factor app methodology?'],
  },
  {
    id: 'pair-programming',
    question: 'Have you ever pair programmed or done mob programming? How was the experience?',
    category: 'Teamwork',
    difficulty: 'beginner',
    sampleAnswer: 'Pair programming involves two developers working together at one workstation — one drives (writes code), one navigates (reviews, thinks ahead). Benefits: catches bugs in real time, spreads knowledge, produces higher quality code, great for onboarding. Challenges: can be mentally exhausting, scheduling two people together, feels slower in the short term (but faster long-term due to fewer bugs). Best for: complex problems, knowledge transfer, onboarding new team members. Not necessary for all tasks — simple, well-understood work is often better done solo.',
    followUps: ['When is pair programming most valuable?', 'How do you give feedback to a pair partner?', 'What is mob programming?'],
  },
];

// ── Concept-specific questions ────────────────────────────
const CONCEPT_QUESTIONS: Record<string, InterviewQuestion[]> = {
  jwt: [
    {
      id: 'jwt-basics',
      question: 'How does JWT authentication work and what are its security implications?',
      category: 'Authentication',
      difficulty: 'intermediate',
      sampleAnswer: 'JWT (JSON Web Token) has three parts: Header (algorithm), Payload (claims/data), Signature (cryptographic proof). When user logs in, server creates a token, signs it with a secret key, and sends it to the client. Client stores it (localStorage or httpOnly cookie) and sends it in Authorization header with every request. Server verifies the signature without hitting the database. Security implications: (1) Tokens can\'t be invalidated before expiry — use short expiry + refresh tokens, (2) Payload is base64 encoded, NOT encrypted — don\'t store sensitive data in it, (3) Secret key must be strong and kept secret, (4) Use httpOnly cookies to prevent XSS token theft.',
      followUps: ['What is the difference between access tokens and refresh tokens?', 'How do you invalidate a JWT before it expires?', 'What is the difference between JWT and session-based auth?'],
    },
    {
      id: 'jwt-vs-session',
      question: 'What are the tradeoffs between JWT and session-based authentication?',
      category: 'Authentication',
      difficulty: 'intermediate',
      sampleAnswer: 'Sessions: stored server-side in database/Redis, can be invalidated instantly, stateful — works great for single-server apps, scales less well horizontally (need shared session store). JWT: stateless — server stores nothing, scales horizontally perfectly (any server can verify any token), but cannot be invalidated before expiry without extra infrastructure (token blacklist), payload travels with every request (slightly larger). Choose sessions for apps that need instant logout/revocation. Choose JWT for distributed systems, microservices, or mobile apps.',
      followUps: ['How would you implement "logout all devices" with JWT?', 'What is token blacklisting?', 'Where should you store JWTs on the client?'],
    },
    {
      id: 'jwt-refresh',
      question: 'Explain the refresh token pattern. Why is it needed?',
      category: 'Authentication',
      difficulty: 'advanced',
      sampleAnswer: 'Short-lived access tokens (15 min) reduce risk — if stolen, they expire quickly. But users can\'t re-login every 15 minutes. Solution: refresh tokens. Access token (15min expiry) used for API calls. Refresh token (7-30 days) stored in httpOnly cookie, used only to get new access tokens. When access token expires, client sends refresh token to /auth/refresh endpoint, gets new access token. Refresh tokens can be rotated (issue new one each use) and revoked in database for logout. This gives security of short-lived tokens + UX of staying logged in.',
      followUps: ['What is refresh token rotation?', 'How do you implement silent token refresh?', 'What happens if a refresh token is stolen?'],
    },
  ],
  bcrypt: [
    {
      id: 'bcrypt-why',
      question: 'Why do we use bcrypt for passwords? Why not MD5 or SHA-256?',
      category: 'Security',
      difficulty: 'intermediate',
      sampleAnswer: 'MD5 and SHA-256 are designed to be FAST — a modern GPU can compute billions per second, making brute-force practical. bcrypt is intentionally SLOW — its work factor (cost parameter) makes each hash computation take ~100ms. Doubling the cost makes attacks twice as hard while barely affecting legitimate users. bcrypt also generates a unique random salt per password, preventing rainbow table attacks (pre-computed hash lookup tables). As hardware improves, increase the work factor. Argon2 is the modern recommended alternative — it also uses memory-hard computation to resist GPU attacks.',
      followUps: ['What is a salt in cryptography?', 'What work factor should you use for bcrypt?', 'What is the difference between hashing and encryption?'],
    },
    {
      id: 'bcrypt-implementation',
      question: 'Walk me through the password registration and login flow with bcrypt.',
      category: 'Security',
      difficulty: 'beginner',
      sampleAnswer: 'Registration: (1) Receive password from user, (2) Validate it meets requirements (length, complexity), (3) bcrypt.hash(password, saltRounds) — generates unique salt + hashes in one call, (4) Store the hash in database (not the original password). Login: (1) Receive email + password, (2) Query database for user by email, (3) If user not found, return generic "Invalid credentials" — don\'t reveal whether email exists, (4) bcrypt.compare(inputPassword, storedHash) — returns true/false, (5) If true, create session/JWT. Never log passwords. Use constant-time comparison to prevent timing attacks.',
      followUps: ['Why should you return the same error for wrong email and wrong password?', 'What is a timing attack?', 'How do you handle password reset securely?'],
    },
  ],
  'rest-api': [
    {
      id: 'rest-principles',
      question: 'What are the core principles of REST? Give examples of good vs bad REST design.',
      category: 'API Design',
      difficulty: 'beginner',
      sampleAnswer: 'REST principles: (1) Stateless — each request contains all needed info, no server-side session, (2) Resource-based URLs — nouns not verbs, (3) HTTP verbs for actions. Bad: GET /getUser, POST /deleteUser. Good: GET /users/123, DELETE /users/123. Bad: POST /users/123/deactivate. Good: PATCH /users/123 with body {active: false}. Consistent response format: always return JSON with status, data, error fields. Use nested resources for relationships: GET /posts/123/comments. Return proper status codes: 200 OK, 201 Created, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 500 Server Error.',
      followUps: ['What is HATEOAS?', 'How do you handle pagination in REST APIs?', 'What is idempotency and which HTTP methods are idempotent?'],
    },
    {
      id: 'rest-vs-graphql',
      question: 'When would you choose GraphQL over REST?',
      category: 'API Design',
      difficulty: 'advanced',
      sampleAnswer: 'GraphQL solves specific REST problems: (1) Over-fetching — REST returns all fields; GraphQL lets clients request only what they need, (2) Under-fetching — REST might require multiple requests; GraphQL gets everything in one query, (3) Rapid frontend iteration — frontend can request new data shapes without backend changes. REST is better for: simple CRUD apps, public APIs (easier to cache, document, consume), file uploads, streaming. GraphQL shines when: multiple clients (web, mobile) need different data shapes, data is deeply nested and relational, or when frontend teams iterate faster than backend. Both can coexist.',
      followUps: ['What is the N+1 problem in GraphQL?', 'What are GraphQL subscriptions?', 'What is schema-first vs code-first GraphQL?'],
    },
  ],
  orm: [
    {
      id: 'orm-tradeoffs',
      question: 'What are the tradeoffs of using an ORM vs raw SQL?',
      category: 'Database',
      difficulty: 'intermediate',
      sampleAnswer: 'ORM advantages: type safety (TypeScript types match DB schema), prevents SQL injection automatically, easier migrations, database portability, less boilerplate. ORM disadvantages: can generate inefficient queries (especially for complex joins), abstraction hides what\'s actually happening, N+1 query problem (loading relations one by one), learning curve for the ORM itself, hard to use advanced DB features. Best practice: use ORM for 90% of simple CRUD, drop to raw SQL for complex analytics queries or performance-critical paths. Always check what SQL the ORM is generating with query logging enabled.',
      followUps: ['What is the N+1 query problem? Show an example.', 'How does Prisma handle migrations?', 'When would you use a raw SQL query despite having an ORM?'],
    },
    {
      id: 'n-plus-one',
      question: 'Explain the N+1 query problem and how to fix it.',
      category: 'Database',
      difficulty: 'intermediate',
      sampleAnswer: 'N+1 problem: you fetch N records, then for each record you make 1 more database query. Example: fetch 100 posts (1 query), then for each post fetch its author (100 queries) = 101 queries total. Fix with eager loading: include/join the related data in the original query. In Prisma: findMany({ include: { author: true } }) — 1 query with a JOIN instead of 101. In SQL: SELECT posts.*, users.name FROM posts JOIN users ON posts.user_id = users.id. With DataLoader pattern: batch and cache multiple requests in a single query. Always check your query count in development using query logging.',
      followUps: ['How do you detect N+1 queries in production?', 'What is eager loading vs lazy loading in ORMs?', 'What is the DataLoader pattern?'],
    },
  ],
  async: [
    {
      id: 'event-loop',
      question: 'Explain the JavaScript event loop. Why can Node.js handle thousands of concurrent connections with a single thread?',
      category: 'JavaScript/Node.js',
      difficulty: 'intermediate',
      sampleAnswer: 'JavaScript is single-threaded — one thing runs at a time. The event loop manages async operations: when you call setTimeout, fetch(), or fs.readFile(), Node.js delegates to the OS/thread pool and doesn\'t wait. When the operation completes, a callback is added to the event queue. The event loop constantly checks: is the call stack empty? If yes, take the next item from the queue and execute it. This is why Node.js can handle 10,000 concurrent connections — it\'s not blocking on each one, just registering callbacks. The bottleneck is CPU-bound work (heavy computation), not I/O.',
      followUps: ['What is the difference between microtasks and macrotasks?', 'What happens if you block the event loop?', 'What is libuv?'],
    },
    {
      id: 'promises-async-await',
      question: 'What is the difference between callbacks, Promises, and async/await?',
      category: 'JavaScript/Node.js',
      difficulty: 'beginner',
      sampleAnswer: 'Callbacks: oldest pattern, function passed as argument, called when async operation completes. Problem: callback hell — deeply nested callbacks for sequential operations. Promises: object representing eventual completion/failure. .then() for success, .catch() for errors. Chainable — solves callback hell. Promise.all() for parallel execution. async/await: syntactic sugar over Promises. Makes async code look synchronous. async function always returns a Promise. await pauses execution until Promise resolves. Use try/catch for error handling. All three do the same thing — async/await is the most readable. Common mistake: forgetting to await, causing race conditions.',
      followUps: ['What does Promise.all() do vs Promise.allSettled()?', 'What happens if you forget to await a Promise?', 'How do you run multiple async operations in parallel?'],
    },
    {
      id: 'concurrency-patterns',
      question: 'How do you handle multiple async operations? When would you use Promise.all vs sequential awaits?',
      category: 'JavaScript/Node.js',
      difficulty: 'intermediate',
      sampleAnswer: 'Sequential (one after another): use when operations depend on each other\'s results, or when you need to limit concurrent requests. const a = await fetchA(); const b = await fetchB(a.id). Parallel (all at once): use when operations are independent. const [a, b, c] = await Promise.all([fetchA(), fetchB(), fetchC()]). This is 3x faster if each takes 1 second — total 1s instead of 3s. Promise.allSettled() when you want all results even if some fail. Promise.race() for timeout patterns. Common mistake: using sequential await in a loop — use Promise.all(items.map(item => process(item))) instead.',
      followUps: ['What is the difference between Promise.all and Promise.allSettled?', 'How do you implement a timeout for a Promise?', 'What is Promise.race used for?'],
    },
  ],
  caching: [
    {
      id: 'caching-strategies',
      question: 'What caching strategies exist and when do you use each?',
      category: 'Performance',
      difficulty: 'intermediate',
      sampleAnswer: 'Cache-aside (lazy loading): application checks cache first, on miss fetches from DB and stores in cache. Most common. Write-through: write to cache and DB simultaneously — cache always up to date, but write latency increases. Write-behind: write to cache, then async to DB — fast writes but risk of data loss. Read-through: cache sits in front of DB, handles its own misses. What to cache: expensive DB queries, external API responses, computed results, session data. What NOT to cache: user-specific sensitive data (unless properly isolated), frequently changing data, things cheaper to compute than look up. Key decisions: TTL (expiry time), eviction policy (LRU most common), cache invalidation strategy.',
      followUps: ['What is cache stampede / thundering herd? How do you prevent it?', 'What is LRU eviction?', 'How do you invalidate cache when data changes?'],
    },
    {
      id: 'cache-invalidation',
      question: 'Cache invalidation is called one of the hardest problems in computer science. Why?',
      category: 'Performance',
      difficulty: 'advanced',
      sampleAnswer: 'The challenge: when do you remove or update cached data? Too aggressive = cache is useless (always miss). Too conservative = serve stale data. Strategies: (1) TTL-based — data expires after N seconds, simple but may serve stale data up to TTL, (2) Event-based — when data changes in DB, delete/update cache (requires tight coupling), (3) Cache versioning — change cache key when data changes (user:123:v2 instead of user:123), (4) Write-through — update cache on every write (consistent but slower writes). The "hardest problem" part: distributed systems where multiple servers have their own caches, consistency across nodes when data changes is genuinely hard to get right.',
      followUps: ['What is a cache key? How do you design good cache keys?', 'How do you handle cache invalidation across multiple servers?', 'What is stale-while-revalidate?'],
    },
  ],
  cors: [
    {
      id: 'cors-explanation',
      question: 'What is CORS and why does it exist? How does it work?',
      category: 'Security',
      difficulty: 'beginner',
      sampleAnswer: 'CORS (Cross-Origin Resource Sharing) is a browser security feature. Same-origin policy prevents JavaScript on website A from making requests to API on website B — this protects users from malicious sites making requests using their credentials. CORS lets servers explicitly allow certain origins. Browser sends preflight OPTIONS request asking "can origin A call this endpoint?". Server responds with Access-Control-Allow-Origin header. If allowed, browser sends the actual request. CORS only applies to browser requests — server-to-server calls are not restricted. Wildcard (*) allows all origins — fine for public APIs but dangerous for authenticated endpoints.',
      followUps: ['Why does CORS not apply to server-to-server requests?', 'What is a preflight request?', 'Why is Access-Control-Allow-Origin: * dangerous for authenticated endpoints?'],
    },
  ],
  websocket: [
    {
      id: 'websocket-vs-http',
      question: 'When would you use WebSockets instead of regular HTTP requests?',
      category: 'Architecture',
      difficulty: 'intermediate',
      sampleAnswer: 'HTTP is request-response: client asks, server answers. WebSockets create a persistent bi-directional connection — either side can send messages at any time. Use WebSockets for: real-time chat, live notifications, collaborative editing (Google Docs), live dashboards/stock prices, multiplayer games, live sports scores. For most use cases, HTTP polling or Server-Sent Events (SSE) are simpler alternatives. SSE is one-directional (server → client) but simpler than WebSockets — good for notifications and live feeds. Long polling is a fallback for environments that don\'t support WebSockets. Socket.io abstracts all of this and auto-falls back.',
      followUps: ['What is Server-Sent Events (SSE)?', 'How do WebSockets handle reconnection?', 'How do you scale WebSocket connections across multiple servers?'],
    },
  ],
  docker: [
    {
      id: 'docker-basics',
      question: 'What problems does Docker solve and how does containerization work?',
      category: 'DevOps',
      difficulty: 'beginner',
      sampleAnswer: 'Docker solves the "works on my machine" problem. A container packages your application + all its dependencies (runtime, libraries, config) into an isolated unit that runs identically everywhere. vs Virtual Machines: VMs virtualize hardware and run a full OS — heavy (GBs, minutes to start). Containers share the host OS kernel — lightweight (MBs, seconds to start). Key concepts: Image (blueprint/template, built from Dockerfile), Container (running instance of an image), Registry (Docker Hub stores images). Dockerfile: FROM (base image), RUN (install deps), COPY (add files), EXPOSE (port), CMD (start command). Docker Compose orchestrates multi-container apps (app + database + Redis together).',
      followUps: ['What is the difference between a Docker image and a container?', 'What is a multi-stage Docker build?', 'How do you handle data persistence in Docker containers?'],
    },
  ],
  rag: [
    {
      id: 'rag-explanation',
      question: 'Explain RAG (Retrieval Augmented Generation). Why is it needed?',
      category: 'AI/ML',
      difficulty: 'intermediate',
      sampleAnswer: 'LLMs have two problems: (1) Knowledge cutoff — they don\'t know recent information, (2) Hallucination — they confidently make up facts they don\'t know. RAG solves both: when user asks a question, first search a vector database for relevant documents, then inject those documents as context into the LLM prompt. The model now generates answers grounded in real retrieved data. Pipeline: (1) Ingestion — chunk documents, generate embeddings (numerical representations), store in vector DB, (2) Retrieval — embed user query, find most similar chunks via cosine similarity, (3) Generation — send retrieved chunks + question to LLM, get grounded answer. Used for: customer support bots, document Q&A, knowledge bases.',
      followUps: ['What is an embedding?', 'What is cosine similarity?', 'What vector databases exist and how do they differ?'],
    },
  ],
};

// ── Framework-specific questions ─────────────────────────
const FRAMEWORK_QUESTIONS: Record<string, InterviewQuestion[]> = {
  'React': [
    {
      id: 'react-rendering',
      question: 'How does React\'s rendering and reconciliation work?',
      category: 'React',
      difficulty: 'intermediate',
      sampleAnswer: 'React maintains a Virtual DOM — a lightweight JavaScript representation of the real DOM. When state changes, React creates a new Virtual DOM tree and diffs it against the previous one (reconciliation). Only the actual differences are applied to the real DOM (minimal DOM mutations = fast). Key: React batches state updates and re-renders efficiently. React Fiber (React 16+) made reconciliation interruptible — it can pause rendering to handle high-priority updates (user input) and resume lower-priority ones. useState triggers re-render of the component and its children. useMemo and useCallback prevent unnecessary re-renders of child components.',
      followUps: ['What is the difference between state and props?', 'When should you use useMemo vs useCallback?', 'What is React.memo?'],
    },
    {
      id: 'react-hooks',
      question: 'Explain useState, useEffect, useContext, and useMemo. When do you use each?',
      category: 'React',
      difficulty: 'beginner',
      sampleAnswer: 'useState: local component state that triggers re-renders when changed. useEffect: side effects after render — data fetching, subscriptions, DOM mutations. Return cleanup function to prevent memory leaks. Dependency array controls when it runs: [] = once on mount, [value] = when value changes, no array = every render. useContext: access shared state without prop drilling — pair with createContext and Provider. useMemo: cache expensive computed values, only recompute when dependencies change. useCallback: cache function reference, prevents child re-renders when passing callbacks as props. Rule of hooks: only call at top level, never in conditionals or loops.',
      followUps: ['What happens if you don\'t include a dependency in useEffect\'s array?', 'When does useEffect cleanup run?', 'What is the difference between useRef and useState?'],
    },
    {
      id: 'react-performance',
      question: 'How do you optimize React application performance?',
      category: 'React',
      difficulty: 'advanced',
      sampleAnswer: 'Profile first with React DevTools Profiler — find actual bottlenecks. Optimization techniques: (1) React.memo — prevent re-renders of components when props haven\'t changed, (2) useMemo — cache expensive calculations, (3) useCallback — stable function references for child components, (4) Virtualization — only render visible items in long lists (react-virtual, react-window), (5) Code splitting with React.lazy and Suspense — load components only when needed, (6) Avoid anonymous functions in JSX (they create new references each render), (7) Key prop correctness — never use array index as key for dynamic lists, (8) State colocation — keep state close to where it\'s used.',
      followUps: ['What is code splitting?', 'What is React Suspense?', 'What is the key prop and why is using array index as key bad?'],
    },
  ],
  'Next.js': [
    {
      id: 'nextjs-rendering',
      question: 'What are the different rendering strategies in Next.js and when do you use each?',
      category: 'Next.js',
      difficulty: 'intermediate',
      sampleAnswer: 'SSG (Static Site Generation): HTML generated at build time — fastest, great for blogs/docs that don\'t change often, can be served from CDN. SSR (Server-Side Rendering): HTML generated on each request — always fresh data, good for personalized pages, slightly slower. ISR (Incremental Static Regeneration): generated at build time but regenerated in background after a period — best of both worlds for semi-dynamic content. CSR (Client-Side Rendering): empty HTML, JavaScript fetches data in browser — good for highly interactive dashboards, not great for SEO. App Router uses React Server Components by default — components render on server, send HTML + minimal JS to client, great for performance.',
      followUps: ['What are React Server Components?', 'What is streaming in Next.js?', 'How does Next.js handle SEO?'],
    },
    {
      id: 'nextjs-server-components',
      question: 'What is the difference between Server Components and Client Components in Next.js App Router?',
      category: 'Next.js',
      difficulty: 'intermediate',
      sampleAnswer: 'Server Components (default in App Router): render on server, can directly access databases and APIs without exposing credentials, never send component code to browser — great for performance. Cannot: use useState, useEffect, event handlers, browser APIs. Client Components (\'use client\' directive): render in browser, can use hooks and interactivity, but code is sent to client. Pattern: make as much as possible Server Components (layout, data fetching, static content), sprinkle Client Components only for interactive parts (buttons, forms, modals). Server Components can import Client Components but not vice versa. Data fetching directly in Server Components eliminates API route roundtrips.',
      followUps: ['Can Server Components use cookies?', 'What is the "use server" directive?', 'How do you pass data from Server to Client Components?'],
    },
  ],
  'Express.js': [
    {
      id: 'express-middleware',
      question: 'How does Express middleware work? Write a custom middleware example.',
      category: 'Node.js/Express',
      difficulty: 'intermediate',
      sampleAnswer: 'Express middleware is a function with (req, res, next) parameters that runs in a pipeline before your route handler. Call next() to pass to the next middleware, or send a response to short-circuit. Example auth middleware: function authenticate(req, res, next) { const token = req.headers.authorization?.split(" ")[1]; if (!token) return res.status(401).json({ error: "No token" }); try { req.user = jwt.verify(token, SECRET); next(); } catch { res.status(401).json({ error: "Invalid token" }); } }. Apply globally: app.use(middleware), or per-route: router.get("/protected", authenticate, handler). Order matters — middleware runs in the order it\'s registered.',
      followUps: ['What is error-handling middleware in Express?', 'What is the difference between app.use() and app.get()?', 'How do you apply middleware to specific routes only?'],
    },
  ],
  'FastAPI': [
    {
      id: 'fastapi-features',
      question: 'What makes FastAPI different from Flask? Why would you choose it?',
      category: 'Python/FastAPI',
      difficulty: 'intermediate',
      sampleAnswer: 'FastAPI advantages over Flask: (1) Async-native — built on Starlette with full async/await support for high concurrency, (2) Automatic OpenAPI docs — Swagger UI generated from your code for free, (3) Type hints + Pydantic validation — request/response bodies automatically validated and documented from Python type hints, (4) Performance — one of the fastest Python frameworks (comparable to Node.js). Flask is simpler to start with, has a larger ecosystem, more flexibility (but more manual work). Choose FastAPI for APIs requiring high performance, automatic validation, or when you want auto-generated documentation. FastAPI\'s dependency injection system is elegant for auth and database sessions.',
      followUps: ['What is Pydantic and how does FastAPI use it?', 'How does FastAPI handle async operations?', 'What is dependency injection in FastAPI?'],
    },
  ],
  'Django': [
    {
      id: 'django-architecture',
      question: 'Explain Django\'s MTV architecture and how a request flows through it.',
      category: 'Python/Django',
      difficulty: 'beginner',
      sampleAnswer: 'Django\'s MTV: Model (database layer — ORM models map to DB tables), Template (HTML templates with Django template language), View (business logic — processes requests, queries models, returns responses). Request flow: URL resolver matches URL to view function → View queries Model → renders Template with data → returns HttpResponse. Django ORM generates SQL from Python — Model.objects.filter(active=True). Django admin is auto-generated from models. Django REST Framework (DRF) adds Serializers (model → JSON) for building APIs. Key Django features: migrations, authentication system, admin, form validation, ORM, caching framework.',
      followUps: ['What is a Django migration?', 'What is a Django serializer?', 'How does Django handle user authentication?'],
    },
  ],
};

// ── Database-specific questions ───────────────────────────
const DATABASE_QUESTIONS: Record<string, InterviewQuestion[]> = {
  'PostgreSQL': [
    {
      id: 'postgres-indexing',
      question: 'How do database indexes work and when should you add one?',
      category: 'Database',
      difficulty: 'intermediate',
      sampleAnswer: 'An index is a separate data structure (usually B-tree) that stores a sorted copy of a column\'s values with pointers to the full rows. Instead of scanning every row (O(n)), the database can binary search the index (O(log n)). Add indexes on: primary keys (automatic), foreign keys (always), columns in WHERE clauses of slow queries, columns in JOIN conditions, columns in ORDER BY for sorted queries. Don\'t over-index: each index slows down INSERT/UPDATE/DELETE (must update the index too), and indexes use storage. Use EXPLAIN ANALYZE to see if queries use indexes. Composite indexes (multiple columns) have specific rules — column order matters.',
      followUps: ['What is a composite index and what is the "left-prefix rule"?', 'What is EXPLAIN ANALYZE?', 'What is the difference between a clustered and non-clustered index?'],
    },
  ],
  'MongoDB': [
    {
      id: 'mongo-vs-sql',
      question: 'When would you choose MongoDB over PostgreSQL?',
      category: 'Database',
      difficulty: 'intermediate',
      sampleAnswer: 'MongoDB (NoSQL document store) is good for: flexible/evolving schemas (fields vary per document), hierarchical/nested data that fits naturally as JSON, horizontal scaling requirements, rapid prototyping. PostgreSQL (SQL) is good for: structured relational data with clear relationships, ACID transactions, complex queries and aggregations, data integrity constraints. The old "web scale" argument for NoSQL is mostly marketing — PostgreSQL scales very well for most applications. Choose based on data shape: if your data looks like nested JSON objects, MongoDB. If it has clear entities and relationships, PostgreSQL. Both support indexing, both can handle high loads. Never choose a database based on hype.',
      followUps: ['What is the CAP theorem?', 'What does ACID stand for?', 'Can MongoDB do transactions?'],
    },
  ],
  'Redis': [
    {
      id: 'redis-use-cases',
      question: 'What are the different use cases for Redis beyond simple caching?',
      category: 'Database',
      difficulty: 'intermediate',
      sampleAnswer: 'Redis is an in-memory data structure store. Use cases: (1) Caching — most common, TTL-based expiry, (2) Session storage — fast user session lookup, (3) Rate limiting — increment counters with expiry (INCR + EXPIRE), (4) Job queues — lists as queues (LPUSH/BRPOP), (5) Pub/Sub messaging — real-time events between services, (6) Leaderboards — sorted sets for rankings (ZADD/ZRANGE), (7) Distributed locks — prevent race conditions across servers (SET NX EX), (8) Real-time analytics — HyperLogLog for unique counts, (9) Full-text search with RediSearch module. Redis Sentinel for HA, Redis Cluster for horizontal sharding.',
      followUps: ['How do you implement rate limiting with Redis?', 'What is Redis Pub/Sub?', 'How does Redis handle persistence?'],
    },
  ],
  'Prisma ORM': [
    {
      id: 'prisma-workflow',
      question: 'Walk me through the Prisma development workflow — schema, migrations, and queries.',
      category: 'Database',
      difficulty: 'beginner',
      sampleAnswer: 'Prisma workflow: (1) Define schema in schema.prisma — datasource (DB connection), generator (client), models (tables). (2) npx prisma migrate dev — generates SQL migration from schema diff, applies it, regenerates client. (3) Import and use PrismaClient — const user = await prisma.user.create({ data: { name: "Alice" } }). Type-safe: TypeScript knows the shape of every query result. Prisma Studio: visual DB browser. Relations: @relation decorator defines foreign keys and joins. Select specific fields: select: { id: true, name: true }. Include relations: include: { posts: true }. Raw SQL when needed: prisma.$queryRaw. Always call prisma.$disconnect() when done.',
      followUps: ['What is the difference between prisma migrate dev and prisma migrate deploy?', 'How do you handle many-to-many relationships in Prisma?', 'What is Prisma Studio?'],
    },
  ],
};

export function generateInterviewPrep(
  techStack: TechStackResult,
  concepts: Concept[],
  security: SecurityResult,
): InterviewResult {
  const detectedConcepts = concepts.filter(c => c.found);
  const questions: InterviewQuestion[] = [];
  const addedIds = new Set<string>();

  function addQuestion(q: InterviewQuestion) {
    if (!addedIds.has(q.id)) {
      addedIds.add(q.id);
      questions.push(q);
    }
  }

  // Always add all universal questions
  for (const q of UNIVERSAL_QUESTIONS) addQuestion(q);

  // Add concept-specific questions
  for (const concept of detectedConcepts) {
    const cqs = CONCEPT_QUESTIONS[concept.id];
    if (cqs) for (const q of cqs) addQuestion(q);
  }

  // Add framework-specific questions
  for (const item of techStack.items) {
    const fqs = FRAMEWORK_QUESTIONS[item.name];
    if (fqs) for (const q of fqs) addQuestion(q);
  }

  // Add database-specific questions
  for (const db of techStack.databases) {
    const dqs = DATABASE_QUESTIONS[db];
    if (dqs) for (const q of dqs) addQuestion(q);
  }

  // Generate study guide
  const studyGuide: InterviewResult['studyGuide'] = [];

  for (const framework of techStack.frameworks) {
    studyGuide.push({ topic: framework, priority: 'high', description: `Core concepts, lifecycle, state management, and performance optimization in ${framework}.` });
  }
  if (detectedConcepts.some(c => c.id === 'jwt')) studyGuide.push({ topic: 'JWT & Auth Flows', priority: 'high', description: 'Token structure, signing, refresh tokens, storage strategies, and revocation.' });
  if (techStack.databases.length > 0) studyGuide.push({ topic: 'Database Design & Optimization', priority: 'high', description: 'Indexing, normalization, query optimization, transactions, and connection pooling.' });
  if (detectedConcepts.some(c => c.id === 'async')) studyGuide.push({ topic: 'Async Programming', priority: 'high', description: 'Event loop, Promises, async/await, concurrency patterns, error handling.' });
  if (detectedConcepts.some(c => c.id === 'rest-api')) studyGuide.push({ topic: 'REST API Design', priority: 'medium', description: 'HTTP methods, status codes, versioning, pagination, documentation.' });
  if (detectedConcepts.some(c => c.id === 'caching')) studyGuide.push({ topic: 'Caching Strategies', priority: 'medium', description: 'Cache-aside, write-through, TTL, invalidation, Redis data structures.' });
  studyGuide.push({ topic: 'System Design', priority: 'high', description: 'Scalability, load balancing, CAP theorem, database sharding, microservices vs monolith.' });
  studyGuide.push({ topic: 'Security Fundamentals', priority: 'high', description: 'OWASP Top 10, XSS, CSRF, SQL injection, authentication vs authorization.' });
  studyGuide.push({ topic: 'Data Structures & Algorithms', priority: 'medium', description: 'Big O notation, arrays, hashmaps, trees, common algorithm patterns.' });
  studyGuide.push({ topic: 'Testing Strategies', priority: 'medium', description: 'Unit, integration, E2E testing. Mocking, test coverage, TDD basics.' });
  studyGuide.push({ topic: 'Git & Collaboration', priority: 'low', description: 'Branching strategies, PR reviews, merge vs rebase, conventional commits.' });

  const topics = [...new Set([
    ...techStack.frameworks,
    ...detectedConcepts.map(c => c.name),
    ...techStack.databases,
    ...techStack.items.filter(i => i.category === 'language').map(i => i.name),
  ])];

  return { questions, topics, studyGuide };
}
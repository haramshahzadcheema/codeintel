export interface ArchitectureResult {
  pattern: string;
  description: string;
  layers: Array<{ name: string; role: string; files: string[] }>;
  mermaidDiagram: string;
  requestFlowDiagram: string;
  entryPoints: string[];
  apiRoutes: string[];
  configFiles: string[];
  moduleGraph?: string;
}

// ── Helpers ───────────────────────────────────────────────
const getBasename = (p: string) => p.split('/').pop() || '';
const getExt = (p: string) => p.split('.').pop()?.toLowerCase() || '';
const isTestFile = (p: string) => /test|spec|__test__|\.test\.|\.spec\.|\/tests?\/|\/specs?\//i.test(p);
const isExampleFile = (p: string) => /examples?|demos?|samples?|tutorials?|fixtures?|\/docs?\//i.test(p);
const isSourceFile = (p: string) => ['js','jsx','ts','tsx','mjs','py','java','go','rs','rb','php','cs'].includes(getExt(p));
const isRealFile = (p: string) => isSourceFile(p) && !isTestFile(p) && !isExampleFile(p) && !/node_modules|vendor|dist|build|\.next/.test(p);

// Sanitize text for mermaid (avoid breaking syntax)
function clean(text: string): string {
  return text.replace(/["\[\](){}|;#]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
}

// ── Detect what actually exists in the codebase ───────────
interface CodeFacts {
  hasAuth: boolean;
  authType: string;
  hasCache: boolean;
  hasDB: boolean;
  dbType: string;
  hasORM: boolean;
  ormType: string;
  hasQueue: boolean;
  hasWebSocket: boolean;
  hasValidation: boolean;
  hasExternalAPI: boolean;
  hasFileUpload: boolean;
  hasEmail: boolean;
  hasPayment: boolean;
  isAsync: boolean;
}

function gatherFacts(realFiles: Record<string, string>): CodeFacts {
  const code = Object.values(realFiles).join('\n');
  const filenames = Object.keys(realFiles).join('\n');
  const haystack = code + '\n' + filenames; // also check filenames

  const dbType =
    /mongoose|mongodb|MongoClient/i.test(haystack) ? 'MongoDB' :
    /\bpg\b|postgres|psycopg|asyncpg|pgpool|node-postgres/i.test(haystack) ? 'PostgreSQL' :
    /mysql|mariadb/i.test(haystack) ? 'MySQL' :
    /sqlite/i.test(haystack) ? 'SQLite' :
    /\bredis\b/i.test(haystack) && !/cache/i.test(haystack) ? 'Redis' :
    /dynamodb|DynamoDB/i.test(haystack) ? 'DynamoDB' :
    /cassandra/i.test(haystack) ? 'Cassandra' :
    /supabase/i.test(haystack) ? 'Supabase' :
    /firebase|firestore/i.test(haystack) ? 'Firebase' : '';

  const ormType =
    /prisma|PrismaClient|@prisma/i.test(haystack) ? 'Prisma' :
    /mongoose|new Schema/i.test(haystack) ? 'Mongoose' :
    /sequelize/i.test(haystack) ? 'Sequelize' :
    /typeorm|@Entity/i.test(haystack) ? 'TypeORM' :
    /drizzle/i.test(haystack) ? 'Drizzle' :
    /sqlalchemy|declarative_base|Base\.metadata/i.test(haystack) ? 'SQLAlchemy' :
    /gorm/i.test(haystack) ? 'GORM' :
    /hibernate|@Entity|javax\.persistence|jakarta\.persistence/i.test(haystack) ? 'Hibernate/JPA' :
    /tortoise/i.test(haystack) ? 'Tortoise ORM' :
    /eloquent|Illuminate\\Database/i.test(haystack) ? 'Eloquent' :
    /ActiveRecord|ApplicationRecord/i.test(haystack) ? 'Active Record' : '';

  const authType =
    /jwt|jsonwebtoken|jwt\.sign|jwt\.verify|PyJWT|python-jose|golang-jwt/i.test(haystack) ? 'JWT' :
    /passport/i.test(haystack) ? 'Passport' :
    /next-auth|authjs|@auth\/core/i.test(haystack) ? 'NextAuth' :
    /clerk|@clerk/i.test(haystack) ? 'Clerk' :
    /\boauth\b|OAuth2|oauth2/i.test(haystack) ? 'OAuth' :
    /express-session|req\.session|flask_login|django\.contrib\.auth/i.test(haystack) ? 'Sessions' :
    /lucia|better-auth/i.test(haystack) ? 'Session Auth' : '';

  return {
    hasAuth: !!authType,
    authType,
    hasCache: /\bredis\b|memcached|node-cache|lru-cache|\.cache\(|cacheManager|@cacheable|cache\.get|cache\.set/i.test(haystack),
    hasDB: !!dbType || !!ormType,
    dbType: dbType || (ormType ? 'Database' : ''),
    hasORM: !!ormType,
    ormType,
    hasQueue: /\b(bull|bullmq|celery|rabbitmq|kafka|sqs|amqp|bee-queue|sidekiq|dramatiq)\b/i.test(haystack),
    hasWebSocket: /socket\.io|websocket|new WebSocket|ws:\/\/|\.on\(['"]connection|websockets/i.test(haystack),
    hasValidation: /\b(zod|joi|yup|pydantic|class-validator|express-validator|marshmallow|cerberus)\b|@IsString|@IsEmail|BaseModel/i.test(haystack),
    hasExternalAPI: /axios|fetch\(|httpx|requests\.(get|post|put|delete)|http\.request|HttpClient|RestTemplate|WebClient/i.test(haystack),
    hasFileUpload: /multer|formidable|busboy|multipart|FileUpload|UploadFile|MultipartFile/i.test(haystack),
    hasEmail: /nodemailer|sendgrid|resend|smtplib|mailgun|@sendgrid|JavaMailSender/i.test(haystack),
    hasPayment: /stripe|paypal|razorpay|braintree|square/i.test(haystack),
    isAsync: /async|await|Promise|asyncio|CompletableFuture|goroutine/i.test(haystack),
  };
}

// ── Layer detection ───────────────────────────────────────
function detectLayers(realFiles: Record<string, string>): Array<{ name: string; role: string; files: string[] }> {
  const paths = Object.keys(realFiles);
  const buckets: Record<string, string[]> = {
    pages: [], components: [], routes: [], controllers: [],
    middleware: [], services: [], repositories: [], schemas: [], models: [],
  };

  for (const path of paths) {
    const p = path.toLowerCase();
    if (/\/components?\//.test(p) && /\.(tsx|jsx|vue|svelte)$/.test(p)) buckets.components.push(path);
    else if (/\/pages?\/|\/views?\/|\/screens?\//.test(p)) buckets.pages.push(path);
    else if (/\/routes?\/|router\.|\.routes?\.(ts|js|py)$/.test(p)) buckets.routes.push(path);
    else if (/\/controllers?\/|\.controller\.(ts|js)$/.test(p)) buckets.controllers.push(path);
    else if (/\/middlewares?\/|\.middleware\.(ts|js|py)$/.test(p)) buckets.middleware.push(path);
    else if (/\/services?\/|\.service\.(ts|js|py)$/.test(p)) buckets.services.push(path);
    else if (/\/repositor(y|ies)\/|\.repo(sitory)?\.(ts|js)$/.test(p)) buckets.repositories.push(path);
    else if (/\/schemas?\/|\.schema\.(ts|js|py)$/.test(p)) buckets.schemas.push(path);
    else if (/\/models?\/|\.model\.(ts|js|py)$/.test(p) && !/schema/.test(p)) buckets.models.push(path);
  }

  for (const k of Object.keys(buckets)) {
    buckets[k] = buckets[k].sort((a, b) => a.split('/').length - b.split('/').length).slice(0, 6);
  }

  const out: Array<{ name: string; role: string; files: string[] }> = [];
  const push = (cond: string[], name: string, role: string) => { if (cond.length) out.push({ name, role, files: cond }); };
  push(buckets.pages, 'Pages / Views', 'UI rendering and page routing');
  push(buckets.components, 'Components', 'Reusable UI building blocks');
  push(buckets.routes, 'Routes', 'URL endpoint definitions');
  push(buckets.controllers, 'Controllers', 'Request handling and responses');
  push(buckets.middleware, 'Middleware', 'Auth, logging, validation');
  push(buckets.services, 'Services', 'Business logic');
  push(buckets.repositories, 'Repositories', 'Database access layer');
  push(buckets.schemas, 'Schemas / DTOs', 'Data validation and types');
  push(buckets.models, 'Models', 'Database entities');
  return out;
}

// ── API route extraction ──────────────────────────────────
function extractApiRoutes(realFiles: Record<string, string>, allFiles: Record<string, string>): string[] {
  const routes = new Set<string>();
  const code = Object.values(realFiles).join('\n');

  for (const m of code.matchAll(/(?:app|router|fastify|api)\.(get|post|put|delete|patch)\s*\(\s*['"`]([^'"`]+)['"`]/gi))
    routes.add(`${m[1].toUpperCase()} ${m[2]}`);
  for (const m of code.matchAll(/@(?:app|router)\.(get|post|put|delete|patch)\s*\(\s*['"]([^'"]+)['"]/gi))
    routes.add(`${m[1].toUpperCase()} ${m[2]}`);
  for (const m of code.matchAll(/@(Get|Post|Put|Delete|Patch)Mapping\s*\(\s*['"]([^'"]+)['"]/gi))
    routes.add(`${m[1].toUpperCase()} ${m[2]}`);

  for (const path of Object.keys(allFiles)) {
    if (path.includes('/api/') && /\/route\.(ts|js)$/.test(path)) {
      const rp = path.replace(/^.*\/api/, '/api').replace(/\/route\.(ts|js)$/, '');
      routes.add(`API ${rp || '/'}`);
    }
  }
  return [...routes].slice(0, 20);
}

// ── Pattern detection ─────────────────────────────────────
function detectPattern(allFiles: Record<string, string>, layers: ReturnType<typeof detectLayers>): { pattern: string; description: string; framework: string } {
  const filenames = Object.keys(allFiles);
  const code = Object.values(allFiles).join('\n');
  const names = layers.map(l => l.name);

  const f = {
    next:    filenames.some(x => /next\.config\.(js|ts|mjs)$/.test(getBasename(x))) || /from ['"]next/i.test(code),
    fastapi: /from\s+fastapi|FastAPI\s*\(/i.test(code),
    django:  /from\s+django|urlpatterns\s*=|INSTALLED_APPS/i.test(code),
    flask:   /from\s+flask\s+import|Flask\s*\(\s*__name__/i.test(code),
    express: /require\(['"]express['"]\)|from ['"]express['"]/i.test(code),
    nestjs:  /@Module\s*\(|@Controller\s*\(|@Injectable\s*\(/i.test(code),
    spring:  /@SpringBootApplication|@RestController|@Service/i.test(code),
    rails:   filenames.some(x => x.includes('config/routes.rb')),
    laravel: filenames.some(x => x.includes('artisan')),
    gin:     /gin\.Default\(\)|gin\.New\(\)/i.test(code),
    react:   /from ['"]react['"]/i.test(code),
    vue:     /from ['"]vue['"]/i.test(code),
  };

  const monorepo = filenames.some(x => /^(packages|apps|libs)\//.test(x));
  const dockerCount = filenames.filter(x => getBasename(x) === 'Dockerfile').length;
  const fullstack = names.includes('Components') && (names.includes('Routes') || names.includes('Controllers'));

  if (monorepo) return { pattern: 'Monorepo', description: 'Multiple packages and apps sharing code in one repository.', framework: 'monorepo' };
  if (dockerCount > 1) return { pattern: 'Microservices', description: 'Multiple independently deployable containerized services.', framework: 'microservices' };
  if (f.nestjs) return { pattern: 'NestJS (Modular MVC)', description: 'Modular architecture with decorators, dependency injection, and providers.', framework: 'nestjs' };
  if (f.spring) return { pattern: 'Spring Boot (MVC)', description: 'Java enterprise MVC with annotations, dependency injection, and JPA.', framework: 'spring' };
  if (f.fastapi) return { pattern: 'FastAPI (Async REST)', description: 'Async Python REST API with Pydantic validation and dependency injection.', framework: 'fastapi' };
  if (f.django) return { pattern: 'Django (MTV)', description: 'Model-Template-View with ORM, middleware stack, and admin panel.', framework: 'django' };
  if (f.flask) return { pattern: 'Flask (Microframework)', description: 'Lightweight Python framework with manual routing and extensions.', framework: 'flask' };
  if (f.rails) return { pattern: 'Ruby on Rails (MVC)', description: 'Convention-over-configuration MVC with Active Record ORM.', framework: 'rails' };
  if (f.laravel) return { pattern: 'Laravel (MVC)', description: 'PHP MVC framework with Eloquent ORM and Blade templating.', framework: 'laravel' };
  if (f.gin) return { pattern: 'Gin (Go REST API)', description: 'High-performance Go HTTP framework with middleware.', framework: 'gin' };
  if (f.next && fullstack) return { pattern: 'Full-Stack Next.js', description: 'React Server Components with API routes in a unified codebase.', framework: 'next' };
  if (f.next) return { pattern: 'Next.js Frontend', description: 'React framework with SSR/SSG and file-based routing.', framework: 'next' };
  if (f.express && names.includes('Services')) return { pattern: 'Express (Layered MVC)', description: 'Node.js REST API separating routes, controllers, services, and data access.', framework: 'express' };
  if (f.express) return { pattern: 'Express REST API', description: 'Node.js REST API with middleware pipeline and route handlers.', framework: 'express' };
  if (f.react || f.vue) return { pattern: `${f.react ? 'React' : 'Vue'} SPA`, description: 'Single-page application with component-based architecture.', framework: f.react ? 'react' : 'vue' };

  return { pattern: 'Layered Architecture', description: 'Code organized into separated layers of responsibility.', framework: 'generic' };
}

// ── System architecture diagram (based on real facts) ─────
function buildSystemDiagram(framework: string, facts: CodeFacts, layers: ReturnType<typeof detectLayers>): string {
  const lines: string[] = ['graph TB'];
  const edges: string[] = [];

  // Build infrastructure nodes shared across diagrams
  const infra: string[] = [];
  if (facts.hasCache) infra.push('Cache["⚡ Cache (Redis)"]');
  if (facts.hasDB) infra.push(`DB["🗄️ ${facts.dbType || 'Database'}"]`);
  if (facts.hasQueue) infra.push('Queue["📨 Job Queue"]');
  if (facts.hasExternalAPI) infra.push('Ext["🌍 External APIs"]');

  if (framework === 'fastapi') {
    lines.push('  Client["👤 Client"]');
    lines.push('  Uvicorn["⚡ Uvicorn (ASGI)"]');
    lines.push('  App["🚀 FastAPI App"]');
    if (facts.hasAuth) lines.push('  Auth["🔐 Auth Dependency"]');
    if (facts.hasValidation) lines.push('  Valid["✅ Pydantic Models"]');
    lines.push('  Handler["⚙️ Path Operations"]');
    if (facts.hasORM) lines.push(`  ORM["📦 ${facts.ormType}"]`);
    edges.push('Client -->|HTTP| Uvicorn', 'Uvicorn --> App');
    if (facts.hasAuth) edges.push('App --> Auth', 'Auth --> Handler'); else edges.push('App --> Handler');
    if (facts.hasValidation) edges.push('App --> Valid', 'Valid --> Handler');
    if (facts.hasORM) { edges.push('Handler --> ORM'); if (facts.hasDB) edges.push('ORM --> DB'); }
    else if (facts.hasDB) edges.push('Handler --> DB');
  }
  else if (framework === 'next') {
    lines.push('  User["👤 User"]', '  Browser["🌐 Browser (React)"]', '  Next["⚡ Next.js Server"]');
    lines.push('  RSC["🖥️ Server Components"]');
    if (Object.keys(layers).length) lines.push('  API["🔌 API Routes"]');
    if (facts.hasAuth) lines.push(`  Auth["🔐 ${facts.authType}"]`);
    if (facts.hasORM) lines.push(`  ORM["📦 ${facts.ormType}"]`);
    edges.push('User --> Browser', 'Browser -->|Navigate| Next', 'Next --> RSC');
    edges.push('Browser -->|API Call| API');
    if (facts.hasAuth) edges.push('API --> Auth');
    if (facts.hasORM) { edges.push('RSC --> ORM', 'API --> ORM'); if (facts.hasDB) edges.push('ORM --> DB'); }
    else if (facts.hasDB) edges.push('RSC --> DB', 'API --> DB');
  }
  else if (framework === 'django') {
    lines.push('  Client["👤 Client"]', '  WSGI["⚡ WSGI/ASGI"]', '  MW["🛡️ Middleware"]', '  URLs["🔀 URL Conf"]', '  View["🎮 Views"]');
    if (facts.hasValidation) lines.push('  Serial["📋 Serializers"]');
    lines.push('  Model["🗄️ ORM Models"]', '  PgDB["💾 Database"]');
    edges.push('Client -->|HTTP| WSGI', 'WSGI --> MW', 'MW --> URLs', 'URLs --> View');
    if (facts.hasValidation) edges.push('View --> Serial', 'Serial --> Model'); else edges.push('View --> Model');
    edges.push('Model --> PgDB');
    if (facts.hasCache) edges.push('View --> Cache');
  }
  else if (framework === 'spring' || framework === 'nestjs') {
    const lbl = framework === 'spring' ? 'Spring Boot' : 'NestJS';
    lines.push('  Client["👤 Client"]', `  App["🚀 ${lbl}"]`);
    if (facts.hasAuth) lines.push('  Sec["🔐 Security Filter"]');
    lines.push('  Ctrl["🎮 Controllers"]', '  Svc["⚙️ Services"]');
    if (facts.hasORM) lines.push(`  Repo["📦 Repositories"]`);
    edges.push('Client -->|HTTP| App');
    if (facts.hasAuth) edges.push('App --> Sec', 'Sec --> Ctrl'); else edges.push('App --> Ctrl');
    edges.push('Ctrl --> Svc');
    if (facts.hasORM) { edges.push('Svc --> Repo'); if (facts.hasDB) edges.push('Repo --> DB'); }
    else if (facts.hasDB) edges.push('Svc --> DB');
  }
  else if (framework === 'express' || framework === 'gin' || framework === 'flask') {
    lines.push('  Client["👤 Client"]', '  Server["🖥️ Server"]');
    if (facts.hasAuth) lines.push(`  Auth["🔐 ${facts.authType} Middleware"]`);
    lines.push('  Router["🔀 Routes"]');
    const hasCtrl = layers.some(l => l.name === 'Controllers');
    const hasSvc = layers.some(l => l.name === 'Services');
    if (hasCtrl) lines.push('  Ctrl["🎮 Controllers"]');
    if (hasSvc) lines.push('  Svc["⚙️ Services"]');
    edges.push('Client -->|HTTP| Server');
    if (facts.hasAuth) edges.push('Server --> Auth', 'Auth --> Router'); else edges.push('Server --> Router');
    let last = 'Router';
    if (hasCtrl) { edges.push(`${last} --> Ctrl`); last = 'Ctrl'; }
    if (hasSvc) { edges.push(`${last} --> Svc`); last = 'Svc'; }
    if (facts.hasORM) { lines.push(`  ORM["📦 ${facts.ormType}"]`); edges.push(`${last} --> ORM`); if (facts.hasDB) edges.push('ORM --> DB'); }
    else if (facts.hasDB) edges.push(`${last} --> DB`);
  }
  else {
    // generic: build from detected layers
    lines.push('  Client["👤 Client"]');
    const icons: Record<string, string> = {
      'Pages / Views': '🖥️', 'Components': '🧩', 'Routes': '🔀', 'Controllers': '🎮',
      'Middleware': '🛡️', 'Services': '⚙️', 'Repositories': '📦', 'Schemas / DTOs': '📋', 'Models': '🗄️',
    };
    const ids = layers.map((l, i) => {
      const id = `L${i}`;
      lines.push(`  ${id}["${icons[l.name] || '📦'} ${l.name}"]`);
      return id;
    });
    if (ids.length) edges.push(`Client --> ${ids[0]}`);
    for (let i = 0; i < ids.length - 1; i++) edges.push(`${ids[i]} --> ${ids[i+1]}`);
    if (facts.hasDB && ids.length) edges.push(`${ids[ids.length-1]} --> DB`);
    else if (facts.hasDB) edges.push('Client --> DB');
  }

  // Append infra nodes that were referenced
  for (const node of infra) {
    const id = node.split('[')[0];
    if (edges.some(e => e.includes(id)) || lines.some(l => l.includes(id))) {
      if (!lines.some(l => l.trim().startsWith(id + '['))) lines.push(`  ${node}`);
    }
  }
  // Extra infra edges
  if (facts.hasQueue && edges.some(e => /Svc|Handler|View/.test(e))) {
    const src = framework === 'fastapi' ? 'Handler' : (layers.some(l=>l.name==='Services') ? 'Svc' : 'View');
    edges.push(`${src} --> Queue`);
  }
  if (facts.hasExternalAPI) {
    const src = framework === 'fastapi' ? 'Handler' : framework === 'next' ? 'API' : (layers.some(l=>l.name==='Services') ? 'Svc' : 'Server');
    if (lines.some(l => l.includes(src + '['))) edges.push(`${src} --> Ext`);
  }

  return [...lines, ...edges.map(e => '  ' + e)].join('\n');
}

// ── Request lifecycle sequence diagram ────────────────────
function buildRequestFlow(framework: string, facts: CodeFacts): string {
  if (framework === 'fastapi') {
    let d = 'sequenceDiagram\n';
    d += '    participant C as 👤 Client\n';
    if (facts.hasAuth) d += '    participant A as 🔐 Auth Dep\n';
    d += '    participant H as ⚙️ Path Operation\n';
    if (facts.hasDB) d += `    participant DB as 🗄️ ${facts.dbType}\n`;
    d += '\n    C->>+H: HTTP Request\n';
    if (facts.hasAuth) { d += '    H->>A: Resolve auth dependency\n    A-->>H: Current user\n'; }
    if (facts.hasValidation) d += '    Note right of H: Pydantic validates body\n';
    if (facts.hasDB) { d += '    H->>DB: Query / Write\n    DB-->>H: Result\n'; }
    d += '    H-->>-C: JSON Response\n';
    return d;
  }

  if (framework === 'next') {
    let d = 'sequenceDiagram\n';
    d += '    participant U as 👤 User\n    participant B as 🌐 Browser\n    participant S as ⚡ Next Server\n';
    if (facts.hasDB) d += `    participant DB as 🗄️ ${facts.dbType}\n`;
    d += '\n    U->>B: Interacts with page\n    B->>+S: Request (RSC / API route)\n';
    if (facts.hasAuth) d += '    Note right of S: Check session / token\n';
    if (facts.hasDB) { d += '    S->>DB: Fetch data\n    DB-->>S: Records\n'; }
    d += '    S-->>-B: Rendered HTML / JSON\n    B-->>U: Updated UI\n';
    return d;
  }

  // Generic backend flow — only include what actually exists
  let d = 'sequenceDiagram\n';
  d += '    participant C as 👤 Client\n    participant S as 🖥️ Server\n';
  if (facts.hasAuth) d += '    participant A as 🔐 Auth\n';
  if (facts.hasCache) d += '    participant R as ⚡ Cache\n';
  if (facts.hasDB) d += `    participant D as 🗄️ ${facts.dbType}\n`;
  d += '\n    C->>+S: HTTP Request\n';
  if (facts.hasAuth) { d += '    S->>A: Verify ' + facts.authType + '\n    A-->>S: Authorized\n'; }
  if (facts.hasValidation) d += '    Note right of S: Validate input\n';

  if (facts.hasCache && facts.hasDB) {
    d += '    S->>R: Check cache\n    alt Cache hit\n        R-->>S: Cached data\n    else Cache miss\n';
    d += '        S->>D: Query database\n        D-->>S: Data\n        S->>R: Store in cache\n    end\n';
  } else if (facts.hasDB) {
    d += '    S->>D: Query database\n    D-->>S: Data\n';
  } else if (facts.hasCache) {
    d += '    S->>R: Read / write cache\n    R-->>S: Value\n';
  }
  d += '    S-->>-C: JSON Response\n';
  return d;
}

// ── Module dependency graph (real imports) ────────────────
function buildModuleGraph(realFiles: Record<string, string>): string {
  // Find top-level source directories and their relationships
  const dirs = new Set<string>();
  for (const path of Object.keys(realFiles)) {
    const parts = path.split('/');
    if (parts.length >= 2) dirs.add(parts.slice(0, parts.includes('src') ? 2 : 1).join('/'));
  }
  return ''; // reserved for future; kept simple to avoid clutter
}

// ── Main export ───────────────────────────────────────────
export function analyzeArchitecture(files: Record<string, string>): ArchitectureResult {
  const filenames = Object.keys(files);

  // Only analyze real source files (no tests, examples, vendor)
  const realFiles: Record<string, string> = {};
  for (const [p, c] of Object.entries(files)) if (isRealFile(p)) realFiles[p] = c;
  // Fallback: if filtering removed everything, use all source files
  const workingFiles = Object.keys(realFiles).length > 0 ? realFiles : files;

  const facts = gatherFacts(workingFiles);
  const layers = detectLayers(workingFiles);
  const { pattern, description, framework } = detectPattern(files, layers);
  const apiRoutes = extractApiRoutes(workingFiles, files);

  const entryPoints = filenames.filter(f => {
    const b = getBasename(f);
    if (!/^(index|main|app|server|wsgi|asgi|manage)\.(ts|js|py|java|go|rb)$/.test(b)) return false;
    if (isTestFile(f) || isExampleFile(f)) return false;
    return f.split('/').length <= 3;
  }).slice(0, 4);

  const configFiles = filenames.filter(f => {
    const b = getBasename(f);
    return /^(package\.json|requirements\.txt|pyproject\.toml|pom\.xml|go\.mod|Cargo\.toml|Gemfile|composer\.json|Dockerfile|docker-compose\.ya?ml|next\.config\.(ts|js|mjs)|vite\.config\.(ts|js)|tsconfig\.json|schema\.prisma)$/.test(b);
  }).slice(0, 12);

  return {
    pattern,
    description,
    layers,
    mermaidDiagram: buildSystemDiagram(framework, facts, layers),
    requestFlowDiagram: buildRequestFlow(framework, facts),
    entryPoints,
    apiRoutes,
    configFiles,
  };
}
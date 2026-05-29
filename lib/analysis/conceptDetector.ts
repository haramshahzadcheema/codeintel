export interface Concept {
  id: string;
  name: string;
  category: string;
  found: boolean;
  simpleExplanation: string;
  whyUsed: string;
  howUsed: string;
  codeHint?: string;
  relatedFiles?: string[];
}

const CONCEPT_PATTERNS: Array<{
  id: string;
  name: string;
  category: string;
  patterns: RegExp[];
  filePatterns?: RegExp[];
  simpleExplanation: string;
  whyUsed: string;
  howUsed: string;
}> = [
  {
    id: 'jwt',
    name: 'JWT Authentication',
    category: 'Authentication',
    patterns: [/jsonwebtoken/i, /jwt\.sign/i, /jwt\.verify/i, /Bearer\s/i, /JWT_SECRET/i],
    simpleExplanation: 'JWT (JSON Web Token) is like a digital ID card. When you log in, the server gives you a token — a small encoded piece of data. You carry this token with every request, and the server trusts you without needing to check a database each time.',
    whyUsed: 'Enables stateless authentication — the server doesn\'t need to store sessions. Tokens can be verified instantly by any server that knows the secret key.',
    howUsed: 'The server creates a token when the user logs in and signs it with a secret key. Each subsequent request must include this token in the Authorization header.',
  },
  {
    id: 'bcrypt',
    name: 'Password Hashing (bcrypt)',
    category: 'Security',
    patterns: [/bcrypt/i, /argon2/i, /hashpw/i, /check_password_hash/i],
    simpleExplanation: 'bcrypt is a one-way hashing function for passwords. When you create a password, bcrypt converts it into a scrambled string. Even if a hacker gets the database, they cannot reverse the scramble back to the original password.',
    whyUsed: 'Storing plain text passwords is catastrophically dangerous. bcrypt makes brute-force attacks computationally expensive due to its "work factor".',
    howUsed: 'When a user registers, their password is hashed and the hash is stored. On login, the provided password is hashed again and compared to the stored hash.',
  },
  {
    id: 'oauth',
    name: 'OAuth / Social Login',
    category: 'Authentication',
    patterns: [/oauth/i, /passport-google/i, /passport-github/i, /google-auth/i, /GitHubProvider/i, /GoogleProvider/i],
    simpleExplanation: 'OAuth lets users log in to your app using their Google, GitHub, or other accounts. Instead of creating a new password, they authorize your app to access limited info from their existing account.',
    whyUsed: 'Reduces friction for users (no new password to remember) and offloads security responsibilities to large providers like Google.',
    howUsed: 'User clicks "Login with Google", is redirected to Google, authenticates there, and Google sends back an access token to your app.',
  },
  {
    id: 'rest-api',
    name: 'REST API',
    category: 'Architecture',
    patterns: [/app\.(get|post|put|delete|patch)\(/i, /@GetMapping/i, /@PostMapping/i, /router\.(get|post|put|delete)/i, /@app\.route/i, /APIRouter/i],
    simpleExplanation: 'REST API is a standard way for the frontend and backend to communicate. Think of it like a menu at a restaurant — the frontend orders data (GET), creates new items (POST), updates (PUT), or deletes (DELETE).',
    whyUsed: 'Standardized communication that any client (web, mobile, CLI) can use. Stateless design makes it scalable.',
    howUsed: 'Different URL endpoints respond to different HTTP methods. /api/users GET returns all users, POST creates one, /api/users/:id DELETE removes one.',
  },
  {
    id: 'middleware',
    name: 'Middleware',
    category: 'Architecture',
    patterns: [/app\.use\(/i, /middleware/i, /interceptor/i, /app\.middleware/i, /@Middleware/i],
    simpleExplanation: 'Middleware is code that runs between a request arriving and your main logic executing. Like a security guard at the door — every visitor is checked before they can enter.',
    whyUsed: 'Avoids repeating code in every route handler. Common tasks like auth checks, logging, and error handling are handled once.',
    howUsed: 'Functions are passed to app.use() and run in sequence for every (or specific) routes before the final handler.',
  },
  {
    id: 'orm',
    name: 'ORM (Object-Relational Mapping)',
    category: 'Database',
    patterns: [/prisma/i, /sequelize/i, /typeorm/i, /drizzle/i, /mongoose/i, /SQLAlchemy/i, /ActiveRecord/i, /Entity\(/i, /@Column/i],
    simpleExplanation: 'An ORM lets you work with your database using JavaScript/Python objects instead of raw SQL queries. Instead of writing "SELECT * FROM users", you write User.findAll().',
    whyUsed: 'Type safety, easier queries, database migrations, and switching databases without rewriting all SQL.',
    howUsed: 'Models are defined as classes that map to database tables. The ORM generates and executes SQL behind the scenes.',
  },
  {
    id: 'async',
    name: 'Async/Await Programming',
    category: 'Programming Pattern',
    patterns: [/async\s+function/i, /await\s+/i, /async\s+\(/i, /asyncio/i, /async def/i],
    simpleExplanation: 'Async programming lets your code do multiple things at once without blocking. While waiting for a database response, your server can handle other requests.',
    whyUsed: 'Web apps constantly wait for I/O (database, network, file reads). Async prevents wasting time waiting, dramatically improving throughput.',
    howUsed: 'Functions marked async can use await to pause their own execution without blocking others. Promises chain async operations cleanly.',
  },
  {
    id: 'cors',
    name: 'CORS (Cross-Origin Resource Sharing)',
    category: 'Security',
    patterns: [/cors\(/i, /CORS/i, /Access-Control-Allow-Origin/i, /cors_origin/i, /CorsMiddleware/i],
    simpleExplanation: 'CORS is a browser security rule that controls which websites can make requests to your API. Without it, any random website could call your API on behalf of your users.',
    whyUsed: 'Prevents malicious websites from making unauthorized API calls using your users\' credentials.',
    howUsed: 'The server sends specific headers telling browsers which origins, methods, and headers are allowed.',
  },
  {
    id: 'env-config',
    name: 'Environment Variables',
    category: 'Configuration',
    patterns: [/process\.env\./i, /os\.environ/i, /dotenv/i, /\.env/i, /getenv/i],
    filePatterns: [/\.env/i],
    simpleExplanation: 'Environment variables store sensitive configuration outside of your code — like database passwords, API keys, and secrets. Never hard-code secrets in your source code.',
    whyUsed: 'Security (secrets stay out of git), flexibility (same code works in dev/staging/production with different configs).',
    howUsed: 'Variables are loaded from .env files or system environment. Accessed as process.env.DATABASE_URL in Node.js.',
  },
  {
    id: 'caching',
    name: 'Caching (Redis/In-Memory)',
    category: 'Performance',
    patterns: [/redis/i, /cache/i, /memcached/i, /\.cache\(/i, /Cache-Control/i, /LRUCache/i],
    simpleExplanation: 'Caching stores the result of expensive operations (like database queries) temporarily. Next time the same data is requested, serve from the fast cache instead of hitting the database again.',
    whyUsed: 'Dramatically reduces response times and database load. Some operations might take 200ms from database but <1ms from cache.',
    howUsed: 'After fetching data, store it in Redis with a TTL (expiry time). On next request, check cache first before hitting the database.',
  },
  {
    id: 'mvc',
    name: 'MVC Architecture',
    category: 'Architecture',
    patterns: [/controller/i, /\/controllers\//i, /\/models\//i, /\/views\//i, /Controller\.js/i],
    filePatterns: [/controllers\//i, /models\//i, /views\//i],
    simpleExplanation: 'MVC (Model-View-Controller) separates your app into 3 parts: Model (data/database), View (what the user sees), and Controller (logic connecting them). Each part has one responsibility.',
    whyUsed: 'Keeps code organized and easy to maintain. Changing the database doesn\'t affect the UI. Changing the UI doesn\'t affect business logic.',
    howUsed: 'User request → Controller handles it → Model fetches/saves data → Controller sends data to View → View renders the response.',
  },
  {
    id: 'websocket',
    name: 'WebSockets (Real-time)',
    category: 'Architecture',
    patterns: [/socket\.io/i, /WebSocket/i, /ws\b/i, /\.on\('connection'/i, /socketio/i, /websockets/i],
    simpleExplanation: 'WebSockets create a persistent two-way connection between browser and server. Unlike normal HTTP, the server can push messages to the client instantly without the client asking.',
    whyUsed: 'Real-time features like live chat, notifications, collaborative editing, or live dashboards require instant server-to-client communication.',
    howUsed: 'Client connects via ws:// or wss://. Both sides can send/receive messages at any time. socket.io simplifies this with rooms and events.',
  },
  {
    id: 'rag',
    name: 'RAG (Retrieval Augmented Generation)',
    category: 'AI/ML',
    patterns: [/embeddings?/i, /vector\s*store/i, /similarity\s*search/i, /pinecone/i, /weaviate/i, /chroma/i, /faiss/i, /LlamaIndex/i, /retrieval/i],
    simpleExplanation: 'RAG enhances AI models by first retrieving relevant documents from a knowledge base, then sending those documents as context to the AI. This lets AI answer questions about your specific data.',
    whyUsed: 'Solves AI "hallucination" and knowledge cutoff problems. The model always has relevant, accurate context to work from.',
    howUsed: 'User query → Search vector database for similar chunks → Inject top results as context → AI generates answer based on retrieved context.',
  },
  {
    id: 'docker',
    name: 'Docker Containerization',
    category: 'DevOps',
    patterns: [/FROM\s+\w+/i, /RUN\s+/i, /EXPOSE\s+\d+/i, /docker-compose/i],
    filePatterns: [/Dockerfile/i, /docker-compose/i],
    simpleExplanation: 'Docker packages your application with all its dependencies into a container. It runs identically everywhere — your laptop, colleague\'s machine, or production server.',
    whyUsed: '"Works on my machine" problem solved. Consistent environments, easy deployment, microservice isolation.',
    howUsed: 'Dockerfile defines the image. docker build creates it. docker run starts the container. docker-compose orchestrates multiple services.',
  },
  {
    id: 'ci-cd',
    name: 'CI/CD Pipeline',
    category: 'DevOps',
    patterns: [],
    filePatterns: [/\.github\/workflows/i, /\.gitlab-ci/i, /Jenkinsfile/i, /\.circleci/i],
    simpleExplanation: 'CI/CD automatically tests and deploys your code when you push to git. CI (Continuous Integration) runs tests. CD (Continuous Deployment) ships passing code automatically.',
    whyUsed: 'Catches bugs before they reach production. Eliminates manual deployment steps. Every commit is automatically validated.',
    howUsed: 'GitHub Actions / GitLab CI runs a pipeline on each push: install dependencies → run tests → build → deploy to staging/production.',
  },
];

export function detectConcepts(files: Record<string, string>): Concept[] {
  const allCode = Object.values(files).join('\n');
  const allFilenames = Object.keys(files).join('\n');

  return CONCEPT_PATTERNS.map(pattern => {
    const codeMatch = pattern.patterns.some(p => p.test(allCode));
    const fileMatch = pattern.filePatterns?.some(p => p.test(allFilenames)) ?? false;
    const found = codeMatch || fileMatch;

    const relatedFiles = found
      ? Object.keys(files).filter(f =>
          pattern.filePatterns?.some(p => p.test(f)) ||
          pattern.patterns.some(p => p.test(files[f] || ''))
        ).slice(0, 3)
      : [];

    return {
      id: pattern.id,
      name: pattern.name,
      category: pattern.category,
      found,
      simpleExplanation: pattern.simpleExplanation,
      whyUsed: pattern.whyUsed,
      howUsed: pattern.howUsed,
      relatedFiles,
    };
  });
}

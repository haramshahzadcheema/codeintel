export interface TechItem {
  name: string;
  version?: string;
  category: 'language' | 'framework' | 'library' | 'database' | 'tool' | 'runtime' | 'cloud' | 'testing';
  confidence: 'high' | 'medium' | 'low';
  description: string;
}

export interface TechStackResult {
  items: TechItem[];
  primaryLanguage: string;
  frameworks: string[];
  databases: string[];
  summary: string;
}

// ── Language detection by file extension ──────────────────
const EXT_TO_LANGUAGE: Record<string, TechItem> = {
  ts:     { name: 'TypeScript',    category: 'language', confidence: 'high', description: 'Strongly typed superset of JavaScript with compile-time type checking' },
  tsx:    { name: 'TypeScript',    category: 'language', confidence: 'high', description: 'TypeScript with JSX support for React components' },
  js:     { name: 'JavaScript',    category: 'language', confidence: 'high', description: 'Dynamic scripting language for web and server-side development' },
  jsx:    { name: 'JavaScript',    category: 'language', confidence: 'high', description: 'JavaScript with JSX for React component development' },
  mjs:    { name: 'JavaScript',    category: 'language', confidence: 'high', description: 'JavaScript ES Module format' },
  py:     { name: 'Python',        category: 'language', confidence: 'high', description: 'High-level language popular for web, data science, and AI/ML' },
  java:   { name: 'Java',          category: 'language', confidence: 'high', description: 'Object-oriented language for enterprise and Android development' },
  kt:     { name: 'Kotlin',        category: 'language', confidence: 'high', description: 'Modern JVM language — official Android development language' },
  go:     { name: 'Go',            category: 'language', confidence: 'high', description: 'Compiled language by Google — known for simplicity and performance' },
  rs:     { name: 'Rust',          category: 'language', confidence: 'high', description: 'Systems language focused on memory safety without garbage collection' },
  rb:     { name: 'Ruby',          category: 'language', confidence: 'high', description: 'Dynamic language known for developer happiness and Rails framework' },
  php:    { name: 'PHP',           category: 'language', confidence: 'high', description: 'Server-side scripting language powering a large portion of the web' },
  cs:     { name: 'C#',            category: 'language', confidence: 'high', description: 'Microsoft .NET language for enterprise apps, games (Unity), and APIs' },
  cpp:    { name: 'C++',           category: 'language', confidence: 'high', description: 'Systems language for performance-critical applications and games' },
  cc:     { name: 'C++',           category: 'language', confidence: 'high', description: 'C++ source file' },
  cxx:    { name: 'C++',           category: 'language', confidence: 'high', description: 'C++ source file' },
  c:      { name: 'C',             category: 'language', confidence: 'high', description: 'Low-level systems programming language' },
  swift:  { name: 'Swift',         category: 'language', confidence: 'high', description: 'Apple\'s language for iOS, macOS, and server-side development' },
  dart:   { name: 'Dart',          category: 'language', confidence: 'high', description: 'Language by Google — primary language for Flutter apps' },
  scala:  { name: 'Scala',         category: 'language', confidence: 'high', description: 'JVM language combining object-oriented and functional programming' },
  r:      { name: 'R',             category: 'language', confidence: 'high', description: 'Statistical computing language for data analysis and visualization' },
  lua:    { name: 'Lua',           category: 'language', confidence: 'high', description: 'Lightweight scripting language — popular in games and embedded systems' },
  ex:     { name: 'Elixir',        category: 'language', confidence: 'high', description: 'Functional language built on Erlang VM — great for distributed systems' },
  exs:    { name: 'Elixir',        category: 'language', confidence: 'high', description: 'Elixir script file' },
  erl:    { name: 'Erlang',        category: 'language', confidence: 'high', description: 'Concurrent language known for fault tolerance and distributed systems' },
  hs:     { name: 'Haskell',       category: 'language', confidence: 'high', description: 'Pure functional programming language with strong static typing' },
  clj:    { name: 'Clojure',       category: 'language', confidence: 'high', description: 'Lisp dialect on the JVM — functional and concurrent by design' },
  fs:     { name: 'F#',            category: 'language', confidence: 'high', description: 'Functional-first .NET language' },
  vim:    { name: 'Vim Script',    category: 'language', confidence: 'low',  description: 'Scripting language for Vim editor configuration' },
  sh:     { name: 'Shell/Bash',    category: 'language', confidence: 'high', description: 'Shell scripting for automation and system administration' },
  bash:   { name: 'Shell/Bash',    category: 'language', confidence: 'high', description: 'Bash shell scripting' },
  zsh:    { name: 'Shell/Bash',    category: 'language', confidence: 'high', description: 'Zsh shell scripting' },
  sql:    { name: 'SQL',           category: 'language', confidence: 'high', description: 'Structured Query Language for relational databases' },
  graphql:{ name: 'GraphQL',       category: 'language', confidence: 'high', description: 'Query language and runtime for APIs' },
  gql:    { name: 'GraphQL',       category: 'language', confidence: 'high', description: 'GraphQL schema/query file' },
  proto:  { name: 'Protocol Buffers', category: 'language', confidence: 'high', description: 'Google\'s language-neutral data serialization format' },
  sol:    { name: 'Solidity',      category: 'language', confidence: 'high', description: 'Smart contract language for Ethereum blockchain' },
  tf:     { name: 'Terraform',     category: 'tool',     confidence: 'high', description: 'Infrastructure as Code tool by HashiCorp' },
  html:   { name: 'HTML',          category: 'language', confidence: 'high', description: 'Markup language for web page structure' },
  css:    { name: 'CSS',           category: 'language', confidence: 'high', description: 'Stylesheet language for web page presentation' },
  scss:   { name: 'SCSS',          category: 'language', confidence: 'high', description: 'CSS preprocessor with variables, nesting, and mixins' },
  sass:   { name: 'Sass',          category: 'language', confidence: 'high', description: 'CSS preprocessor — indented syntax variant' },
  less:   { name: 'Less',          category: 'language', confidence: 'high', description: 'CSS preprocessor with dynamic behavior' },
  vue:    { name: 'Vue.js',        category: 'framework', confidence: 'high', description: 'Single File Component — Vue.js framework file' },
  svelte: { name: 'Svelte',        category: 'framework', confidence: 'high', description: 'Svelte component file — compiled UI framework' },
};

// ── Config file → tech detection ──────────────────────────
const CONFIG_FILE_SIGNATURES: Record<string, TechItem> = {
  'package.json':          { name: 'Node.js',         category: 'runtime',  confidence: 'high', description: 'Node.js project — JavaScript/TypeScript runtime' },
  'tsconfig.json':         { name: 'TypeScript',       category: 'language', confidence: 'high', description: 'TypeScript compiler configuration' },
  'requirements.txt':      { name: 'Python',           category: 'language', confidence: 'high', description: 'Python pip package requirements' },
  'pyproject.toml':        { name: 'Python',           category: 'language', confidence: 'high', description: 'Modern Python project config (PEP 518)' },
  'setup.py':              { name: 'Python',           category: 'language', confidence: 'high', description: 'Python package setup script' },
  'Pipfile':               { name: 'Python (Pipenv)',  category: 'tool',     confidence: 'high', description: 'Pipenv virtual environment and dependency manager' },
  'poetry.lock':           { name: 'Poetry',           category: 'tool',     confidence: 'high', description: 'Poetry Python package manager lock file' },
  'pom.xml':               { name: 'Maven',            category: 'tool',     confidence: 'high', description: 'Java Maven build tool and dependency manager' },
  'build.gradle':          { name: 'Gradle',           category: 'tool',     confidence: 'high', description: 'Gradle build automation tool (Java/Kotlin/Android)' },
  'build.gradle.kts':      { name: 'Gradle (Kotlin)',  category: 'tool',     confidence: 'high', description: 'Gradle with Kotlin DSL' },
  'Cargo.toml':            { name: 'Rust',             category: 'language', confidence: 'high', description: 'Rust package manifest and dependency file' },
  'go.mod':                { name: 'Go',               category: 'language', confidence: 'high', description: 'Go module definition and dependency management' },
  'Gemfile':               { name: 'Ruby',             category: 'language', confidence: 'high', description: 'Ruby Bundler dependency file' },
  'composer.json':         { name: 'PHP',              category: 'language', confidence: 'high', description: 'PHP Composer package manager' },
  'pubspec.yaml':          { name: 'Flutter/Dart',     category: 'framework', confidence: 'high', description: 'Flutter/Dart project configuration' },
  'mix.exs':               { name: 'Elixir',           category: 'language', confidence: 'high', description: 'Elixir Mix build tool configuration' },
  'deno.json':             { name: 'Deno',             category: 'runtime',  confidence: 'high', description: 'Deno JavaScript/TypeScript runtime configuration' },
  'deno.jsonc':            { name: 'Deno',             category: 'runtime',  confidence: 'high', description: 'Deno runtime configuration' },
  'bun.lockb':             { name: 'Bun',              category: 'runtime',  confidence: 'high', description: 'Bun JavaScript runtime and package manager' },
  '.nvmrc':                { name: 'Node.js',          category: 'runtime',  confidence: 'medium', description: 'Node.js version manager config' },
  'Dockerfile':            { name: 'Docker',           category: 'tool',     confidence: 'high', description: 'Docker containerization — packages app with all dependencies' },
  'docker-compose.yml':    { name: 'Docker Compose',   category: 'tool',     confidence: 'high', description: 'Multi-container Docker orchestration' },
  'docker-compose.yaml':   { name: 'Docker Compose',   category: 'tool',     confidence: 'high', description: 'Multi-container Docker orchestration' },
  '.github/workflows':     { name: 'GitHub Actions',   category: 'tool',     confidence: 'high', description: 'CI/CD automation with GitHub Actions' },
  'Makefile':              { name: 'Make',             category: 'tool',     confidence: 'medium', description: 'Build automation with Makefiles' },
  'terraform':             { name: 'Terraform',        category: 'tool',     confidence: 'high', description: 'Infrastructure as Code — provision cloud resources' },
  'kubernetes':            { name: 'Kubernetes',       category: 'tool',     confidence: 'high', description: 'Container orchestration platform' },
  'k8s':                   { name: 'Kubernetes',       category: 'tool',     confidence: 'high', description: 'Kubernetes manifests for container orchestration' },
  'helm':                  { name: 'Helm',             category: 'tool',     confidence: 'high', description: 'Kubernetes package manager' },
  '.eslintrc':             { name: 'ESLint',           category: 'tool',     confidence: 'high', description: 'JavaScript/TypeScript linting tool' },
  '.prettierrc':           { name: 'Prettier',         category: 'tool',     confidence: 'high', description: 'Opinionated code formatter' },
  'jest.config':           { name: 'Jest',             category: 'testing',  confidence: 'high', description: 'JavaScript testing framework by Meta' },
  'vitest.config':         { name: 'Vitest',           category: 'testing',  confidence: 'high', description: 'Vite-native unit testing framework' },
  'cypress.config':        { name: 'Cypress',          category: 'testing',  confidence: 'high', description: 'End-to-end browser testing framework' },
  'playwright.config':     { name: 'Playwright',       category: 'testing',  confidence: 'high', description: 'Cross-browser automation and E2E testing' },
  'vite.config':           { name: 'Vite',             category: 'tool',     confidence: 'high', description: 'Lightning-fast frontend build tool with HMR' },
  'webpack.config':        { name: 'Webpack',          category: 'tool',     confidence: 'high', description: 'Module bundler for JavaScript applications' },
  'rollup.config':         { name: 'Rollup',           category: 'tool',     confidence: 'high', description: 'ES module bundler — great for libraries' },
  'turbo.json':            { name: 'Turborepo',        category: 'tool',     confidence: 'high', description: 'High-performance build system for monorepos' },
  'nx.json':               { name: 'Nx',               category: 'tool',     confidence: 'high', description: 'Smart build system for monorepos' },
  'lerna.json':            { name: 'Lerna',            category: 'tool',     confidence: 'high', description: 'Monorepo management tool for JavaScript packages' },
  'serverless.yml':        { name: 'Serverless Framework', category: 'tool', confidence: 'high', description: 'Deploy serverless applications to AWS Lambda and others' },
  'vercel.json':           { name: 'Vercel',           category: 'cloud',    confidence: 'high', description: 'Vercel deployment configuration' },
  'netlify.toml':          { name: 'Netlify',          category: 'cloud',    confidence: 'high', description: 'Netlify deployment and build configuration' },
  'railway.toml':          { name: 'Railway',          category: 'cloud',    confidence: 'high', description: 'Railway cloud deployment configuration' },
  'fly.toml':              { name: 'Fly.io',           category: 'cloud',    confidence: 'high', description: 'Fly.io edge deployment configuration' },
  'app.yaml':              { name: 'Google App Engine', category: 'cloud',   confidence: 'medium', description: 'Google Cloud App Engine deployment' },
  'amplify.yml':           { name: 'AWS Amplify',      category: 'cloud',    confidence: 'high', description: 'AWS Amplify build and deployment config' },
  'schema.prisma':         { name: 'Prisma ORM',       category: 'database', confidence: 'high', description: 'Prisma schema — TypeScript-first ORM and query builder' },
};

// ── npm package → tech detection ─────────────────────────
const NPM_PACKAGES: Record<string, TechItem> = {
  // Frontend Frameworks
  'react':                 { name: 'React',            category: 'framework', confidence: 'high', description: 'UI library for building component-based interactive interfaces' },
  'next':                  { name: 'Next.js',          category: 'framework', confidence: 'high', description: 'Full-stack React framework with SSR, SSG, and App Router' },
  'vue':                   { name: 'Vue.js',           category: 'framework', confidence: 'high', description: 'Progressive JavaScript framework for building UIs' },
  'nuxt':                  { name: 'Nuxt.js',          category: 'framework', confidence: 'high', description: 'Full-stack Vue.js framework with SSR and auto-routing' },
  '@nuxt/core':            { name: 'Nuxt.js',          category: 'framework', confidence: 'high', description: 'Nuxt.js core package' },
  'svelte':                { name: 'Svelte',           category: 'framework', confidence: 'high', description: 'Compile-time UI framework — no virtual DOM overhead' },
  '@sveltejs/kit':         { name: 'SvelteKit',        category: 'framework', confidence: 'high', description: 'Full-stack Svelte framework with routing and SSR' },
  '@angular/core':         { name: 'Angular',          category: 'framework', confidence: 'high', description: 'Full-featured TypeScript framework by Google with DI and RxJS' },
  'solid-js':              { name: 'SolidJS',          category: 'framework', confidence: 'high', description: 'Fine-grained reactive UI library — faster than React' },
  '@solidjs/start':        { name: 'SolidStart',       category: 'framework', confidence: 'high', description: 'Full-stack SolidJS meta-framework' },
  'qwik':                  { name: 'Qwik',             category: 'framework', confidence: 'high', description: 'Resumable UI framework — instant page loads' },
  'preact':                { name: 'Preact',           category: 'framework', confidence: 'high', description: 'Lightweight React alternative (3KB)' },
  'astro':                 { name: 'Astro',            category: 'framework', confidence: 'high', description: 'Static site builder with component islands architecture' },
  'remix':                 { name: 'Remix',            category: 'framework', confidence: 'high', description: 'Full-stack React framework focused on web standards' },
  '@remix-run/react':      { name: 'Remix',            category: 'framework', confidence: 'high', description: 'Remix full-stack web framework' },
  'gatsby':                { name: 'Gatsby',           category: 'framework', confidence: 'high', description: 'React-based static site generator with GraphQL' },
  'ember-cli':             { name: 'Ember.js',         category: 'framework', confidence: 'high', description: 'Convention-over-configuration frontend framework' },

  // Backend Frameworks
  'express':               { name: 'Express.js',       category: 'framework', confidence: 'high', description: 'Minimal and flexible Node.js web framework' },
  'fastify':               { name: 'Fastify',          category: 'framework', confidence: 'high', description: 'High-performance Node.js web framework — 2x faster than Express' },
  'koa':                   { name: 'Koa.js',           category: 'framework', confidence: 'high', description: 'Lightweight Node.js framework by the Express team' },
  '@nestjs/core':          { name: 'NestJS',           category: 'framework', confidence: 'high', description: 'Enterprise Node.js framework with DI, decorators, and TypeScript' },
  'hono':                  { name: 'Hono',             category: 'framework', confidence: 'high', description: 'Ultra-fast web framework for edge runtimes (Cloudflare, Deno)' },
  '@hapi/hapi':            { name: 'Hapi.js',          category: 'framework', confidence: 'high', description: 'Configuration-centric Node.js framework' },
  'sails':                 { name: 'Sails.js',         category: 'framework', confidence: 'high', description: 'MVC framework for Node.js — Rails-inspired' },
  'loopback':              { name: 'LoopBack',         category: 'framework', confidence: 'high', description: 'Highly extensible Node.js API framework' },
  'adonis':                { name: 'AdonisJS',         category: 'framework', confidence: 'high', description: 'Full-stack MVC framework for Node.js' },
  '@adonisjs/core':        { name: 'AdonisJS',         category: 'framework', confidence: 'high', description: 'AdonisJS full-stack framework' },
  'elysia':                { name: 'Elysia',           category: 'framework', confidence: 'high', description: 'TypeScript framework for Bun runtime — extremely fast' },
  'trpc':                  { name: 'tRPC',             category: 'framework', confidence: 'high', description: 'End-to-end typesafe API without REST or GraphQL' },
  '@trpc/server':          { name: 'tRPC',             category: 'framework', confidence: 'high', description: 'Type-safe API framework connecting frontend and backend' },

  // Databases & ORMs
  'mongoose':              { name: 'MongoDB (Mongoose)', category: 'database', confidence: 'high', description: 'Elegant MongoDB ODM with schema validation for Node.js' },
  'mongodb':               { name: 'MongoDB',           category: 'database', confidence: 'high', description: 'Official MongoDB driver for Node.js' },
  'pg':                    { name: 'PostgreSQL',         category: 'database', confidence: 'high', description: 'PostgreSQL client for Node.js' },
  'postgres':              { name: 'PostgreSQL',         category: 'database', confidence: 'high', description: 'Postgres.js — fastest PostgreSQL client for Node.js' },
  'mysql2':                { name: 'MySQL',              category: 'database', confidence: 'high', description: 'MySQL driver for Node.js' },
  'mysql':                 { name: 'MySQL',              category: 'database', confidence: 'high', description: 'MySQL database driver' },
  'better-sqlite3':        { name: 'SQLite',             category: 'database', confidence: 'high', description: 'Fast SQLite3 bindings for Node.js' },
  'sqlite3':               { name: 'SQLite',             category: 'database', confidence: 'high', description: 'SQLite embedded database driver' },
  'redis':                 { name: 'Redis',              category: 'database', confidence: 'high', description: 'Redis client — in-memory data store for caching and queues' },
  'ioredis':               { name: 'Redis (ioredis)',    category: 'database', confidence: 'high', description: 'Robust Redis client with cluster and Sentinel support' },
  '@prisma/client':        { name: 'Prisma ORM',         category: 'database', confidence: 'high', description: 'Type-safe database client auto-generated from Prisma schema' },
  'prisma':                { name: 'Prisma ORM',         category: 'database', confidence: 'high', description: 'Next-gen TypeScript ORM with migrations and Prisma Studio' },
  'sequelize':             { name: 'Sequelize',          category: 'database', confidence: 'high', description: 'Multi-dialect SQL ORM (Postgres, MySQL, SQLite, MSSQL)' },
  'typeorm':               { name: 'TypeORM',            category: 'database', confidence: 'high', description: 'ORM for TypeScript with Active Record and Data Mapper patterns' },
  'drizzle-orm':           { name: 'Drizzle ORM',        category: 'database', confidence: 'high', description: 'Lightweight TypeScript ORM with SQL-like query builder' },
  'knex':                  { name: 'Knex.js',            category: 'database', confidence: 'high', description: 'SQL query builder for Node.js — often used with raw queries' },
  'mikro-orm':             { name: 'MikroORM',           category: 'database', confidence: 'high', description: 'TypeScript ORM with Unit of Work pattern' },
  '@supabase/supabase-js': { name: 'Supabase',           category: 'database', confidence: 'high', description: 'Open-source Firebase alternative with PostgreSQL backend' },
  'firebase':              { name: 'Firebase',           category: 'database', confidence: 'high', description: 'Google Firebase — realtime database and authentication' },
  'firebase-admin':        { name: 'Firebase Admin',     category: 'database', confidence: 'high', description: 'Firebase Admin SDK for server-side operations' },
  '@planetscale/database': { name: 'PlanetScale',        category: 'database', confidence: 'high', description: 'Serverless MySQL-compatible database platform' },
  '@neon-tech/serverless': { name: 'Neon',               category: 'database', confidence: 'high', description: 'Serverless PostgreSQL with branching' },
  'cassandra-driver':      { name: 'Cassandra',          category: 'database', confidence: 'high', description: 'Apache Cassandra driver — highly scalable NoSQL' },
  'elasticsearch':         { name: 'Elasticsearch',      category: 'database', confidence: 'high', description: 'Distributed search and analytics engine' },
  '@elastic/elasticsearch':{ name: 'Elasticsearch',      category: 'database', confidence: 'high', description: 'Official Elasticsearch client for Node.js' },
  'dynamodb':              { name: 'DynamoDB',           category: 'database', confidence: 'high', description: 'AWS DynamoDB — serverless key-value and document database' },

  // Auth
  'jsonwebtoken':          { name: 'JWT',               category: 'library', confidence: 'high', description: 'JSON Web Token signing and verification for stateless auth' },
  'bcrypt':                { name: 'bcrypt',            category: 'library', confidence: 'high', description: 'Adaptive password hashing using the bcrypt algorithm' },
  'bcryptjs':              { name: 'bcrypt.js',         category: 'library', confidence: 'high', description: 'Pure JavaScript bcrypt — no native dependencies' },
  'argon2':                { name: 'Argon2',            category: 'library', confidence: 'high', description: 'Modern password hashing — winner of Password Hashing Competition' },
  'passport':              { name: 'Passport.js',       category: 'library', confidence: 'high', description: 'Authentication middleware with 500+ strategies' },
  'next-auth':             { name: 'NextAuth.js',       category: 'library', confidence: 'high', description: 'Complete auth solution for Next.js with OAuth providers' },
  '@auth/core':            { name: 'Auth.js',           category: 'library', confidence: 'high', description: 'Authentication for the Web — framework agnostic' },
  'clerk':                 { name: 'Clerk',             category: 'library', confidence: 'high', description: 'Drop-in user management and authentication platform' },
  '@clerk/nextjs':         { name: 'Clerk',             category: 'library', confidence: 'high', description: 'Clerk authentication for Next.js' },
  'lucia':                 { name: 'Lucia Auth',        category: 'library', confidence: 'high', description: 'Simple session-based authentication library' },
  'better-auth':           { name: 'Better Auth',       category: 'library', confidence: 'high', description: 'TypeScript-first authentication framework' },
  'jose':                  { name: 'JOSE',              category: 'library', confidence: 'high', description: 'JSON Object Signing and Encryption — JWT, JWS, JWE' },

  // Security & Middleware
  'cors':                  { name: 'CORS',              category: 'library', confidence: 'high', description: 'Cross-Origin Resource Sharing middleware for Express' },
  'helmet':                { name: 'Helmet.js',         category: 'library', confidence: 'high', description: 'Sets HTTP security headers to protect against common attacks' },
  'express-rate-limit':    { name: 'Rate Limiting',     category: 'library', confidence: 'high', description: 'IP-based rate limiting middleware to prevent abuse' },
  'zod':                   { name: 'Zod',               category: 'library', confidence: 'high', description: 'TypeScript-first schema validation with static type inference' },
  'joi':                   { name: 'Joi',               category: 'library', confidence: 'high', description: 'Object schema validation for JavaScript' },
  'yup':                   { name: 'Yup',               category: 'library', confidence: 'high', description: 'Schema builder for value parsing and validation' },

  // State Management
  'zustand':               { name: 'Zustand',           category: 'library', confidence: 'high', description: 'Minimal, fast state management for React' },
  'redux':                 { name: 'Redux',             category: 'library', confidence: 'high', description: 'Predictable state container for JavaScript apps' },
  '@reduxjs/toolkit':      { name: 'Redux Toolkit',     category: 'library', confidence: 'high', description: 'Official opinionated Redux toolset — less boilerplate' },
  'jotai':                 { name: 'Jotai',             category: 'library', confidence: 'high', description: 'Primitive and flexible atomic state management for React' },
  'recoil':                { name: 'Recoil',            category: 'library', confidence: 'high', description: 'Facebook\'s experimental state management for React' },
  'mobx':                  { name: 'MobX',              category: 'library', confidence: 'high', description: 'Simple, scalable state management with observables' },
  'valtio':                { name: 'Valtio',            category: 'library', confidence: 'high', description: 'Proxy-based state management for React' },
  'xstate':                { name: 'XState',            category: 'library', confidence: 'high', description: 'State machines and statecharts for complex state logic' },

  // Data Fetching
  '@tanstack/react-query': { name: 'TanStack Query',    category: 'library', confidence: 'high', description: 'Powerful async state management and data fetching for React' },
  'swr':                   { name: 'SWR',               category: 'library', confidence: 'high', description: 'React hooks for data fetching with stale-while-revalidate' },
  'axios':                 { name: 'Axios',             category: 'library', confidence: 'high', description: 'Promise-based HTTP client for browser and Node.js' },
  'apollo-client':         { name: 'Apollo Client',     category: 'library', confidence: 'high', description: 'Comprehensive GraphQL client for React' },
  '@apollo/client':        { name: 'Apollo Client',     category: 'library', confidence: 'high', description: 'State management + GraphQL client' },
  'graphql':               { name: 'GraphQL',           category: 'library', confidence: 'high', description: 'GraphQL implementation for JavaScript' },
  '@apollo/server':        { name: 'Apollo Server',     category: 'framework', confidence: 'high', description: 'GraphQL server for Node.js' },

  // Styling
  'tailwindcss':           { name: 'Tailwind CSS',      category: 'tool',    confidence: 'high', description: 'Utility-first CSS framework for rapid UI development' },
  'styled-components':     { name: 'Styled Components', category: 'library', confidence: 'high', description: 'CSS-in-JS library using tagged template literals' },
  '@emotion/react':        { name: 'Emotion',           category: 'library', confidence: 'high', description: 'Performant CSS-in-JS library' },
  '@mui/material':         { name: 'Material UI',       category: 'library', confidence: 'high', description: 'React component library implementing Material Design' },
  '@chakra-ui/react':      { name: 'Chakra UI',         category: 'library', confidence: 'high', description: 'Accessible and composable React component library' },
  '@shadcn/ui':            { name: 'shadcn/ui',         category: 'library', confidence: 'high', description: 'Beautifully designed Re-usable React components' },
  'antd':                  { name: 'Ant Design',        category: 'library', confidence: 'high', description: 'Enterprise-level UI design system from Alibaba' },
  'bootstrap':             { name: 'Bootstrap',         category: 'library', confidence: 'high', description: 'Popular CSS framework for responsive web design' },
  'sass':                  { name: 'Sass',              category: 'tool',    confidence: 'high', description: 'CSS preprocessor with variables, nesting, and functions' },

  // Testing
  'jest':                  { name: 'Jest',              category: 'testing', confidence: 'high', description: 'Zero-config JavaScript testing framework by Meta' },
  'vitest':                { name: 'Vitest',            category: 'testing', confidence: 'high', description: 'Vite-native unit testing framework — Jest compatible' },
  'cypress':               { name: 'Cypress',           category: 'testing', confidence: 'high', description: 'End-to-end testing framework with time-travel debugging' },
  '@playwright/test':      { name: 'Playwright',        category: 'testing', confidence: 'high', description: 'Microsoft\'s cross-browser E2E testing framework' },
  '@testing-library/react':{ name: 'React Testing Library', category: 'testing', confidence: 'high', description: 'Test React components the way users interact with them' },
  'supertest':             { name: 'Supertest',         category: 'testing', confidence: 'high', description: 'HTTP API testing library for Node.js' },
  'mocha':                 { name: 'Mocha',             category: 'testing', confidence: 'high', description: 'Flexible JavaScript test framework' },
  'chai':                  { name: 'Chai',              category: 'testing', confidence: 'high', description: 'BDD/TDD assertion library for Node.js' },

  // Build Tools
  'vite':                  { name: 'Vite',              category: 'tool',    confidence: 'high', description: 'Lightning-fast build tool with instant HMR' },
  'webpack':               { name: 'Webpack',           category: 'tool',    confidence: 'high', description: 'Module bundler for complex JavaScript applications' },
  'esbuild':               { name: 'esbuild',           category: 'tool',    confidence: 'high', description: 'Extremely fast JavaScript/TypeScript bundler written in Go' },
  'turbopack':             { name: 'Turbopack',         category: 'tool',    confidence: 'high', description: 'Rust-based successor to Webpack by Vercel' },
  'rollup':                { name: 'Rollup',            category: 'tool',    confidence: 'high', description: 'ES module bundler — ideal for library development' },
  'parcel':                { name: 'Parcel',            category: 'tool',    confidence: 'high', description: 'Zero-configuration web application bundler' },
  'swc':                   { name: 'SWC',               category: 'tool',    confidence: 'high', description: 'Rust-based JavaScript/TypeScript compiler — 20x faster than Babel' },
  'babel':                 { name: 'Babel',             category: 'tool',    confidence: 'high', description: 'JavaScript transpiler for backward compatibility' },

  // AI / ML
  'openai':                { name: 'OpenAI SDK',        category: 'library', confidence: 'high', description: 'Official OpenAI API client for GPT models' },
  '@anthropic-ai/sdk':     { name: 'Anthropic SDK',     category: 'library', confidence: 'high', description: 'Official Claude API client by Anthropic' },
  'langchain':             { name: 'LangChain',         category: 'library', confidence: 'high', description: 'Framework for building LLM-powered applications and chains' },
  '@langchain/core':       { name: 'LangChain',         category: 'library', confidence: 'high', description: 'Core LangChain primitives and abstractions' },
  'llamaindex':            { name: 'LlamaIndex',        category: 'library', confidence: 'high', description: 'Data framework for LLM apps — RAG and document Q&A' },
  'ai':                    { name: 'Vercel AI SDK',     category: 'library', confidence: 'high', description: 'Vercel\'s AI SDK for streaming LLM responses in React' },
  'replicate':             { name: 'Replicate',         category: 'library', confidence: 'high', description: 'Run AI models via API — Llama, Stable Diffusion, etc.' },
  '@huggingface/inference':{ name: 'HuggingFace',       category: 'library', confidence: 'high', description: 'HuggingFace Inference API client' },
  'tensorflow':            { name: 'TensorFlow.js',     category: 'library', confidence: 'high', description: 'Machine learning in JavaScript — browser and Node.js' },
  '@tensorflow/tfjs':      { name: 'TensorFlow.js',     category: 'library', confidence: 'high', description: 'TensorFlow for JavaScript' },
  'brain.js':              { name: 'Brain.js',          category: 'library', confidence: 'high', description: 'Neural networks in JavaScript' },

  // Realtime
  'socket.io':             { name: 'Socket.IO',         category: 'library', confidence: 'high', description: 'Real-time bidirectional event-based communication' },
  'ws':                    { name: 'WebSocket (ws)',     category: 'library', confidence: 'high', description: 'WebSocket implementation for Node.js' },
  '@supabase/realtime':    { name: 'Supabase Realtime', category: 'library', confidence: 'high', description: 'Listen to database changes in real-time' },
  'pusher':                { name: 'Pusher',            category: 'library', confidence: 'high', description: 'Hosted real-time messaging API' },
  'ably':                  { name: 'Ably',              category: 'library', confidence: 'high', description: 'Real-time messaging infrastructure' },

  // Cloud / Infrastructure
  'aws-sdk':               { name: 'AWS SDK',           category: 'cloud',   confidence: 'high', description: 'Amazon Web Services SDK for Node.js' },
  '@aws-sdk/client-s3':    { name: 'AWS S3',            category: 'cloud',   confidence: 'high', description: 'AWS Simple Storage Service client' },
  '@google-cloud/storage': { name: 'Google Cloud',      category: 'cloud',   confidence: 'high', description: 'Google Cloud Storage client library' },
  '@azure/storage-blob':   { name: 'Azure',             category: 'cloud',   confidence: 'high', description: 'Microsoft Azure Blob Storage client' },
  'cloudinary':            { name: 'Cloudinary',        category: 'cloud',   confidence: 'high', description: 'Cloud media management — image/video upload and optimization' },
  'stripe':                { name: 'Stripe',            category: 'library', confidence: 'high', description: 'Payment processing API — accept cards and global payments' },
  '@stripe/stripe-js':     { name: 'Stripe.js',        category: 'library', confidence: 'high', description: 'Stripe client-side payment library' },
  'twilio':                { name: 'Twilio',            category: 'library', confidence: 'high', description: 'SMS, voice, and messaging API' },
  'nodemailer':            { name: 'Nodemailer',        category: 'library', confidence: 'high', description: 'Email sending for Node.js applications' },
  'resend':                { name: 'Resend',            category: 'library', confidence: 'high', description: 'Email API for developers' },
  '@sendgrid/mail':        { name: 'SendGrid',          category: 'library', confidence: 'high', description: 'SendGrid email delivery API' },

  // Queues & Background Jobs
  'bull':                  { name: 'Bull',              category: 'library', confidence: 'high', description: 'Redis-based queue for background jobs in Node.js' },
  'bullmq':                { name: 'BullMQ',            category: 'library', confidence: 'high', description: 'Premium message queue based on Redis' },
  'agenda':                { name: 'Agenda',            category: 'library', confidence: 'high', description: 'Job scheduling for Node.js using MongoDB' },
  'bee-queue':             { name: 'Bee Queue',         category: 'library', confidence: 'high', description: 'Fast Redis-backed job queue' },

  // Monitoring
  '@sentry/node':          { name: 'Sentry',            category: 'tool',    confidence: 'high', description: 'Error monitoring and performance tracking' },
  '@sentry/nextjs':        { name: 'Sentry',            category: 'tool',    confidence: 'high', description: 'Sentry error monitoring for Next.js' },
  'pino':                  { name: 'Pino',              category: 'library', confidence: 'high', description: 'Extremely fast JSON logger for Node.js' },
  'winston':               { name: 'Winston',           category: 'library', confidence: 'high', description: 'Multi-transport async logging library' },
};

// ── Python packages (requirements.txt) ───────────────────
const PYTHON_PACKAGES: Record<string, TechItem> = {
  'fastapi':       { name: 'FastAPI',          category: 'framework', confidence: 'high', description: 'Modern async Python API framework with automatic OpenAPI docs' },
  'django':        { name: 'Django',           category: 'framework', confidence: 'high', description: 'High-level Python web framework — batteries included' },
  'flask':         { name: 'Flask',            category: 'framework', confidence: 'high', description: 'Lightweight WSGI micro-framework for Python' },
  'starlette':     { name: 'Starlette',        category: 'framework', confidence: 'high', description: 'Lightweight ASGI framework/toolkit — base of FastAPI' },
  'tornado':       { name: 'Tornado',          category: 'framework', confidence: 'high', description: 'Python web framework with async networking' },
  'aiohttp':       { name: 'aiohttp',          category: 'framework', confidence: 'high', description: 'Async HTTP client/server for Python' },
  'litestar':      { name: 'Litestar',         category: 'framework', confidence: 'high', description: 'Performant async Python API framework' },
  'sanic':         { name: 'Sanic',            category: 'framework', confidence: 'high', description: 'Async Python web server and framework' },
  'sqlalchemy':    { name: 'SQLAlchemy',       category: 'database',  confidence: 'high', description: 'Python SQL toolkit and ORM — the most used Python ORM' },
  'alembic':       { name: 'Alembic',          category: 'database',  confidence: 'high', description: 'Database migrations for SQLAlchemy' },
  'tortoise-orm':  { name: 'Tortoise ORM',     category: 'database',  confidence: 'high', description: 'Async ORM for Python inspired by Django ORM' },
  'peewee':        { name: 'Peewee',           category: 'database',  confidence: 'high', description: 'Small and expressive Python ORM' },
  'motor':         { name: 'Motor (MongoDB)',   category: 'database',  confidence: 'high', description: 'Async MongoDB driver for Python/asyncio' },
  'pymongo':       { name: 'PyMongo',          category: 'database',  confidence: 'high', description: 'Official MongoDB driver for Python' },
  'redis':         { name: 'Redis (Python)',    category: 'database',  confidence: 'high', description: 'Redis client for Python' },
  'psycopg2':      { name: 'PostgreSQL',        category: 'database',  confidence: 'high', description: 'PostgreSQL adapter for Python (psycopg2)' },
  'psycopg':       { name: 'PostgreSQL',        category: 'database',  confidence: 'high', description: 'PostgreSQL adapter for Python (psycopg3)' },
  'asyncpg':       { name: 'PostgreSQL',        category: 'database',  confidence: 'high', description: 'Fast async PostgreSQL driver for Python' },
  'pydantic':      { name: 'Pydantic',         category: 'library',   confidence: 'high', description: 'Data validation using Python type hints — used by FastAPI' },
  'celery':        { name: 'Celery',           category: 'library',   confidence: 'high', description: 'Distributed task queue for Python' },
  'pytest':        { name: 'pytest',           category: 'testing',   confidence: 'high', description: 'Python testing framework' },
  'httpx':         { name: 'HTTPX',            category: 'library',   confidence: 'high', description: 'Async HTTP client for Python' },
  'requests':      { name: 'Requests',         category: 'library',   confidence: 'high', description: 'Simple HTTP library for Python' },
  'numpy':         { name: 'NumPy',            category: 'library',   confidence: 'high', description: 'Fundamental package for scientific computing in Python' },
  'pandas':        { name: 'Pandas',           category: 'library',   confidence: 'high', description: 'Data analysis and manipulation library' },
  'scikit-learn':  { name: 'Scikit-learn',     category: 'library',   confidence: 'high', description: 'Machine learning library for Python' },
  'tensorflow':    { name: 'TensorFlow',       category: 'library',   confidence: 'high', description: 'Google\'s deep learning framework' },
  'torch':         { name: 'PyTorch',          category: 'library',   confidence: 'high', description: 'Facebook\'s deep learning framework' },
  'transformers':  { name: 'HuggingFace Transformers', category: 'library', confidence: 'high', description: 'State-of-the-art NLP models (BERT, GPT, etc.)' },
  'langchain':     { name: 'LangChain',        category: 'library',   confidence: 'high', description: 'Python framework for LLM-powered applications' },
  'openai':        { name: 'OpenAI SDK',       category: 'library',   confidence: 'high', description: 'Official OpenAI Python client' },
  'anthropic':     { name: 'Anthropic SDK',    category: 'library',   confidence: 'high', description: 'Official Claude API Python client' },
  'boto3':         { name: 'AWS SDK (boto3)',   category: 'cloud',     confidence: 'high', description: 'Amazon Web Services SDK for Python' },
  'uvicorn':       { name: 'Uvicorn',          category: 'runtime',   confidence: 'high', description: 'Lightning-fast ASGI server for Python' },
  'gunicorn':      { name: 'Gunicorn',         category: 'runtime',   confidence: 'high', description: 'Python WSGI HTTP server for Unix' },
  'dramatiq':      { name: 'Dramatiq',         category: 'library',   confidence: 'high', description: 'Background task processing for Python' },
  'rq':            { name: 'RQ (Redis Queue)', category: 'library',   confidence: 'high', description: 'Simple Python library for queueing jobs using Redis' },
  'passlib':       { name: 'Passlib',          category: 'library',   confidence: 'high', description: 'Password hashing library for Python' },
  'python-jose':   { name: 'JWT (python-jose)', category: 'library',  confidence: 'high', description: 'JOSE implementation for Python — JWT signing and verification' },
  'pyjwt':         { name: 'JWT (PyJWT)',      category: 'library',   confidence: 'high', description: 'JSON Web Token implementation for Python' },
};

// ── Go modules ────────────────────────────────────────────
const GO_MODULES: Record<string, TechItem> = {
  'gin-gonic/gin':     { name: 'Gin',          category: 'framework', confidence: 'high', description: 'High-performance HTTP web framework for Go' },
  'gorilla/mux':       { name: 'Gorilla Mux',  category: 'framework', confidence: 'high', description: 'Powerful URL router and dispatcher for Go' },
  'labstack/echo':     { name: 'Echo',         category: 'framework', confidence: 'high', description: 'High performance, extensible Go web framework' },
  'go-fiber/fiber':    { name: 'Fiber',        category: 'framework', confidence: 'high', description: 'Express-inspired web framework for Go' },
  'chi-v5':            { name: 'Chi',          category: 'framework', confidence: 'high', description: 'Lightweight, idiomatic Go HTTP router' },
  'gorm.io/gorm':      { name: 'GORM',         category: 'database',  confidence: 'high', description: 'The fantastic ORM library for Go' },
  'go-redis/redis':    { name: 'Redis (Go)',    category: 'database',  confidence: 'high', description: 'Redis client for Go' },
  'lib/pq':            { name: 'PostgreSQL',   category: 'database',  confidence: 'high', description: 'PostgreSQL driver for Go' },
  'jackc/pgx':         { name: 'PostgreSQL',   category: 'database',  confidence: 'high', description: 'PostgreSQL driver and toolkit for Go' },
  'golang-jwt/jwt':    { name: 'JWT (Go)',      category: 'library',   confidence: 'high', description: 'JSON Web Token implementation for Go' },
};

// ── Java/Maven packages ───────────────────────────────────
const JAVA_PACKAGES: Record<string, TechItem> = {
  'spring-boot':           { name: 'Spring Boot',      category: 'framework', confidence: 'high', description: 'Convention-over-configuration Java framework for microservices' },
  'spring-web':            { name: 'Spring MVC',       category: 'framework', confidence: 'high', description: 'Spring Model-View-Controller web framework' },
  'spring-data-jpa':       { name: 'Spring Data JPA',  category: 'database',  confidence: 'high', description: 'Repository abstraction over JPA/Hibernate' },
  'spring-security':       { name: 'Spring Security',  category: 'library',   confidence: 'high', description: 'Authentication and access control for Spring apps' },
  'hibernate-core':        { name: 'Hibernate ORM',    category: 'database',  confidence: 'high', description: 'Most popular Java ORM framework' },
  'quarkus':               { name: 'Quarkus',          category: 'framework', confidence: 'high', description: 'Kubernetes-native Java framework — fast startup, low memory' },
  'micronaut':             { name: 'Micronaut',        category: 'framework', confidence: 'high', description: 'JVM framework for microservices with compile-time DI' },
};

// ── Ruby gems ─────────────────────────────────────────────
const RUBY_GEMS: Record<string, TechItem> = {
  'rails':     { name: 'Ruby on Rails', category: 'framework', confidence: 'high', description: 'Full-stack MVC framework — convention over configuration' },
  'sinatra':   { name: 'Sinatra',       category: 'framework', confidence: 'high', description: 'Lightweight DSL for web apps in Ruby' },
  'devise':    { name: 'Devise',        category: 'library',   confidence: 'high', description: 'Flexible authentication solution for Rails' },
  'sidekiq':   { name: 'Sidekiq',      category: 'library',   confidence: 'high', description: 'Background job processing for Ruby using Redis' },
};

// ── PHP packages ──────────────────────────────────────────
const PHP_PACKAGES: Record<string, TechItem> = {
  'laravel/framework': { name: 'Laravel',   category: 'framework', confidence: 'high', description: 'Elegant PHP web framework with expressive syntax' },
  'symfony/symfony':   { name: 'Symfony',   category: 'framework', confidence: 'high', description: 'PHP framework and set of reusable components' },
  'slim/slim':         { name: 'Slim',      category: 'framework', confidence: 'high', description: 'Lightweight PHP micro-framework' },
};

// ── Main detection function ───────────────────────────────
export function detectTechStack(files: Record<string, string>): TechStackResult {
  const detected = new Map<string, TechItem>();
  const filenames = Object.keys(files);

  function add(item: TechItem, version?: string) {
    if (!detected.has(item.name)) {
      detected.set(item.name, version ? { ...item, version } : item);
    }
  }

  // 1. Detect languages from file extensions (count occurrences)
  const extCounts: Record<string, number> = {};
  for (const f of filenames) {
    const ext = f.split('.').pop()?.toLowerCase() || '';
    const basename = f.split('/').pop() || '';
    // Skip test/build/vendor files for language counting
    if (/node_modules|vendor|dist|build|\.next|__pycache__/.test(f)) continue;
    if (EXT_TO_LANGUAGE[ext]) extCounts[ext] = (extCounts[ext] || 0) + 1;
    if (EXT_TO_LANGUAGE[basename]) extCounts[basename] = (extCounts[basename] || 0) + 1;
  }

  // Add languages with more than 1 file (avoid false positives)
  for (const [ext, count] of Object.entries(extCounts)) {
    const lang = EXT_TO_LANGUAGE[ext];
    if (lang && count >= 1) add(lang);
  }

  // 2. Detect from config files
  for (const filename of filenames) {
    const basename = filename.split('/').pop() || '';
    const withoutExt = basename.replace(/\.(ts|js|json|yaml|yml|toml)$/, '');

    // Exact match
    if (CONFIG_FILE_SIGNATURES[basename]) add(CONFIG_FILE_SIGNATURES[basename]);
    if (CONFIG_FILE_SIGNATURES[withoutExt]) add(CONFIG_FILE_SIGNATURES[withoutExt]);

    // Path-based matches (e.g. .github/workflows, k8s/, terraform/)
    for (const [sig, item] of Object.entries(CONFIG_FILE_SIGNATURES)) {
      if (filename.includes(sig)) add(item);
    }
  }

  // 3. Parse package.json (most important for JS/TS projects)
  const pkgJsonPath = filenames.find(f => {
    const parts = f.split('/');
    return parts[parts.length - 1] === 'package.json' && parts.length <= 3;
  });
  const pkgJsonContent = pkgJsonPath ? files[pkgJsonPath] : files['package.json'];

  if (pkgJsonContent) {
    try {
      const pkg = JSON.parse(pkgJsonContent);
      const allDeps: Record<string, string> = {
        ...pkg.dependencies,
        ...pkg.devDependencies,
        ...pkg.peerDependencies,
      };

      for (const [dep, version] of Object.entries(allDeps)) {
        const ver = String(version).replace(/[\^~>=<]/g, '').split(' ')[0];
        // Exact match
        if (NPM_PACKAGES[dep]) { add(NPM_PACKAGES[dep], ver); continue; }
        // Prefix match for scoped packages
        for (const [key, item] of Object.entries(NPM_PACKAGES)) {
          if (dep === key || dep.startsWith(key + '/') || dep.endsWith('/' + key)) {
            add(item, ver); break;
          }
        }
      }
    } catch {}
  }

  // 4. Parse requirements.txt (Python)
  const reqFiles = filenames.filter(f => f.endsWith('requirements.txt') || f.endsWith('requirements-dev.txt'));
  for (const reqFile of reqFiles) {
    const content = files[reqFile] || '';
    for (const line of content.split('\n')) {
      const clean = line.trim().toLowerCase().split(/[>=<!;\[#]/)[0].trim().replace(/_/g, '-');
      if (!clean) continue;
      if (PYTHON_PACKAGES[clean]) { add(PYTHON_PACKAGES[clean]); continue; }
      // Partial match
      for (const [key, item] of Object.entries(PYTHON_PACKAGES)) {
        if (clean === key || clean.startsWith(key)) { add(item); break; }
      }
    }
  }

  // 5. Parse pyproject.toml (Poetry / modern Python)
  const pyproject = files['pyproject.toml'] || files[filenames.find(f => f.endsWith('pyproject.toml')) || ''];
  if (pyproject) {
    for (const [key, item] of Object.entries(PYTHON_PACKAGES)) {
      if (new RegExp(`["']?${key}["']?\\s*=`, 'i').test(pyproject)) add(item);
    }
  }

  // 6. Parse go.mod
  const goMod = files['go.mod'] || files[filenames.find(f => f.endsWith('go.mod')) || ''];
  if (goMod) {
    for (const [key, item] of Object.entries(GO_MODULES)) {
      if (goMod.includes(key)) add(item);
    }
  }

  // 7. Parse pom.xml (Maven/Java)
  const pomXml = files['pom.xml'] || files[filenames.find(f => f.endsWith('pom.xml')) || ''];
  if (pomXml) {
    for (const [key, item] of Object.entries(JAVA_PACKAGES)) {
      if (pomXml.includes(key)) add(item);
    }
  }

  // 8. Parse Gemfile (Ruby)
  const gemfile = files['Gemfile'] || files[filenames.find(f => f.endsWith('Gemfile')) || ''];
  if (gemfile) {
    for (const [key, item] of Object.entries(RUBY_GEMS)) {
      if (gemfile.includes(key)) add(item);
    }
  }

  // 9. Parse composer.json (PHP)
  const composerJson = files['composer.json'];
  if (composerJson) {
    try {
      const composer = JSON.parse(composerJson);
      const deps = { ...composer.require, ...composer['require-dev'] };
      for (const dep of Object.keys(deps)) {
        if (PHP_PACKAGES[dep]) add(PHP_PACKAGES[dep]);
      }
    } catch {}
  }

  // 10. Code-content based detection for pasted snippets
  const allCode = Object.values(files).join('\n');
  if (detected.size <= 2) {
    if (/import\s+java\.|System\.out\.|public\s+class\s+\w+|@SpringBootApplication/m.test(allCode)) add({ name: 'Java', category: 'language', confidence: 'high', description: 'Java source code detected' });
    if (/using\s+System;|Console\.Write|namespace\s+\w+/m.test(allCode)) add({ name: 'C#', category: 'language', confidence: 'high', description: 'C# source code detected' });
    if (/^package\s+\w+\s*$|^func\s+\w+\s*\(/m.test(allCode)) add({ name: 'Go', category: 'language', confidence: 'high', description: 'Go source code detected' });
    if (/^fn\s+main\s*\(\)|use\s+std::/m.test(allCode)) add({ name: 'Rust', category: 'language', confidence: 'high', description: 'Rust source code detected' });
    if (/from\s+fastapi|FastAPI\(\)|@app\.get|@router\./i.test(allCode)) add({ name: 'FastAPI', category: 'framework', confidence: 'high', description: 'FastAPI Python framework detected' });
    if (/from\s+flask\s+import|Flask\(__name__\)/i.test(allCode)) add({ name: 'Flask', category: 'framework', confidence: 'high', description: 'Flask Python framework detected' });
    if (/from\s+django|urlpatterns\s*=/i.test(allCode)) add({ name: 'Django', category: 'framework', confidence: 'high', description: 'Django Python framework detected' });
  }

  // 11. Docker detection from file content
  if (filenames.some(f => f.endsWith('Dockerfile') || f === 'Dockerfile')) {
    if (!detected.has('Docker')) add({ name: 'Docker', category: 'tool', confidence: 'high', description: 'Containerization — packages app and dependencies into containers' });
  }

  // Build results
  const items = Array.from(detected.values());

  // Determine primary language (prioritize by file count)
  const languages = items.filter(i => i.category === 'language');
  const primaryLang = (() => {
    // Pick the language with the most source files
    let best = languages[0]?.name || 'Unknown';
    let bestCount = 0;
    const langExtMap: Record<string, string[]> = {
      'TypeScript': ['ts','tsx'], 'JavaScript': ['js','jsx','mjs'],
      'Python': ['py'], 'Java': ['java'], 'Kotlin': ['kt'],
      'Go': ['go'], 'Rust': ['rs'], 'Ruby': ['rb'],
      'PHP': ['php'], 'C#': ['cs'], 'C++': ['cpp','cc','cxx'],
      'C': ['c'], 'Swift': ['swift'], 'Dart': ['dart'],
    };
    for (const lang of languages) {
      const exts = langExtMap[lang.name] || [];
      const count = filenames.filter(f => exts.some(e => f.endsWith(`.${e}`))).length;
      if (count > bestCount) { bestCount = count; best = lang.name; }
    }
    return best;
  })();

  const frameworks = items.filter(i => i.category === 'framework').map(i => i.name);
  const databases = items.filter(i => i.category === 'database').map(i => i.name);

  const summary = [
    `${frameworks.length > 0 ? frameworks[0] : primaryLang} project`,
    databases.length > 0 ? `with ${databases.slice(0,2).join(' and ')}` : '',
    `— ${items.length} technologies detected across ${filenames.length} files`,
  ].filter(Boolean).join(' ');

  return { items, primaryLanguage: primaryLang, frameworks, databases, summary };
}
# CodeIntel — Codebase Intelligence Platform

> Upload any codebase → Get instant architecture insights, tech stack analysis, security review, and interview prep.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Features

| Feature | Description |
|---|---|
| 🔍 Tech Stack Detection | Auto-detects languages, frameworks, databases, tools from 40+ signatures |
| 🏗️ Architecture Analysis | Pattern detection, layer mapping, Mermaid.js diagrams |
| 💡 Concept Detection | Explains JWT, auth, caching, ORM, REST, async, Docker, RAG in plain English |
| 🔐 Security Analysis | Scores 8 security dimensions — bcrypt, JWT, CORS, Helmet, rate limiting, input validation |
| 📋 Interview Prep | Auto-generates project-specific questions with sample answers |
| 📊 Language Distribution | Visual breakdown of code by language |

## Supported Inputs

- **ZIP file** — any project archive
- **GitHub URL** — public repositories (auto-downloads)
- **Paste code** — any code snippet

## Supported Languages / Stacks

JavaScript, TypeScript, Python, Java, Go, Rust, Ruby, PHP, Dart/Flutter, C/C++, C#

Frameworks: React, Next.js, Vue, Nuxt, Angular, Svelte, Express, FastAPI, Flask, Django, NestJS, Spring Boot, and more.

## Architecture

```
app/
├── page.tsx              # Main UI (upload → results)
├── api/analyze/route.ts  # Analysis API endpoint
├── globals.css           # Design system

components/
├── UploadZone.tsx        # File upload (ZIP, GitHub URL, paste)
├── ResultsView.tsx       # Tabbed results UI
└── sections/
    ├── OverviewSection.tsx
    ├── TechStackSection.tsx
    ├── ArchitectureSection.tsx
    ├── ConceptsSection.tsx
    ├── SecuritySection.tsx
    └── InterviewSection.tsx

lib/analysis/
├── analyzer.ts            # Orchestrates all analysis
├── techStack.ts           # 40+ tech signature detection
├── conceptDetector.ts     # 14 concept patterns
├── securityAnalyzer.ts    # 8 security checks
├── architectureAnalyzer.ts # Pattern + Mermaid diagram generation
├── interviewGenerator.ts  # Question + study guide generation
└── fileExtractor.ts       # ZIP extraction + file tree
```

## Deployment

```bash
# Vercel (recommended)
vercel deploy

# Or build manually
npm run build
npm start
```

## Adding AI (Optional)

To add the "Ask AI" feature, call the OpenRouter API from a new API route:

```typescript
// app/api/ask/route.ts
const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
  headers: { Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}` },
  body: JSON.stringify({
    model: 'openai/gpt-4o-mini',
    messages: [{ role: 'user', content: `About this project: ${summary}\n\nQuestion: ${question}` }]
  })
});
```

No database needed. All analysis is stateless.

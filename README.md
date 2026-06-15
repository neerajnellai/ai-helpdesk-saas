# LuminaDesk — AI-Native Helpdesk Platform

> **Resolution at the speed of thought.** An omnichannel customer support platform powered by autonomous AI agents that triage, draft, and resolve tickets before your agents even open them.

---

## Overview

LuminaDesk is a full-stack SaaS helpdesk application built with a modern React frontend and a Java backend. It integrates Anthropic's Claude AI to automate ticket triage and response drafting, giving support teams a significant productivity boost across all their communication channels.

## Features

- **Omnichannel Inbox** — Unified view of tickets from email, chat, phone, and web
- **AI-Powered Drafts** — Claude AI generates context-aware reply drafts instantly
- **Ticket Management** — Full lifecycle management with status, priority, tags, and time logging
- **Customer Portal** — Self-service portal for customers to track their own tickets
- **Knowledge Base** — Centralized documentation to power AI responses and agent lookups
- **Reports & Analytics** — Real-time metrics dashboard with resolution rates and SLA tracking
- **Settings & Canned Responses** — Team-level configuration, templated replies, and workflow automation

## Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| React 19 + TypeScript | UI framework |
| TanStack Start (SSR) | Full-stack React framework with file-based routing |
| TanStack Query | Server state management & data fetching |
| Tailwind CSS v4 | Utility-first styling |
| Radix UI + shadcn/ui | Accessible, headless component primitives |
| Recharts | Analytics dashboards |
| Vite | Bundler & dev server |

### Backend
| Technology | Purpose |
|---|---|
| Java + Spring Boot | REST API server |
| Maven | Build & dependency management |

### AI
| Technology | Purpose |
|---|---|
| Anthropic Claude SDK | AI-generated ticket drafts and intelligent triage |

## Project Structure

```
├── src/
│   ├── routes/
│   │   ├── app/
│   │   │   ├── inbox.tsx          # Main support inbox
│   │   │   ├── tickets.tsx        # Ticket list & management
│   │   │   ├── customers.tsx      # Customer profiles
│   │   │   ├── knowledge-base.tsx # KB articles
│   │   │   ├── reports.tsx        # Analytics dashboard
│   │   │   └── settings.tsx       # Team settings
│   │   ├── index.tsx              # Landing page
│   │   ├── login.tsx              # Authentication
│   │   └── portal.tsx             # Customer self-service portal
│   ├── components/                # Shared UI components
│   ├── hooks/                     # Custom React hooks
│   └── lib/
│       ├── api/                   # API client & type definitions
│       ├── ai.functions.ts        # Claude AI integration
│       ├── auth.ts                # Authentication helpers
│       └── canned-responses.ts    # Template management
└── backend/                       # Java Spring Boot API
```

## Getting Started

### Prerequisites
- Node.js 20+
- Java 17+
- Maven 3.8+

### Frontend

```bash
npm install
npm run dev
```

### Backend

```bash
cd backend
mvn spring-boot:run
```

The app will be available at `http://localhost:3000`.

## Key Engineering Highlights

- **SSR with TanStack Start** — Server-side rendering for faster initial load and better SEO
- **AI integration** — Real-time Claude API calls for intelligent draft generation within the inbox
- **Type-safe API layer** — Fully typed API client with shared types across components
- **Accessible component system** — Built on Radix UI primitives ensuring WCAG compliance out of the box
- **Full-stack monorepo** — React frontend and Java backend co-located for streamlined development

---

Built with ❤️ using React, Java, and Claude AI.

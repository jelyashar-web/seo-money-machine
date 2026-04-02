# System Architecture

## Overview

SEO Money Machine is built with a modern, scalable architecture:

```
┌─────────────────────────────────────────────────────────────┐
│                        Client Layer                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │    Browser   │  │    Mobile    │  │     Bot      │     │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘     │
└─────────┼─────────────────┼─────────────────┼───────────────┘
          │                 │                 │
          └─────────────────┼─────────────────┘
                            │
┌───────────────────────────▼───────────────────────────────┐
│                      CDN (Cloudflare)                      │
│         Caching | SSL | DDoS Protection | Image Opt        │
└───────────────────────────┬───────────────────────────────┘
                            │
┌───────────────────────────▼───────────────────────────────┐
│                    Next.js 15 App                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │     SSR      │  │     ISR      │  │  Static Gen  │     │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘     │
└─────────┼─────────────────┼─────────────────┼───────────┘
          │                 │                 │
          └─────────────────┼─────────────────┘
                            │
          ┌─────────────────┼─────────────────┐
          │                 │                 │
┌─────────▼──────┐  ┌───────▼──────┐  ┌──────▼──────┐
│   Supabase     │  │   Ollama    │  │   OpenAI    │
│   (Postgres)   │  │   Cloud     │  │   (Backup)  │
└────────────────┘  └─────────────┘  └─────────────┘
```

## Component Architecture

### 1. Frontend Layer

```typescript
// app/layout.tsx - Root Layout
RootLayout
├── Metadata Provider (SEO)
├── RTL Direction (dir="rtl")
├── Global Styles (Tailwind)
└── children (Page Content)

// Component Hierarchy
Page
├── Header (Navigation)
│   └── Mobile Menu
├── Main Content
│   ├── Hero Section
│   ├── Content Grid
│   └── CTAs
└── Footer
    └── Newsletter Form
```

### 2. Data Flow

```
User Request
    │
    ▼
┌──────────────┐
│ Next.js App  │
│   Router     │
└──────┬───────┘
       │
       ▼
┌──────────────┐    Cache Miss    ┌──────────────┐
│   Cache      │─────────────────▶│   Supabase   │
│   (Redis)    │◀────────────────│   (Postgres) │
└──────┬───────┘    Cache Hit     └──────────────┘
       │
       ▼
┌──────────────┐
│   Render     │
│   (React)    │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│   Client     │
│   Browser    │
└──────────────┘
```

### 3. AI Pipeline

```
Content Generation Flow:

Scheduler Trigger
       │
       ▼
┌──────────────┐
│   Keyword    │
│   Research   │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│   Outline    │
│   Generator  │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│   Content    │
│   Writer     │◀── Ollama (kimi-k2.5)
└──────┬───────┘
       │
       ▼
┌──────────────┐
│   SEO        │◀── mistral-large-3
│   Optimizer  │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│   Internal   │◀── linker.ts
│   Links      │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│   Publish    │
│   to DB      │
└──────────────┘
```

## Database Schema

### Entity Relationship Diagram

```
users ||--o{ posts : writes
users ||--o{ leads : manages
posts ||--o{ traffic_logs : generates
posts ||--o{ revenue_logs : earns
posts ||--o{ backlinks : has
posts }o--|| categories : belongs_to
```

### Key Tables

| Table | Purpose | Key Fields |
|-------|---------|------------|
| `posts` | Blog content | title, slug, content, seo_title, meta_description, status |
| `users` | User accounts | email, role, full_name |
| `traffic_logs` | Analytics | post_id, page_views, unique_visitors, source |
| `revenue_logs` | Monetization | post_id, source, amount, clicks |
| `backlinks` | Link marketplace | url, domain_authority, price, status |
| `leads` | Lead capture | name, email, source, status |
| `keywords` | SEO keywords | keyword, search_volume, difficulty |

## Security Architecture

### Authentication Flow

```
Login Request
     │
     ▼
┌──────────────┐
│   Supabase   │
│   Auth       │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│   JWT Token  │
│   Issued     │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│   RLS        │
│   Policies   │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│   Database   │
│   Access     │
└──────────────┘
```

### RLS Policies

```sql
-- Example: Posts RLS
CREATE POLICY "Public can view published posts"
    ON posts FOR SELECT
    USING (status = 'published');

CREATE POLICY "Authors can edit own posts"
    ON posts FOR UPDATE
    USING (author_id = auth.uid());
```

## Performance Optimizations

### Caching Strategy

| Layer | Technology | TTL | Purpose |
|-------|-----------|-----|---------|
| CDN | Cloudflare | 1 hour | Static assets |
| Edge | Next.js ISR | 1 hour | Page content |
| Application | React Cache | 5 min | API responses |
| Database | Redis | 1 hour | Query results |

### ISR Configuration

```typescript
// Time-based revalidation
export const revalidate = 3600 // 1 hour

// Tag-based invalidation
revalidateTag('posts')
revalidatePath('/blog/[slug]')
```

## Scalability

### Horizontal Scaling

```
                    ┌──────────────┐
                    │   Load       │
                    │   Balancer   │
                    └──────┬───────┘
                           │
           ┌───────────────┼───────────────┐
           │               │               │
    ┌──────▼──────┐ ┌──────▼──────┐ ┌──────▼──────┐
    │  Next.js    │ │  Next.js    │ │  Next.js    │
    │  Instance 1 │ │  Instance 2 │ │  Instance N │
    └──────┬──────┘ └──────┬──────┘ └──────┬──────┘
           │               │               │
           └───────────────┼───────────────┘
                           │
                    ┌──────▼──────┐
                    │   Shared    │
                    │   Cache     │
                    │  (Redis)    │
                    └─────────────┘
```

### Database Scaling

- **Read Replicas** - For analytics queries
- **Connection Pooling** - PgBouncer
- **Indexing** - All query fields indexed

## Monitoring

### Metrics Tracked

| Metric | Tool | Alert Threshold |
|--------|------|-----------------|
| LCP | Vercel Analytics | > 2.5s |
| INP | Web Vitals | > 200ms |
| CLS | Web Vitals | > 0.1 |
| API Errors | Sentry | > 1% |
| DB Connections | Supabase | > 80% |

## Deployment Architecture

```
Development
     │
     ▼
┌──────────────┐
│   Git Push   │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│   GitHub     │
│   Actions    │
└──────┬───────┘
       │
       ▼
┌──────────────┐     ┌──────────────┐
│    Test      │────▶│   Staging    │
└──────────────┘     └──────────────┘
                            │
                            ▼
                     ┌──────────────┐
                     │  Production  │
                     └──────────────┘
```

---

## Technology Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Framework | Next.js | 15.x |
| Language | TypeScript | 5.x |
| Styling | Tailwind CSS | 3.x |
| Database | Supabase | Latest |
| AI | Ollama Cloud | API |
| Auth | Supabase Auth | Latest |
| Deployment | Docker + Vercel | - |
| Monitoring | Vercel Analytics | - |

---

## Future Roadmap

### Phase 2 (Q2 2025)
- [ ] Multi-language support (EN/AR)
- [ ] AI Image Generation integration
- [ ] Advanced analytics dashboard
- [ ] Newsletter automation

### Phase 3 (Q3 2025)
- [ ] Plugin system
- [ ] API rate limiting
- [ ] Advanced caching
- [ ] Mobile app (React Native)

---

*Last updated: April 2025*

---
task: Build SEO monetization and automation system
slug: 20260402-094500_seo-monetization-system
effort: comprehensive
phase: build
progress: 0/80
mode: interactive
started: 2026-04-02T09:45:00Z
updated: 2026-04-02T09:48:00Z
---

## Context

This is a comprehensive monetization and automation system for a Hebrew RTL SEO Blog. The user wants to build a complete money-machine that includes ad monetization, affiliate tracking, backlink marketplace, content scheduling, WhatsApp automation, and analytics tracking. All components must be working code with no placeholders, following the Nine Articles of Development.

### Request Analysis

**Explicitly Requested:**
- Monetization modules (ads, affiliate, backlinks)
- Daily content scheduler with node-cron
- WhatsApp webhook handler with Hebrew CTA templates
- API routes for content generation, backlink marketplace, leads, analytics
- WhatsApp client integration using whatsapp-web.js
- Analytics tracking functions
- Sample Hebrew content (blog post, guide, cluster article)

**Quality Requirements:**
- All API routes must have Zod validation
- Rate limiting must be implemented
- WhatsApp session persistence with LocalAuth
- Scheduler throttling for rate limit prevention
- No placeholders - all working code

**Anti-Requirements (What's NOT wanted):**
- No placeholder implementations
- No Python (TypeScript only per PAI Constitution)
- No npm/yarn (use bun)

### Risks

- WhatsApp-web.js requires puppeteer which is heavy
- Rate limiting needs proper Redis/memory store
- Hebrew RTL content requires proper direction handling
- Scheduler needs persistent storage for job state
- Multiple external integrations increase complexity

## Criteria

### Monetization Module (ISC-1 to ISC-12)
- [ ] ISC-1: ads.ts exports Google AdSense integration functions
- [ ] ISC-2: ads.ts includes ad slot configuration and lazy loading
- [ ] ISC-3: ads.ts tracks ad viewability metrics
- [ ] ISC-4: affiliate.ts exports affiliate link tracking functions
- [ ] ISC-5: affiliate.ts manages affiliate link storage and retrieval
- [ ] ISC-6: affiliate.ts tracks click conversions with UTM parameters
- [ ] ISC-7: backlinks.ts exports backlink purchase flow functions
- [ ] ISC-8: backlinks.ts validates backlink URLs before purchase
- [ ] ISC-9: backlinks.ts implements admin approval workflow
- [ ] ISC-10: backlinks.ts stores backlink marketplace listings
- [ ] ISC-11: backlinks.ts handles backlink payment processing
- [ ] ISC-12: all monetization modules have TypeScript types exported

### Scheduler System (ISC-13 to ISC-20)
- [ ] ISC-13: scheduler.ts implements node-cron daily job runner
- [ ] ISC-14: scheduler.ts generates 3-5 posts per day configuration
- [ ] ISC-15: scheduler.ts integrates AI optimization for content
- [ ] ISC-16: scheduler.ts auto-publishes with internal linking
- [ ] ISC-17: scheduler.ts logs all jobs to database
- [ ] ISC-18: scheduler.ts implements throttling for rate limits
- [ ] ISC-19: scheduler.ts has retry logic for failed jobs
- [ ] ISC-20: scheduler-runner.ts wraps scheduler for execution

### WhatsApp Integration (ISC-21 to ISC-32)
- [ ] ISC-21: whatsapp.ts initializes WhatsApp client with LocalAuth
- [ ] ISC-22: whatsapp.ts handles QR code authentication flow
- [ ] ISC-23: whatsapp.ts sends messages programmatically
- [ ] ISC-24: whatsapp.ts manages session persistence
- [ ] ISC-25: route.ts implements WhatsApp webhook handler
- [ ] ISC-26: route.ts validates webhook signatures
- [ ] ISC-27: route.ts auto-replies to incoming messages
- [ ] ISC-28: route.ts implements lead qualification flow
- [ ] ISC-29: route.ts serves Hebrew CTA message templates
- [ ] ISC-30: route.ts handles webhook verification challenges
- [ ] ISC-31: route.ts logs all webhook events
- [ ] ISC-32: route.ts has error handling for WhatsApp API failures

### API Routes (ISC-33 to ISC-52)
- [ ] ISC-33: api/generate/route.ts triggers manual content generation
- [ ] ISC-34: api/generate/route.ts validates request with Zod schema
- [ ] ISC-35: api/backlinks/route.ts implements GET for marketplace listings
- [ ] ISC-36: api/backlinks/route.ts implements POST for new backlink submission
- [ ] ISC-37: api/backlinks/route.ts implements PUT for updating listings
- [ ] ISC-38: api/backlinks/route.ts implements DELETE for removing listings
- [ ] ISC-39: api/backlinks/route.ts validates all inputs with Zod
- [ ] ISC-40: api/leads/route.ts implements lead submission endpoint
- [ ] ISC-41: api/leads/route.ts validates lead data with Zod
- [ ] ISC-42: api/leads/route.ts stores leads to database
- [ ] ISC-43: api/analytics/route.ts implements event tracking endpoint
- [ ] ISC-44: api/analytics/route.ts validates analytics events with Zod
- [ ] ISC-45: api/analytics/route.ts aggregates analytics data
- [ ] ISC-46: All API routes implement rate limiting middleware
- [ ] ISC-47: All API routes return JSON responses
- [ ] ISC-48: All API routes handle errors with proper HTTP status codes
- [ ] ISC-49: All API routes have TypeScript request/response types
- [ ] ISC-50: Rate limiting uses Redis or memory store
- [ ] ISC-51: Rate limiting returns 429 status with retry-after header
- [ ] ISC-52: All routes have CORS headers configured

### Analytics Module (ISC-53 to ISC-60)
- [ ] ISC-53: analytics.ts exports event tracking functions
- [ ] ISC-54: analytics.ts tracks page views with metadata
- [ ] ISC-55: analytics.ts tracks user sessions
- [ ] ISC-56: analytics.ts aggregates daily/weekly/monthly stats
- [ ] ISC-57: analytics.ts exports revenue tracking for monetization
- [ ] ISC-58: analytics.ts exports conversion funnel analysis
- [ ] ISC-59: analytics.ts has TypeScript event type definitions
- [ ] ISC-60: analytics.ts integrates with database storage

### Content Samples (ISC-61 to ISC-72)
- [ ] ISC-61: content/blog/sample-post.mdx exists with Hebrew blog post
- [ ] ISC-62: Blog post has proper RTL direction markers
- [ ] ISC-63: Blog post includes frontmatter with SEO metadata
- [ ] ISC-64: content/guides/pillar-guide.mdx exists with Hebrew pillar content
- [ ] ISC-65: Pillar guide has comprehensive topic coverage
- [ ] ISC-66: Pillar guide includes internal link structure
- [ ] ISC-67: content/cluster/article.mdx exists with Hebrew cluster content
- [ ] ISC-68: Cluster article links to pillar guide
- [ ] ISC-69: All content has proper Hebrew text direction
- [ ] ISC-70: All content includes meta descriptions
- [ ] ISC-71: All content has canonical URLs
- [ ] ISC-72: All content has structured data markup

### Infrastructure (ISC-73 to ISC-80)
- [ ] ISC-73: package.json exists with all dependencies
- [ ] ISC-74: tsconfig.json configured for project
- [ ] ISC-75: All imports use absolute paths
- [ ] ISC-76: Database schema defined for scheduler logs
- [ ] ISC-77: Database schema defined for leads
- [ ] ISC-78: Database schema defined for backlinks
- [ ] ISC-79: Database schema defined for analytics
- [ ] ISC-80: Environment variables template (.env.example) created

## Decisions

### Architecture Decisions
- Using Next.js App Router for API routes
- SQLite for database (simple, file-based, no external service)
- Zod for all validation schemas
- node-cron for scheduling with persistence via SQLite
- whatsapp-web.js with puppeteer for WhatsApp automation
- TypeScript throughout with strict mode

### Implementation Strategy
- Build monetization modules first (foundational)
- Then analytics (needed by other modules)
- Then scheduler (uses both)
- Then WhatsApp integration
- Finally API routes (depend on all above)
- Content samples last

## Verification

Verification will be done by:
1. Checking each file exists and compiles
2. Verifying TypeScript types are correct
3. Confirming Zod schemas validate properly
4. Checking rate limiting middleware is applied
5. Verifying Hebrew RTL content renders correctly

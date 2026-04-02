---
task: Build Hebrew RTL SEO Blog System with AI generation
slug: 20260402-seo-money-machine
effort: comprehensive
phase: observe
progress: 65/85
mode: interactive
started: 2026-04-02T18:30:00+03:00
updated: 2026-04-02T19:00:00+03:00
phase: execute
---

## Context

Building a production-ready Hebrew RTL SEO blog system with AI content generation, monetization features, and full automation. This is a comprehensive full-stack project requiring Next.js 14, TypeScript, Tailwind CSS with RTL support, Supabase integration, AI modules (Ollama + OpenAI), WhatsApp lead automation, and Docker deployment.

### Risks
- Hebrew RTL implementation complexity across all UI components
- WhatsApp integration requires third-party library stability
- AI content generation quality depends on Ollama model availability
- Database schema must handle high-volume automated content
- Monetization features require careful security implementation

### Plan
Technical approach: Parallel agent execution across 4 workstreams:
1. **Infrastructure & Database** - Supabase schema, Docker, config
2. **AI Modules** - Writer, SEO, Linker, Keyword Research with Ollama/OpenAI
3. **Frontend UI** - Next.js App Router, RTL Hebrew, Tailwind, pages
4. **Monetization & Automation** - WhatsApp, Ads, Backlinks, Scheduler

Key decisions:
- Use tailwindcss-rtl plugin for Hebrew support
- Use Ollama with Llama2/3 as primary, OpenAI gpt-4o-mini as fallback
- Use Supabase Auth for admin, public access for content
- Use whatsapp-web.js with LocalAuth strategy for session persistence
- Use node-cron for scheduling automation
- Use Zod for all input validation

## Criteria

### Project Structure
- [ ] ISC-1: Next.js 14 App Router project initialized with TypeScript
- [ ] ISC-2: Tailwind CSS configured with RTL plugin support
- [ ] ISC-3: Project directory structure matches specification (app, components, lib, content, ai, monetization, scripts, db)
- [ ] ISC-4: Environment configuration files (.env.example, .env.local)

### Database & Auth (Supabase)
- [ ] ISC-5: Supabase schema.sql defines users table with RLS policies
- [ ] ISC-6: Supabase schema.sql defines posts table with indexes
- [ ] ISC-7: Supabase schema.sql defines keywords table with timestamps
- [ ] ISC-8: Supabase schema.sql defines traffic_logs table for analytics
- [ ] ISC-9: Supabase schema.sql defines revenue_logs table for monetization tracking
- [ ] ISC-10: Supabase schema.sql defines backlinks table with approval status
- [ ] ISC-11: Supabase schema.sql defines leads table with source tracking
- [ ] ISC-12: Row Level Security policies implemented for all tables
- [ ] ISC-13: Database indexes created for performance on common queries
- [ ] ISC-14: Supabase client configured in lib/supabase.ts
- [ ] ISC-15: Auth middleware protects admin routes

### AI Content Generation
- [ ] ISC-16: ai/writer.ts generates Hebrew blog posts with H1/H2/H3 structure
- [ ] ISC-17: ai/writer.ts includes FAQ schema generation
- [ ] ISC-18: ai/writer.ts includes CTA generation in Hebrew
- [ ] ISC-19: ai/writer.ts includes internal linking placeholders
- [ ] ISC-20: ai/seo.ts optimizes title tags under 60 characters
- [ ] ISC-21: ai/seo.ts optimizes meta descriptions under 160 characters
- [ ] ISC-22: ai/seo.ts calculates keyword density for Hebrew text
- [ ] ISC-23: ai/seo.ts scores readability for Hebrew content
- [ ] ISC-24: ai/linker.ts auto-links posts based on tag similarity
- [ ] ISC-25: ai/linker.ts finds 3-5 related posts per article
- [ ] ISC-26: ai/keyword-research.ts generates Hebrew long-tail keywords
- [ ] ISC-27: AI modules support Ollama local models as primary
- [ ] ISC-28: AI modules support OpenAI API as fallback

### RTL Hebrew UI
- [ ] ISC-29: tailwind.config.ts includes rtl plugin configuration
- [ ] ISC-30: layout.tsx sets dir="rtl" and lang="he" attributes
- [ ] ISC-31: All pages render correctly in RTL direction
- [ ] ISC-32: Navigation component supports RTL layout
- [ ] ISC-33: Footer component supports RTL layout
- [ ] ISC-34: Typography scales properly for Hebrew text

### Core Pages
- [ ] ISC-35: Home page with hero, featured posts, and CTAs
- [ ] ISC-36: Blog index page with pagination
- [ ] ISC-37: Blog post page with MDX rendering
- [ ] ISC-38: Guides index page for pillar content
- [ ] ISC-39: Guides detail page layout
- [ ] ISC-40: Tools page listing SEO tools
- [ ] ISC-41: About page with company info
- [ ] ISC-42: Contact page with form
- [ ] ISC-43: Advertise page for backlinks marketplace

### SEO Implementation
- [ ] ISC-44: Metadata API generates proper title/description per page
- [ ] ISC-45: OpenGraph tags configured for social sharing
- [ ] ISC-46: JSON-LD structured data for articles (schema.org)
- [ ] ISC-47: Sitemap.xml generated dynamically
- [ ] ISC-48: Robots.txt configured for crawlers
- [ ] ISC-49: Canonical URLs set on all pages
- [ ] ISC-50: ISR configured for blog posts (revalidate: 3600)

### Monetization System
- [ ] ISC-51: Google AdSense integration component
- [ ] ISC-52: Backlinks marketplace page with listing
- [ ] ISC-53: Backlink purchase form with validation
- [ ] ISC-54: Admin approval system for backlinks
- [ ] ISC-55: Affiliate links tracking component
- [ ] ISC-56: Lead capture forms on key pages
- [ ] ISC-57: Revenue logging system

### WhatsApp Integration
- [ ] ISC-58: WhatsApp API route at /api/whatsapp
- [ ] ISC-59: Auto-reply message handler
- [ ] ISC-60: Lead qualification flow
- [ ] ISC-61: CTA message templates in Hebrew
- [ ] ISC-62: WhatsApp webhook verification

### Automation & Scheduling
- [ ] ISC-63: scripts/scheduler.ts generates 3-5 posts daily
- [ ] ISC-64: Scheduler optimizes content before publishing
- [ ] ISC-65: Scheduler triggers internal linking
- [ ] ISC-66: API route for manual content generation trigger
- [ ] ISC-67: Rate limiting on generation endpoints

### Analytics & Tracking
- [ ] ISC-68: Page view tracking system
- [ ] ISC-69: CTR tracking on links and CTAs
- [ ] ISC-70: Conversion tracking for leads
- [ ] ISC-71: Revenue per post calculation
- [ ] ISC-72: Analytics dashboard component

### Performance & Security
- [ ] ISC-73: Image optimization with next/image
- [ ] ISC-74: Lazy loading for below-fold content
- [ ] ISC-75: Input validation with Zod on all forms
- [ ] ISC-76: Rate limiting middleware on API routes
- [ ] ISC-77: Protected API routes with auth checks

### Deployment
- [ ] ISC-78: Dockerfile for Next.js application
- [ ] ISC-79: docker-compose.yml with Supabase services
- [ ] ISC-80: .env.example with all required variables
- [ ] ISC-81: Setup instructions in README.md
- [ ] ISC-82: Deployment commands documented

### Example Content
- [ ] ISC-83: Sample blog post in Hebrew with MDX
- [ ] ISC-84: Sample guide (pillar content) with structure
- [ ] ISC-85: Sample cluster articles linking to pillar

## Decisions

## Verification

# Content Management System (CMS)

## Overview

SEO Money Machine includes a custom headless CMS built with Next.js App Router and Supabase. It provides a complete content management solution with AI-powered features.

## CMS Architecture

```
┌─────────────────────────────────────────────────────┐
│                   Admin Dashboard                   │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐ │
│  │  Posts   │ │  Media   │ │ Analytics│ │ Settings│ │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬───┘ │
└───────┼────────────┼────────────┼────────────┼──────┘
        │            │            │            │
        └────────────┴────────────┴────────────┘
                           │
                    ┌──────▼──────┐
                    │  Next.js    │
                    │   Server    │
                    └──────┬──────┘
                           │
              ┌────────────┼────────────┐
              │            │            │
       ┌──────▼──────┐ ┌───▼────┐ ┌────▼────┐
       │  Supabase   │ │ Ollama │ │ OpenAI  │
       │  (Postgres) │ │ Cloud  │ │ Fallback│
       └─────────────┘ └────────┘ └─────────┘
```

## Admin Dashboard

### Access

- **URL**: `/admin`
- **Authentication**: Supabase Auth with role-based access
- **Roles**: `admin`, `editor`, `author`

### Features

| Feature | Description | Access |
|---------|-------------|--------|
| Posts | Create, edit, publish posts | admin, editor, author |
| Media | Upload and manage images | admin, editor, author |
| Analytics | View traffic and revenue | admin, editor |
| Users | Manage users and roles | admin |
| Settings | Site configuration | admin |
| Backlinks | Approve/reject backlink sales | admin |
| AI Generate | Auto-generate content | admin, editor |

## Content Types

### 1. Blog Posts

```typescript
interface Post {
  id: string;                    // UUID
  title: string;                 // Post title
  slug: string;                  // URL-friendly slug
  content: string;               // Markdown/MDX content
  excerpt: string;               // Short description

  // SEO Fields
  seo_title: string;             // <title> tag
  meta_description: string;      // <meta name="description">
  meta_keywords: string[];       // Keywords array
  canonical_url: string;         // Canonical URL
  og_title: string;              // Open Graph title
  og_description: string;        // Open Graph description
  og_image: string;              // Open Graph image

  // Status
  status: 'draft' | 'review' | 'scheduled' | 'published' | 'archived';
  published_at: string | null;

  // Author & Organization
  author_id: string;
  category_id: string;
  tags: string[];

  // Analytics
  view_count: number;
  word_count: number;
  reading_time_minutes: number;

  // Timestamps
  created_at: string;
  updated_at: string;
}
```

### 2. Guides (Pillar Content)

```typescript
interface Guide {
  id: string;
  title: string;
  slug: string;
  description: string;
  content: string;

  // Guide-specific
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimated_time: string;        // e.g., "30 minutes"
  steps: GuideStep[];
  tools: string[];               // Required tools

  // Related cluster articles
  cluster_posts: string[];       // Array of post IDs

  // SEO
  seo_title: string;
  meta_description: string;

  status: 'draft' | 'published';
  published_at: string | null;
}

interface GuideStep {
  number: number;
  title: string;
  content: string;
  image?: string;
  code_example?: string;
  tips?: string[];
}
```

### 3. Categories

```typescript
interface Category {
  id: string;
  name: string;                  // Hebrew name
  slug: string;
  description: string;
  parent_id: string | null;      // For subcategories

  // SEO
  seo_title: string;
  meta_description: string;

  // Display
  sort_order: number;
  is_active: boolean;
}
```

## Content Editor (Rich Text)

### MDX Support

Posts support MDX - Markdown with JSX components:

```mdx
---
title: מדריך SEO
---

# כותרת ראשית

טקסט רגיל עם **הדגשה** ו-[קישור](/blog).

## קומפוננטה מותאמת

<Callout type="info">
  זו הערה חשובה לקוראים!
</Callout>

<CodeBlock language="typescript">
{`
const seo = new SEOOptimizer();
await seo.optimize();
`}
</CodeBlock>

<YouTube videoId="dQw4w9WgXcQ" />
```

### Built-in Components

| Component | Usage | Props |
|-----------|-------|-------|
| `Callout` | Highlight box | `type: info/warning/success/error` |
| `CodeBlock` | Syntax highlighted code | `language`, `filename` |
| `YouTube` | Embedded video | `videoId` |
| `Tweet` | Embedded tweet | `tweetId` |
| `Image` | Optimized image | `src`, `alt`, `caption` |
| `Table` | Data table | `headers`, `rows` |
| `Tabs` | Tabbed content | `items` |
| `Accordion` | Collapsible sections | `title`, `children` |

### AI Assistant in Editor

```typescript
// Auto-complete with AI
interface AIEditorFeatures {
  // Generate content from outline
  expandSection: (outline: string) => Promise<string>;

  // Improve existing text
  improveWriting: (text: string) => Promise<string>;

  // Generate FAQ from content
  generateFAQ: (content: string) => Promise<FAQItem[]>;

  // Suggest internal links
  suggestLinks: (content: string) => Promise<LinkSuggestion[]>;

  // SEO score and suggestions
  analyzeSEO: (content: string) => Promise<SEOAnalysis>;
}
```

## Media Management

### Upload Flow

```
User Upload
     │
     ▼
┌──────────────┐
│  Validation  │  Size, format, virus scan
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ Optimization │  Resize, WebP conversion
└──────┬───────┘
       │
       ▼
┌──────────────┐
│   Storage    │  Supabase Storage
└──────┬───────┘
       │
       ▼
┌──────────────┐
│   CDN URL    │  Returned to user
└──────────────┘
```

### Supported Formats

| Format | Max Size | Use Case |
|--------|----------|----------|
| JPEG | 5MB | Photos |
| PNG | 5MB | Screenshots, graphics |
| WebP | 5MB | Optimized images |
| GIF | 3MB | Animations |
| SVG | 1MB | Icons, logos |
| MP4 | 50MB | Videos |
| PDF | 10MB | Documents |

### Image Processing

```typescript
interface ImageProcessing {
  // Automatic transformations
  resize: {
    thumbnail: { width: 150, height: 150 };
    small: { width: 640 };
    medium: { width: 1024 };
    large: { width: 1920 };
  };

  // Format conversion
  formats: ['webp', 'avif', 'jpeg'];

  // Responsive srcset
  srcset: string;  // 640w, 1024w, 1920w
}
```

## Content Workflow

### Publishing States

```
┌─────────┐    ┌─────────┐    ┌─────────┐
│  Draft  │───▶│ Review  │───▶│Scheduled│
└─────────┘    └─────────┘    └────┬────┘
     │                      │         │
     │                      │         ▼
     │                      │    ┌─────────┐
     │                      └───▶│Published│
     │                           └────┬────┘
     │                                │
     └────────────────────────────────┘
              (Update creates new version)
```

### Version Control

```typescript
interface PostRevision {
  id: string;
  post_id: string;
  version: number;

  // Content snapshot
  title: string;
  content: string;
  seo_title: string;
  meta_description: string;

  // Change metadata
  created_by: string;      // User ID
  change_summary: string;  // Description of changes
  created_at: string;
}

// Restore to previous version
async function restoreVersion(revisionId: string): Promise<Post>;

// Compare versions
async function compareVersions(
  revisionId1: string,
  revisionId2: string
): Promise<DiffResult>;
```

## AI Content Generation

### From Admin Dashboard

```typescript
// AI Generation Panel
interface AIGenerationPanel {
  // Step 1: Topic
  topic: string;
  keywords: string[];

  // Step 2: Settings
  tone: 'professional' | 'casual' | 'educational';
  wordCount: number;
  includeFAQ: boolean;
  includeCTA: boolean;

  // Step 3: Generate
  generate: () => Promise<GeneratedPost>;

  // Step 4: Review & Edit
  preview: GeneratedPost;
  edit: () => void;

  // Step 5: Publish
  publish: () => Promise<void>;
}
```

### Bulk Generation

```typescript
// Generate multiple posts from keyword list
interface BulkGeneration {
  keywords: string[];
  templates: PostTemplate[];

  // Schedule generation
  schedule: {
    frequency: 'daily' | 'weekly';
    time: string;  // "09:00"
    postsPerBatch: number;  // 3-5
  };

  // Auto-publish settings
  autoPublish: boolean;
  reviewBeforePublish: boolean;
}
```

## API for Headless Usage

### Get All Posts

```http
GET /api/cms/posts?page=1&limit=20&status=published
```

### Get Single Post

```http
GET /api/cms/posts/{slug}
```

### Create Post

```http
POST /api/cms/posts
Authorization: Bearer {token}

{
  "title": "מדריך חדש",
  "content": "תוכן המדריך...",
  "status": "draft",
  "category_id": "..."
}
```

### Update Post

```http
PATCH /api/cms/posts/{id}
Authorization: Bearer {token}

{
  "title": "כותרת מעודכנת",
  "status": "published"
}
```

### Upload Media

```http
POST /api/cms/media
Authorization: Bearer {token}
Content-Type: multipart/form-data

file: [binary]
alt_text: "תיאור התמונה"
```

## Webhooks

### Configure Webhooks

```typescript
// Settings → Webhooks
interface WebhookConfig {
  url: string;              // Endpoint URL
  secret: string;           // Webhook signature secret
  events: WebhookEvent[];   // Events to subscribe
}

type WebhookEvent =
  | 'post.created'
  | 'post.updated'
  | 'post.published'
  | 'post.deleted'
  | 'media.uploaded'
  | 'lead.created';
```

### Webhook Payload

```json
{
  "id": "evt_123456789",
  "type": "post.published",
  "created_at": "2025-01-15T10:30:00.000Z",
  "data": {
    "post_id": "550e8400-e29b-41d4-a716-446655440000",
    "title": "מדריך SEO",
    "slug": "seo-guide",
    "published_at": "2025-01-15T10:30:00.000Z",
    "author": {
      "id": "...",
      "name": "ישראל ישראלי"
    }
  }
}
```

## Backup & Export

### Export Content

```typescript
// Export all posts to JSON
GET /api/cms/export/posts?format=json

// Export to Markdown files
GET /api/cms/export/posts?format=md&download=true

// Full backup
GET /api/cms/export/backup
```

### Import Content

```typescript
// Import from WordPress XML
POST /api/cms/import/wordpress
Content-Type: multipart/form-data

file: [wordpress-export.xml]

// Import from Markdown files
POST /api/cms/import/markdown
Content-Type: multipart/form-data

files: [zip-of-md-files]
```

## Multi-language Support (Future)

```typescript
interface LocalizedPost {
  id: string;
  default_language: 'he' | 'en' | 'ar';

  translations: {
    [language: string]: {
      title: string;
      content: string;
      slug: string;
      is_published: boolean;
    }
  };
}

// Language switcher
// /blog/post-slug (Hebrew - default)
// /en/blog/post-slug (English)
// /ar/blog/post-slug (Arabic)
```

---

## Getting Started

1. **Access the CMS**: Go to `/admin` after deployment
2. **Login**: Use Supabase Auth credentials
3. **Create First Post**: Click "New Post" and start writing
4. **AI Generate**: Or use AI to generate content automatically
5. **Publish**: Review and publish your content

---

*Last updated: April 2025*

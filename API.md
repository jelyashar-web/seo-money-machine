# API Documentation

## Base URL

```
Production: https://seomoneymachine.co.il/api
Development: http://localhost:3000/api
```

## Authentication

Most endpoints require authentication via Supabase JWT token:

```http
Authorization: Bearer {jwt_token}
```

## Endpoints

### Content Generation

#### Generate Blog Post

```http
POST /api/generate
Content-Type: application/json
```

**Request Body:**

```typescript
{
  title: string          // Post title (min 5, max 200 chars)
  keywords: string[]      // Target keywords (1-10 items)
  tone?: "professional" | "casual" | "educational"
  wordCount?: number      // Default: 800, Max: 3000
}
```

**Example:**

```json
{
  "title": "מדריך SEO למתחילים",
  "keywords": ["SEO", "קידום אתרים", "מדריך SEO"],
  "tone": "educational",
  "wordCount": 1000
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "title": "מדריך מקיף לקידום אתרים למתחילים",
    "slug": "seo-beginners-guide",
    "metaDescription": "למדו את היסודות של SEO עם המדריך המקיף ביותר...",
    "content": "# מדריך SEO למתחילים\n\n## מה זה SEO?\n...",
    "headings": {
      "h1": "מדריך SEO למתחילים",
      "h2s": ["מה זה SEO?", "למה SEO חשוב?", "איך להתחיל"],
      "h3s": ["מחקר מילות מפתח", "אופטימיזציה טכנית"]
    },
    "faq": [
      {
        "question": "מה זה SEO?",
        "answer": "SEO הוא תהליך שיפור הנראות של אתר..."
      }
    ],
    "cta": "רוצים ללמוד עוד? צרו קשר עוד היום!",
    "keywords": ["SEO", "קידום אתרים"],
    "readingTime": 8
  },
  "generatedAt": "2025-01-15T10:30:00.000Z",
  "modelUsed": "kimi-k2.5"
}
```

**Error Responses:**

```json
// 400 Bad Request
{
  "error": "Invalid request",
  "details": [
    {
      "path": ["title"],
      "message": "Title must be at least 5 characters"
    }
  ]
}

// 500 Internal Server Error
{
  "error": "Failed to generate content",
  "message": "Ollama API unavailable"
}
```

---

### WhatsApp Integration

#### Incoming Webhook

```http
POST /api/whatsapp
Content-Type: application/json
```

**Request Body:**

```json
{
  "from": "972501234567",
  "body": "שלום, אני מעוניין במידע על שירותי SEO",
  "timestamp": "2025-01-15T10:30:00.000Z"
}
```

**Response:**

```json
{
  "success": true,
  "reply": "שלום! איך אפשר לעזור לכם היום? 😊",
  "phone": "972501234567",
  "leadCreated": true
}
```

#### Verify Webhook (Meta API)

```http
GET /api/whatsapp?hub.mode=subscribe&hub.verify_token={TOKEN}&hub.challenge={CHALLENGE}
```

**Response:** Returns challenge string for verification.

---

### Lead Management

#### Create Lead

```http
POST /api/leads
Content-Type: application/json
```

**Request Body:**

```json
{
  "name": "ישראל ישראלי",
  "email": "israel@example.com",
  "phone": "050-1234567",
  "company": "חברה בע"מ",
  "message": "מעוניין בהצעת מחיר לקידום אתר",
  "source": "contact_form"
}
```

**Validation:**
- `name`: 2-100 characters
- `email`: Valid email format
- `message`: 10-2000 characters
- `source`: Enum ["contact_form", "newsletter", "backlink_inquiry", "whatsapp"]

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "ישראל ישראלי",
    "email": "israel@example.com",
    "status": "new",
    "created_at": "2025-01-15T10:30:00.000Z"
  }
}
```

#### Get Leads (Admin Only)

```http
GET /api/leads?status=new&limit=50
Authorization: Bearer {admin_token}
```

**Query Parameters:**
- `status` (optional): Filter by status ["new", "contacted", "qualified", "converted", "lost"]
- `limit` (optional): Number of results, default: 50, max: 100

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "ישראל ישראלי",
      "email": "israel@example.com",
      "status": "new",
      "source": "contact_form",
      "created_at": "2025-01-15T10:30:00.000Z"
    }
  ],
  "count": 1
}
```

---

### Backlink Marketplace

#### Get Available Backlinks

```http
GET /api/backlinks
```

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "url": "https://example.com/article",
      "domain": "example.com",
      "domain_authority": 45,
      "price": 150,
      "target_post": {
        "title": "מדריך SEO",
        "slug": "seo-guide"
      }
    }
  ]
}
```

#### Purchase Backlink

```http
POST /api/backlinks
Content-Type: application/json
```

**Request Body:**

```json
{
  "url": "https://client-site.com/page",
  "anchor_text": "קידום אתרים מקצועי",
  "anchor_text_hebrew": "קידום אתרים מקצועי",
  "target_post_id": "550e8400-e29b-41d4-a716-446655440000",
  "price": 150,
  "buyer_email": "buyer@example.com"
}
```

**Validation:**
- `url`: Valid URL
- `anchor_text`: 3-200 characters
- `price`: Positive number
- `buyer_email`: Valid email

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440002",
    "url": "https://client-site.com/page",
    "status": "pending",
    "message": "Backlink request submitted for approval"
  }
}
```

**Error Responses:**

```json
// 409 Conflict
{
  "error": "This URL is already registered"
}
```

---

### Analytics

#### Track Page View

```http
POST /api/analytics/track
Content-Type: application/json
```

**Request Body:**

```json
{
  "page_path": "/blog/seo-guide",
  "post_id": "550e8400-e29b-41d4-a716-446655440000",
  "source": "organic",
  "medium": "google",
  "country": "IL",
  "device_type": "desktop"
}
```

**Response:**

```json
{
  "success": true,
  "tracked": true
}
```

---

## Rate Limiting

All endpoints are rate-limited:

| Endpoint | Limit | Window |
|----------|-------|--------|
| `/api/generate` | 10 requests | 1 minute |
| `/api/leads` | 5 requests | 1 minute |
| `/api/backlinks` | 10 requests | 1 minute |
| `/api/whatsapp` | 100 requests | 1 minute |

**Rate Limit Headers:**

```http
X-RateLimit-Limit: 10
X-RateLimit-Remaining: 9
X-RateLimit-Reset: 1640995200
```

**Rate Limit Exceeded Response:**

```json
{
  "error": "Rate limit exceeded",
  "retry_after": 60
}
```

---

## Error Codes

| Code | Description |
|------|-------------|
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Missing/invalid token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource doesn't exist |
| 409 | Conflict - Resource already exists |
| 429 | Too Many Requests - Rate limit |
| 500 | Internal Server Error |

---

## TypeScript Types

```typescript
// Generate Request
interface GenerateRequest {
  title: string;
  keywords: string[];
  tone?: 'professional' | 'casual' | 'educational';
  wordCount?: number;
}

// Generate Response
interface GenerateResponse {
  success: boolean;
  data: BlogPost;
  generatedAt: string;
  modelUsed: string;
}

// Blog Post
interface BlogPost {
  title: string;
  slug: string;
  metaDescription: string;
  content: string;
  headings: {
    h1: string;
    h2s: string[];
    h3s: string[];
  };
  faq: FAQItem[];
  cta: string;
  keywords: string[];
  readingTime: number;
}

// FAQ Item
interface FAQItem {
  question: string;
  answer: string;
}

// Lead
interface Lead {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  source: string;
  message?: string;
  status: 'new' | 'contacted' | 'qualified' | 'converted' | 'lost';
  created_at: string;
}

// Backlink
interface Backlink {
  id: string;
  url: string;
  domain: string;
  anchor_text: string;
  target_post_id: string;
  price: number;
  status: 'pending' | 'active' | 'expired' | 'removed';
  domain_authority?: number;
  buyer_email?: string;
  created_at: string;
}
```

---

## SDK Example

```typescript
import { createClient } from '@supabase/supabase-js';

const API_URL = 'https://seomoneymachine.co.il/api';

class SEOMoneyAPI {
  private token: string;

  constructor(token: string) {
    this.token = token;
  }

  async generatePost(data: GenerateRequest): Promise<GenerateResponse> {
    const response = await fetch(`${API_URL}/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.token}`,
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    return response.json();
  }

  async createLead(data: Partial<Lead>): Promise<{ success: boolean; data: Lead }> {
    const response = await fetch(`${API_URL}/leads`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    return response.json();
  }
}

// Usage
const api = new SEOMoneyAPI('your-jwt-token');

const post = await api.generatePost({
  title: 'מדריך SEO',
  keywords: ['SEO', 'קידום אתרים'],
});
```

---

## Webhooks

### Lead Created Webhook

Payload sent to configured webhook URL when a new lead is created:

```json
{
  "event": "lead.created",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "ישראל ישראלי",
    "email": "israel@example.com",
    "source": "contact_form",
    "created_at": "2025-01-15T10:30:00.000Z"
  },
  "timestamp": "2025-01-15T10:30:00.000Z"
}
```

### Backlink Approved Webhook

Payload sent when a backlink is approved:

```json
{
  "event": "backlink.approved",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "url": "https://example.com",
    "buyer_email": "buyer@example.com",
    "approved_at": "2025-01-15T10:30:00.000Z"
  },
  "timestamp": "2025-01-15T10:30:00.000Z"
}
```

---

*Last updated: April 2025*

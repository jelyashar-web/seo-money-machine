# SEO Money Machine

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js" alt="Next.js 15">
  <img src="https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript" alt="TypeScript">
  <img src="https://img.shields.io/badge/Tailwind-3.4-38B2AC?style=for-the-badge&logo=tailwind-css" alt="Tailwind CSS">
  <img src="https://img.shields.io/badge/Supabase-DB-green?style=for-the-badge&logo=supabase" alt="Supabase">
  <img src="https://img.shields.io/badge/Ollama-AI-purple?style=for-the-badge" alt="Ollama AI">
</p>

<p align="center">
  <strong>מערכת בלוג SEO מתקדמת בעברית עם AI אוטומטי, RTL מלא, ומונטיזציה חכמה</strong>
</p>

<p align="center">
  <a href="#תכונות">תכונות</a> •
  <a href="#התקנה">התקנה</a> •
  <a href="#שימוש">שימוש</a> •
  <a href="#deployment">Deployment</a> •
  <a href="#documentation">תיעוד</a>
</p>

---

## 📋 תוכן עניינים

- [תכונות עיקריות](#-תכונות-עיקריות)
- [ארכיטקטורה](#-ארכיטקטורה)
- [התקנה](#-התקנה)
- [קונפיגורציה](#-קונפיגורציה)
- [AI Models](#-ai-models)
- [API Documentation](#-api-documentation)
- [Deployment](#-deployment)
- [SEO Strategy](#-seo-strategy)
- [Monetization](#-monetization)
- [תרומה](#-תרומה)
- [License](#-license)

---

## 🚀 תכונות עיקריות

### 🧠 AI Content Generation
- **Ollama Cloud Integration** - 34+ models זמינים
- **Hebrew NLP** - אופטימיזציה מלאה לעברית
- **Auto-posting** - יצירת 3-5 פוסטים יומיים אוטומטית
- **SEO Optimization** - כותרות, תיאורים, מילות מפתח
- **Internal Linking** - קישור פנימי אוטומטי

### 🎨 RTL Hebrew Support
- **Tailwind CSS RTL** - תמיכה מלאה בכיוון ימין-לשמאל
- **Hebrew Typography** - גופנים מותאמים לעברית
- **RTL Components** - כל הקומפוננטות מותאמות ל-RTL

### 💰 Monetization System
- **Backlink Marketplace** - מערכת מכירת לינקים
- **Google AdSense** - אינטגרציה מלאה
- **Lead Capture** - טפסים ו-WhatsApp integration
- **Affiliate Tracking** - מעקב לינקים

### 📊 Analytics & SEO
- **Structured Data** - JSON-LD schema.org
- **Dynamic OG Images** - תמונות שיתוף אוטומטיות
- **Core Web Vitals** - אופטימיזציה לביצועים
- **Sitemap & Robots** - יצירה דינמית

---

## 🏗️ ארכיטקטורה

```
seo-money-machine/
├── app/                          # Next.js App Router
│   ├── (routes)/                 # קבוצות נתיבים
│   ├── api/                      # API Routes
│   │   ├── whatsapp/            # WhatsApp Webhook
│   │   ├── generate/            # AI Content Generation
│   │   ├── backlinks/           # Backlink Marketplace
│   │   └── leads/               # Lead Management
│   ├── blog/                    # Blog pages
│   ├── guides/                  # Pillar content
│   ├── tools/                   # SEO Tools
│   └── page.tsx                 # Homepage
├── ai/                          # AI Modules
│   ├── writer.ts                # Content Generation
│   ├── seo.ts                   # SEO Optimization
│   ├── linker.ts                # Internal Linking
│   └── keyword-research.ts      # Keyword Research
├── components/                  # React Components
│   ├── ui/                      # UI Components
│   ├── layout/                  # Layout Components
│   └── seo/                     # SEO Components
├── lib/                         # Utilities
│   ├── supabase.ts             # Database Client
│   ├── ollama.ts               # Ollama AI Client
│   └── openai.ts               # OpenAI Fallback
├── db/                          # Database
│   └── schema.sql              # Supabase Schema
├── monetization/               # Monetization
│   ├── ads.ts                  # AdSense
│   ├── affiliate.ts            # Affiliate Links
│   └── backlinks.ts            # Backlink System
├── scripts/                    # Automation
│   └── generate-content.ts     # Daily Scheduler
└── types/                      # TypeScript Types
```

---

## 📦 התקנה

### דרישות מקדימות

- Node.js 20+
- Docker & Docker Compose
- Supabase Account
- Ollama Cloud API Key

### שלב 1: Clone והתקנת תלויות

```bash
# Clone repository
git clone https://github.com/yourusername/seo-money-machine.git
cd seo-money-machine

# Install dependencies
cd seo-money-machine
npm install
```

### שלב 2: קונפיגורציה

```bash
# Copy environment file
cp .env.example .env.local

# Edit with your credentials
nano .env.local
```

### שלב 3: הרצת Supabase Local

```bash
# Start Supabase stack
docker-compose up -d

# Apply database schema
psql postgres://postgres:postgres@localhost:5432/postgres < db/schema.sql
```

### שלב 4: הרצת האפליקציה

```bash
# Development mode
npm run dev

# Or with Docker
docker-compose -f docker-compose.yml up -d
```

---

## ⚙️ קונפיגורציה

### Environment Variables

```env
# ============================================
# Database (Supabase)
# ============================================
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# ============================================
# AI Configuration (Ollama Cloud)
# ============================================
OLLAMA_USE_CLOUD=true
OLLAMA_API_KEY=your-ollama-api-key
OLLAMA_API_URL=https://ollama.com/api

# Model Selection
OLLAMA_MODEL_ARTICLE=kimi-k2.5
OLLAMA_MODEL_CODE=qwen3-coder:480b
OLLAMA_MODEL_SEO=mistral-large-3:675b

# Fallback
OPENAI_API_KEY=sk-your-openai-key

# ============================================
# WhatsApp
# ============================================
WHATSAPP_VERIFY_TOKEN=your-verify-token

# ============================================
# Analytics
# ============================================
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
```

---

## 🤖 AI Models

### מודלים מומלצים לפי משימה

| משימה | מודל ראשי | מודל גיבוי | סיבה |
|-------|-----------|------------|------|
| **כתיבת מאמרים** | `kimi-k2.5` | `deepseek-v3.2` | 1.1TB, מצוין בעברית |
| **קוד וסקריפטים** | `qwen3-coder:480b` | `qwen3-coder-next` | מומחה בקוד |
| **SEO Analysis** | `mistral-large-3:675b` | `cogito-2.1:671b` | משימות מובנות |
| **יצירת Prompts** | `ministral-3:14b` | `gemma3:12b` | יצירתי |

### בדיקת זמינות מודלים

```bash
curl -s "https://ollama.com/api/tags" \
  -H "Authorization: Bearer $OLLAMA_API_KEY" \
  | jq '.models[].name'
```

---

## 📡 API Documentation

### Generate Content

```http
POST /api/generate
Content-Type: application/json

{
  "title": "מדריך SEO למתחילים",
  "keywords": ["SEO", "קידום אתרים", "מדריך"],
  "tone": "educational",
  "wordCount": 1000
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "title": "מדריך SEO למתחילים",
    "slug": "seo-beginners-guide",
    "content": "...",
    "faq": [...],
    "cta": "..."
  }
}
```

### WhatsApp Webhook

```http
POST /api/whatsapp
Content-Type: application/json

{
  "from": "972501234567",
  "body": "שלום, אני מעוניין במידע על שירותי SEO",
  "timestamp": "2025-01-01T12:00:00Z"
}
```

### Submit Lead

```http
POST /api/leads
Content-Type: application/json

{
  "name": "ישראל ישראלי",
  "email": "israel@example.com",
  "message": "מעוניין בהצעת מחיר",
  "source": "contact_form"
}
```

### Purchase Backlink

```http
POST /api/backlinks
Content-Type: application/json

{
  "url": "https://client-site.com",
  "anchor_text": "קידום אתרים מקצועי",
  "target_post_id": "uuid",
  "price": 150,
  "buyer_email": "buyer@example.com"
}
```

---

## 🚀 Deployment

### Deploy ל-Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### Deploy עם Docker

```bash
# Build image
docker build -t seo-money-machine:latest .

# Run container
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_SUPABASE_URL=... \
  -e OLLAMA_API_KEY=... \
  seo-money-machine:latest
```

### GitHub Actions CI/CD

הפרויקט כולל workflow מלא:
- Lint & Type Check
- AI Content Generation
- Build & Deploy

**Required Secrets:**
- `OLLAMA_API_KEY`
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `VERCEL_TOKEN` (optional)

---

## 🎯 SEO Strategy

### Pillar + Cluster Model

```
/guides/seo-beginners (Pillar - 5000+ words)
  ├── /blog/what-is-seo (Cluster)
  ├── /blog/on-page-seo (Cluster)
  ├── /blog/off-page-seo (Cluster)
  └── /blog/technical-seo (Cluster)
```

### Content Generation Pipeline

1. **Keyword Research** - AI מוצא long-tail keywords
2. **Outline Generation** - H1/H2/H3 structure
3. **Content Writing** - 1000+ מילים בעברית
4. **SEO Optimization** - titles, meta, keywords
5. **Internal Linking** - קישור לפוסטים קיימים
6. **Image Generation** - AI prompts + Unsplash
7. **Publishing** - שמירה ב-DB + ISR

### Structured Data Implementation

```typescript
// BlogPosting Schema
{
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  "headline": "...",
  "datePublished": "...",
  "author": { "@type": "Person", "name": "..." },
  "publisher": { "@type": "Organization", "name": "..." }
}

// FAQPage Schema
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [...]
}
```

---

## 💰 Monetization

### Backlink Marketplace

| סוג | מחיר | תיאור |
|-----|------|-------|
| בסיסי | ₪150 | לינק DoFollow + מאמר תמציתי |
| פרימיום | ₪350 | מאמר מקיף + 2 תמונות + אחריות שנה |
| VIP | ₪800 | Featured placement + social sharing |

### Revenue Streams

1. **AdSense** - באנרים אוטומטיים
2. **Backlinks** - מכירת לינקים
3. **Affiliate** - קישורי שותפים
4. **Leads** - העברת לקוחות פוטנציאלים

---

## 🤝 תרומה

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing`)
3. Commit changes (`git commit -m 'Add feature'`)
4. Push to branch (`git push origin feature/amazing`)
5. Open Pull Request

---

## 📄 License

MIT License - ראה [LICENSE](LICENSE) לפרטים.

---

<p align="center">
  נבנה עם ❤️ על ידי <a href="https://github.com/jelyashar">jelyashar</a>
</p>

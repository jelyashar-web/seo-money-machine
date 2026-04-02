# SEO Money Machine - Hebrew RTL Blog with AI

מערכת בלוג SEO בעברית עם RTL, יצירת תוכן אוטומטי באמצעות AI, ומערכת מונטיזציה מלאה.

## 🧠 AI Models Configuration

Based on your Ollama Cloud account (34+ models available), here are the recommended configurations:

### 📝 Article Writing Models
```typescript
PRIMARY: 'kimi-k2.5'      // State-of-the-art, 1.1TB, excellent Hebrew
FALLBACK: 'deepseek-v3.2' // Great reasoning and structure
FAST: 'qwen3-next:80b'    // Fast and reliable
```

### 💻 Code Generation Models
```typescript
PRIMARY: 'qwen3-coder:480b'    // Specialized coding model
FALLBACK: 'qwen3-coder-next'    // Latest version
LIGHT: 'devstral-2:123b'       // Code-focused, efficient
```

### 🔍 SEO Analysis Models
```typescript
PRIMARY: 'mistral-large-3:675b'  // Excellent for structured tasks
FALLBACK: 'cogito-2.1:671b'      // Reasoning-focused
FAST: 'gemma3:27b'              // Balanced performance
```

### 🎨 Image Prompt Models
```typescript
PRIMARY: 'ministral-3:14b'  // Creative and descriptive
FAST: 'gemma3:12b'          // Fast creative output
```

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- Docker & Docker Compose
- Supabase account
- Ollama Cloud API key

### Environment Setup
```bash
cp seo-money-machine/.env.example seo-money-machine/.env.local
# Edit with your keys:
# - OLLAMA_API_KEY=your_key_here
# - OLLAMA_USE_CLOUD=true
# - SUPABASE_URL=your_url
# - SUPABASE_ANON_KEY=your_key
```

### Local Development
```bash
cd seo-money-machine
npm install
npm run dev
```

### Docker Deployment
```bash
docker-compose up -d
```

## 📁 Project Structure

```
seo-money-machine/
├── app/              # Next.js App Router pages
├── ai/               # AI generation modules
├── components/       # React components (RTL)
├── lib/              # Utilities (Ollama, Supabase)
├── db/               # Supabase schema
├── monetization/     # Ads, affiliate, backlinks
└── scripts/          # Automation scripts
```

## 🤖 GitHub Actions

The workflow includes:
1. Lint and type checking
2. AI content generation on push
3. Build and deploy

Set these secrets in GitHub:
- `OLLAMA_API_KEY`
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`

## 🌐 Ollama Cloud API

Your account has access to premium models:
- **kimi-k2.5** (1.1TB) - Best overall quality
- **deepseek-v3.2** - Reasoning powerhouse
- **qwen3-coder:480b** - Code specialist
- **mistral-large-3:675b** - SEO tasks

## 📄 License

MIT - Open source for the community.

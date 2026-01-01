# API Keys Guide - Free Alternatives

## Required API Keys Analysis

### 1. **AssemblyAI** (Speech-to-Text) ❌ PAID
- **Current Usage**: Real-time speech recognition via WebSocket
- **Cost**: Paid service (limited free tier: ~5 hours/month)
- **Free Alternative**: ✅ **Web Speech API** (Browser built-in, 100% FREE)
  - Already supported in modern browsers
  - No API key needed
  - Works offline
  - **Status**: Code modification needed to use this instead

### 2. **Murf AI** (Text-to-Speech) ❌ PAID
- **Current Usage**: High-quality voice synthesis
- **Cost**: Paid service
- **Free Alternative**: ✅ **Browser Web Speech API** (Already implemented as fallback!)
  - Already in the code as fallback
  - No API key needed
  - Works offline
  - **Status**: Just leave `MURF_API_KEY` empty - it will auto-fallback to browser TTS

### 3. **OpenRouter** (AI Chat) ❌ PAID
- **Current Usage**: AI medical assistant responses
- **Cost**: Pay-per-use (cheaper than direct OpenAI but still costs)
- **Free Alternatives**:
  - ✅ **Google Gemini API** (FREE tier: 15 requests/minute, 1,500 requests/day)
  - ✅ **Hugging Face Inference API** (FREE tier: 1,000 requests/day)
  - ✅ **Ollama** (100% FREE, runs locally)
  - **Status**: Code modification needed

### 4. **Clerk** (Authentication) ✅ FREE TIER AVAILABLE
- **Current Usage**: User authentication
- **Cost**: FREE tier includes:
  - 10,000 Monthly Active Users (MAU)
  - Unlimited sessions
  - Social logins
- **Status**: ✅ Use free tier - sufficient for development and small projects

### 5. **PostgreSQL** (Database) ✅ FREE
- **Current Usage**: User and session storage
- **Cost**: FREE (multiple options)
- **Free Hosting Options**:
  - **Supabase** (FREE tier: 500 MB database, 2 GB bandwidth)
  - **Neon** (FREE tier: 3 GB storage)
  - **Local PostgreSQL** (100% FREE)
- **Status**: ✅ Use free hosting or local installation

---

## Recommended Setup (100% FREE)

### Option 1: Fully Free Setup (Recommended)

1. **Speech-to-Text**: Use Web Speech API (browser built-in) - **FREE**
2. **Text-to-Speech**: Use Browser TTS (already implemented) - **FREE**
3. **AI Chat**: Use Google Gemini API - **FREE** (generous free tier)
4. **Authentication**: Clerk Free Tier - **FREE**
5. **Database**: Supabase Free Tier - **FREE**

### Option 2: Alternative Free Setup

1. **Speech-to-Text**: Web Speech API - **FREE**
2. **Text-to-Speech**: Browser TTS - **FREE**
3. **AI Chat**: Hugging Face Inference API - **FREE**
4. **Authentication**: Clerk Free Tier - **FREE**
5. **Database**: Neon Free Tier - **FREE**

---

## How to Get Free API Keys

### 1. Clerk (Authentication) - FREE
1. Go to https://clerk.com/
2. Sign up for free account
3. Create a new application
4. Copy:
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
   - `CLERK_SECRET_KEY`

### 2. Google Gemini API (AI Chat) - FREE
1. Go to https://aistudio.google.com/app/apikey
2. Sign in with Google account
3. Click "Create API Key"
4. Copy the API key
5. **Free Tier**: 15 requests/minute, 1,500 requests/day

### 3. Hugging Face (Alternative AI Chat) - FREE
1. Go to https://huggingface.co/
2. Sign up for free account
3. Go to Settings → Access Tokens
4. Create a new token
5. **Free Tier**: 1,000 requests/day

### 4. Supabase (Database) - FREE
1. Go to https://supabase.com/
2. Sign up for free account
3. Create a new project
4. Go to Settings → Database
5. Copy the connection string
6. **Free Tier**: 500 MB database, 2 GB bandwidth

### 5. Neon (Alternative Database) - FREE
1. Go to https://neon.tech/
2. Sign up for free account
3. Create a new project
4. Copy the connection string
5. **Free Tier**: 3 GB storage

---

## Updated .env File (Free Setup)

```env
# AI Chat - Google Gemini (FREE)
GOOGLE_GEMINI_API_KEY=your_gemini_api_key_here

# OR use Hugging Face (FREE)
HUGGING_FACE_API_KEY=your_huggingface_token_here

# Authentication (Clerk - FREE tier)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key_here
CLERK_SECRET_KEY=your_clerk_secret_key_here
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/dashboard
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/dashboard

# Database (Supabase or Neon - FREE)
DATABASE_URL="postgresql://user:password@host:5432/dbname?schema=public"

# Other Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Optional: Leave these empty to use browser APIs (FREE)
NEXT_PUBLIC_ASSEMBLYAI_API_KEY=
MURF_API_KEY=
OPEN_ROUTER_API_KEY=
```

---

## Cost Comparison

| Service | Original | Free Alternative | Savings |
|---------|----------|------------------|---------|
| AssemblyAI | ~$0.00025/min | Web Speech API | **100% FREE** |
| Murf AI | ~$0.01/request | Browser TTS | **100% FREE** |
| OpenRouter | ~$0.01/request | Gemini/Hugging Face | **100% FREE** |
| Clerk | Free tier | Free tier | **FREE** |
| PostgreSQL | Free hosting | Free hosting | **FREE** |

**Total Monthly Cost: $0.00** 🎉

---

## Next Steps

After I modify the code to support free alternatives:
1. Get your free API keys (Clerk, Gemini/Hugging Face, Supabase)
2. Update your `.env` file
3. Run `npm run dev`
4. Enjoy your free AI doctor agent! 🚀



# 🆓 FREE Setup Guide - Run Without Spending Any Money

This guide will help you set up the AI Doctor Agent project using **100% FREE** services.

## ✅ What I've Modified

I've updated the codebase to support free alternatives:

1. **Speech-to-Text**: Now uses **Web Speech API** (browser built-in, FREE) instead of AssemblyAI
2. **Text-to-Speech**: Already had browser TTS fallback - just leave Murf API key empty
3. **AI Chat**: Now supports **Google Gemini** (FREE) and **Hugging Face** (FREE) instead of OpenRouter
4. **Authentication**: Clerk has a generous free tier
5. **Database**: Use free PostgreSQL hosting (Supabase/Neon)

## 📋 Step-by-Step Setup

### Step 1: Get Free API Keys

#### 1.1 Clerk (Authentication) - FREE
1. Go to https://clerk.com/
2. Click "Sign Up" and create a free account
3. Click "Create Application"
4. Choose "Next.js" as your framework
5. Copy these values:
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` (starts with `pk_test_...`)
   - `CLERK_SECRET_KEY` (starts with `sk_test_...`)

**Free Tier Includes:**
- 10,000 Monthly Active Users
- Unlimited sessions
- Social logins (Google, GitHub, etc.)

#### 1.2 Google Gemini API (AI Chat) - FREE
1. Go to https://aistudio.google.com/app/apikey
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the API key

**Free Tier Limits:**
- 15 requests per minute
- 1,500 requests per day
- More than enough for development and testing!

**Alternative: Hugging Face (if you prefer)**
1. Go to https://huggingface.co/
2. Sign up for free
3. Go to Settings → Access Tokens
4. Create a new token
5. Copy the token

**Free Tier Limits:**
- 1,000 requests per day

#### 1.3 Database - Supabase (FREE)
1. Go to https://supabase.com/
2. Sign up for free
3. Click "New Project"
4. Fill in:
   - Project Name: `ai-doctor-agent`
   - Database Password: (create a strong password)
   - Region: Choose closest to you
5. Wait for project to be created (~2 minutes)
6. Go to Settings → Database
7. Copy the "Connection string" under "Connection pooling"
8. It looks like: `postgresql://postgres:[YOUR-PASSWORD]@db.xxx.supabase.co:5432/postgres`

**Free Tier Includes:**
- 500 MB database
- 2 GB bandwidth
- 2 GB file storage

**Alternative: Neon (if you prefer)**
1. Go to https://neon.tech/
2. Sign up for free
3. Create a new project
4. Copy the connection string

**Free Tier Includes:**
- 3 GB storage

### Step 2: Update .env File

Open your `.env` file and update it with your keys:

```env
# AI Chat - Google Gemini (FREE) - REQUIRED
GOOGLE_GEMINI_API_KEY=your_gemini_api_key_here

# OR use Hugging Face (FREE) - Alternative
# HUGGING_FACE_API_KEY=your_huggingface_token_here

# Authentication (Clerk - FREE tier) - REQUIRED
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_key_here
CLERK_SECRET_KEY=sk_test_your_key_here
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/dashboard
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/dashboard

# Database (Supabase or Neon - FREE) - REQUIRED
DATABASE_URL="postgresql://postgres:your_password@db.xxx.supabase.co:5432/postgres"

# Other Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Optional: Leave these empty to use FREE browser APIs
NEXT_PUBLIC_ASSEMBLYAI_API_KEY=
MURF_API_KEY=
OPEN_ROUTER_API_KEY=
```

### Step 3: Set Up Database

1. Make sure your `.env` file has the correct `DATABASE_URL`
2. Run the migration:
   ```bash
   npx prisma migrate dev
   ```
3. This will create the necessary tables in your database

### Step 4: Start the Development Server

```bash
npm run dev
```

Open http://localhost:3000 in your browser!

## 🎯 How It Works Now

### Speech Recognition (FREE)
- **Primary**: Web Speech API (browser built-in)
- **Fallback**: AssemblyAI (if API key provided)
- **Cost**: $0.00

### Text-to-Speech (FREE)
- **Primary**: Browser TTS (built-in)
- **Fallback**: Murf AI (if API key provided)
- **Cost**: $0.00

### AI Chat (FREE)
- **Priority 1**: Google Gemini API (if `GOOGLE_GEMINI_API_KEY` is set)
- **Priority 2**: Hugging Face (if `HUGGING_FACE_API_KEY` is set)
- **Priority 3**: OpenRouter (if `OPEN_ROUTER_API_KEY` is set)
- **Cost**: $0.00 (with Gemini or Hugging Face)

## 🚨 Troubleshooting

### "Web Speech API is not supported"
- **Solution**: Use Chrome, Edge, or Safari browser
- Firefox doesn't support Web Speech API

### "No speech recognition service available"
- **Solution**: Make sure you're using a supported browser
- Or provide AssemblyAI API key as fallback

### "Google Gemini API key not configured"
- **Solution**: Make sure `GOOGLE_GEMINI_API_KEY` is set in `.env`
- Or use `HUGGING_FACE_API_KEY` instead

### Database connection errors
- **Solution**: Check your `DATABASE_URL` in `.env`
- Make sure your Supabase/Neon project is active
- Test the connection string

### Clerk authentication not working
- **Solution**: Verify your Clerk keys are correct
- Make sure redirect URLs match your app URL
- Check Clerk dashboard for any errors

## 💰 Cost Breakdown

| Service | Original Cost | Free Alternative | Your Cost |
|---------|--------------|------------------|-----------|
| AssemblyAI | ~$0.00025/min | Web Speech API | **$0.00** |
| Murf AI | ~$0.01/request | Browser TTS | **$0.00** |
| OpenRouter | ~$0.01/request | Google Gemini | **$0.00** |
| Clerk | Free tier | Free tier | **$0.00** |
| Database | Varies | Supabase/Neon | **$0.00** |

**Total Monthly Cost: $0.00** 🎉

## 📝 Notes

1. **Web Speech API** works best in Chrome and Edge browsers
2. **Google Gemini** has rate limits but is generous for development
3. **Browser TTS** quality varies by browser but works well
4. All free tiers are sufficient for development and small projects
5. You can upgrade to paid services later if needed

## 🎉 You're All Set!

Your AI Doctor Agent is now running on 100% free services. Enjoy building! 🚀



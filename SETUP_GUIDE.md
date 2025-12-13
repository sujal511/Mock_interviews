# 🚀 PrepWise AI Voice Interview - Setup Guide

## 📋 What You Need to Complete

Your application is **80% complete**! Here's what you need to finish it:

---

## 🔑 1. GET API KEYS (Required)

### A. Vapi AI (Voice Interaction) 🎤

**Purpose:** Real-time voice input/output for interviews

**Steps:**
1. Go to https://vapi.ai
2. Click "Sign Up" or "Get Started"
3. Create an account (free tier available)
4. Go to Dashboard → API Keys
5. Copy your **Public Key** and **Private Key**

**Add to `.env.local`:**
```bash
NEXT_PUBLIC_VAPI_PUBLIC_KEY=pk_xxxxxxxxxxxxxxxxxxxxxxxx
VAPI_PRIVATE_KEY=sk_xxxxxxxxxxxxxxxxxxxxxxxx
```

**Documentation:** https://docs.vapi.ai/quickstart

---

### B. Google Gemini API (AI Brain) 🧠

**Purpose:** Analyzes interview answers and provides feedback

**Steps:**
1. Go to https://aistudio.google.com/app/apikey
2. Sign in with your Google account
3. Click "Create API Key"
4. Select "Create API key in new project" or use existing
5. Copy the API key

**Add to `.env.local`:**
```bash
GEMINI_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

**Documentation:** https://ai.google.dev/tutorials/setup

---

## ✅ 2. VERIFY FIREBASE (Already Set Up)

Your Firebase is already configured! Just verify:

```bash
# Check if these exist in .env.local:
✅ REACT_APP_PROJECT_ID
✅ REACT_APP_PROJECT_EMAIL
✅ REACT_APP_PROJECT_PRIVATE_KEY
✅ NEXT_PUBLIC_FIREBASE_API_KEY (newly added)
✅ NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN (newly added)
```

---

## 📦 3. INSTALL DEPENDENCIES (Already Done)

```bash
✅ npm install @vapi-ai/web @google/generative-ai
```

---

## 🐛 4. CRITICAL BUGS FIXED

### ✅ Fixed: Firebase Client Initialization
```typescript
// Before (WRONG):
const app = !getApps.length ? initializeApp(firebaseConfig) : getApp();

// After (CORRECT):
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
```

### ✅ Fixed: Hardcoded Firebase Config
Now using environment variables for security.

---

## 🏗️ 5. WHAT'S ALREADY BUILT

✅ Authentication (Sign In/Sign Up)
✅ Firebase Integration (Admin + Client)
✅ UI Components (Forms, Buttons, Cards)
✅ Routing Structure
✅ TypeScript Types
✅ Tailwind CSS Styling
✅ Toast Notifications

---

## 🚧 6. WHAT YOU NEED TO BUILD

### A. Interview Creation Flow
**File to create:** `app/interview/new/page.tsx`
- Form to select role, level, tech stack
- Generate questions using Gemini
- Save to Firestore

### B. Voice Interview Component
**File to create:** `components/VoiceInterview.tsx`
- Integrate Vapi AI for voice
- Real-time transcription
- Question-by-question flow

### C. Gemini Analysis Service
**File to create:** `lib/services/gemini.ts`
- Send answers to Gemini
- Parse structured feedback
- Return scores and tips

### D. Interview Session Page
**File to create:** `app/interview/[id]/page.tsx`
- Start/stop interview
- Display current question
- Show live status

### E. Feedback Display
**File to create:** `app/interview/[id]/feedback/page.tsx`
- Show detailed analysis
- Display scores
- Improvement tips

---

## 📁 7. RECOMMENDED FILE STRUCTURE

```
app/
├── interview/
│   ├── new/
│   │   └── page.tsx          # Create interview form
│   ├── [id]/
│   │   ├── page.tsx          # Interview session
│   │   └── feedback/
│   │       └── page.tsx      # Feedback display
│
lib/
├── services/
│   ├── gemini.ts             # Gemini API integration
│   ├── vapi.ts               # Vapi AI integration
│   └── interview.ts          # Interview logic
├── actions/
│   ├── interview.action.ts   # Interview CRUD
│   └── feedback.action.ts    # Feedback CRUD
│
components/
├── VoiceInterview.tsx        # Main voice component
├── InterviewForm.tsx         # Create interview form
├── FeedbackCard.tsx          # Feedback display
└── QuestionDisplay.tsx       # Current question UI
```

---

## 🎯 8. IMPLEMENTATION PRIORITY

### Phase 1: Core Voice (2-3 hours)
1. Create Gemini service
2. Create Vapi integration
3. Build VoiceInterview component

### Phase 2: Interview Flow (2-3 hours)
4. Interview creation form
5. Interview session page
6. Question generation

### Phase 3: Feedback (1-2 hours)
7. Feedback analysis
8. Feedback display page
9. Interview history

### Phase 4: Polish (1-2 hours)
10. Error handling
11. Loading states
12. UI improvements

---

## 🔐 9. SECURITY CHECKLIST

✅ Firebase config moved to env variables
✅ API keys not exposed in client code
⚠️ TODO: Remove password from Firestore (in signUp function)
⚠️ TODO: Add route protection middleware
⚠️ TODO: Validate user sessions

---

## 🧪 10. TESTING CHECKLIST

Before going live, test:

- [ ] Sign up new user
- [ ] Sign in existing user
- [ ] Create interview
- [ ] Start voice interview
- [ ] Answer questions
- [ ] Receive feedback
- [ ] View interview history
- [ ] Microphone permissions
- [ ] API error handling

---

## 📚 11. HELPFUL RESOURCES

**Vapi AI:**
- Docs: https://docs.vapi.ai
- Examples: https://github.com/VapiAI/web-examples

**Gemini API:**
- Docs: https://ai.google.dev/docs
- Cookbook: https://github.com/google-gemini/cookbook

**Firebase:**
- Docs: https://firebase.google.com/docs
- Firestore: https://firebase.google.com/docs/firestore

---

## 🚀 12. QUICK START

1. **Get API Keys:**
   ```bash
   # Vapi AI: https://vapi.ai
   # Gemini: https://aistudio.google.com/app/apikey
   ```

2. **Update .env.local:**
   ```bash
   # Add your keys to .env.local
   NEXT_PUBLIC_VAPI_PUBLIC_KEY=your_key
   VAPI_PRIVATE_KEY=your_key
   GEMINI_API_KEY=your_key
   ```

3. **Restart Dev Server:**
   ```bash
   # Stop current server (Ctrl+C)
   npm run dev
   ```

4. **Start Building:**
   - Create Gemini service first
   - Then Vapi integration
   - Then UI components

---

## 💡 13. EXAMPLE CODE SNIPPETS

### Gemini Service Example:
```typescript
// lib/services/gemini.ts
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function analyzeAnswer(question: string, answer: string) {
  const model = genAI.getGenerativeModel({ model: "gemini-pro" });
  
  const prompt = `You are an expert interview evaluator...
  Question: ${question}
  Answer: ${answer}`;
  
  const result = await model.generateContent(prompt);
  return result.response.text();
}
```

### Vapi Integration Example:
```typescript
// components/VoiceInterview.tsx
import Vapi from "@vapi-ai/web";

const vapi = new Vapi(process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY!);

vapi.on("speech-start", () => {
  console.log("User started speaking");
});

vapi.on("speech-end", () => {
  console.log("User stopped speaking");
});

vapi.on("message", (message) => {
  console.log("Transcript:", message.transcript);
});
```

---

## ❓ 14. TROUBLESHOOTING

**Issue:** Vapi not working
- Check API key is correct
- Verify microphone permissions
- Check browser console for errors

**Issue:** Gemini API errors
- Verify API key is valid
- Check quota limits
- Review prompt format

**Issue:** Firebase errors
- Verify all env variables are set
- Check Firestore rules
- Verify authentication is enabled

---

## 📞 15. NEED HELP?

- Vapi Discord: https://discord.gg/vapi
- Gemini Forum: https://discuss.ai.google.dev
- Firebase Support: https://firebase.google.com/support

---

## ✨ YOU'RE ALMOST THERE!

Your foundation is solid. Just add:
1. Vapi API key
2. Gemini API key
3. Build the voice interview component
4. Connect everything together

**Estimated time to complete: 6-8 hours**

Good luck! 🚀

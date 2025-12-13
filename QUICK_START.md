# ⚡ QUICK START - Get Your API Keys

## 🎯 You Need 2 API Keys to Complete the App

---

## 1️⃣ VAPI AI (Voice) - 5 minutes

### Steps:
1. Open: https://vapi.ai
2. Click "Get Started" or "Sign Up"
3. Create account (use Google/GitHub for faster signup)
4. Go to: Dashboard → Settings → API Keys
5. Copy both keys:
   - **Public Key** (starts with `pk_`)
   - **Private Key** (starts with `sk_`)

### Add to `.env.local`:
```bash
NEXT_PUBLIC_VAPI_PUBLIC_KEY=pk_your_key_here
VAPI_PRIVATE_KEY=sk_your_key_here
```

**Free Tier:** 10 minutes of voice per month
**Pricing:** https://vapi.ai/pricing

---

## 2️⃣ GOOGLE GEMINI (AI) - 2 minutes

### Steps:
1. Open: https://aistudio.google.com/app/apikey
2. Sign in with Google
3. Click "Create API Key"
4. Select "Create API key in new project"
5. Copy the key (starts with `AIza`)

### Add to `.env.local`:
```bash
GEMINI_API_KEY=AIzaSy_your_key_here
```

**Free Tier:** 60 requests per minute
**Pricing:** Free for most use cases

---

## ✅ VERIFY YOUR .env.local FILE

Your complete `.env.local` should look like this:

```bash
# Firebase (Already configured ✅)
REACT_APP_PROJECT_ID="prepwisw-60060"
REACT_APP_PROJECT_EMAIL="firebase-adminsdk-fbsvc@prepwisw-60060.iam.gserviceaccount.com"
REACT_APP_PROJECT_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n..."

NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyAbr9arWnPdqaNRBROemU8tSHzOECAY2rM
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=prepwisw-60060.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=prepwisw-60060
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=prepwisw-60060.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=908648160167
NEXT_PUBLIC_FIREBASE_APP_ID=1:908648160167:web:7516c3245a85238d43b482
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=G-QKW3QQ2SYR

# Vapi AI (ADD YOUR KEYS HERE 👇)
NEXT_PUBLIC_VAPI_PUBLIC_KEY=pk_your_actual_key_here
VAPI_PRIVATE_KEY=sk_your_actual_key_here

# Gemini API (ADD YOUR KEY HERE 👇)
GEMINI_API_KEY=AIzaSy_your_actual_key_here

# Environment
NODE_ENV=development
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 🔄 RESTART YOUR SERVER

After adding keys:

```bash
# Stop the current server (Ctrl+C in terminal)
# Then restart:
npm run dev
```

---

## 🧪 TEST YOUR KEYS

### Test Vapi:
```typescript
// In browser console:
const vapi = new Vapi(process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY);
console.log(vapi); // Should not throw error
```

### Test Gemini:
```bash
# Test with curl:
curl "https://generativelanguage.googleapis.com/v1/models?key=YOUR_GEMINI_KEY"
```

---

## 📦 PACKAGES ALREADY INSTALLED

✅ `@vapi-ai/web` - Voice interaction
✅ `@google/generative-ai` - AI analysis
✅ `firebase` - Authentication & Database
✅ All other dependencies

---

## 🎯 NEXT STEPS AFTER GETTING KEYS

1. ✅ Get Vapi API keys
2. ✅ Get Gemini API key
3. ✅ Add to .env.local
4. ✅ Restart server
5. 🚧 Build voice interview component
6. 🚧 Integrate Gemini analysis
7. 🚧 Create interview flow
8. 🚧 Add feedback display

---

## 💰 COST ESTIMATE

**Development (Free Tier):**
- Vapi: 10 min/month FREE
- Gemini: 60 req/min FREE
- Firebase: Generous free tier

**Production (Estimated):**
- Vapi: ~$0.05 per minute
- Gemini: ~$0.001 per request
- Firebase: Pay as you grow

**For 100 interviews/month:**
- ~$5-10 total cost

---

## 🆘 TROUBLESHOOTING

**"Invalid API Key" error:**
- Double-check you copied the full key
- No extra spaces or quotes
- Restart dev server after adding

**Vapi not connecting:**
- Check browser console
- Allow microphone permissions
- Try in Chrome/Edge (best support)

**Gemini quota exceeded:**
- Wait 1 minute (rate limit)
- Check API key is active
- Verify billing if needed

---

## 📞 SUPPORT LINKS

- **Vapi Docs:** https://docs.vapi.ai
- **Vapi Discord:** https://discord.gg/vapi
- **Gemini Docs:** https://ai.google.dev/docs
- **Firebase Console:** https://console.firebase.google.com

---

## ⏱️ TIME TO COMPLETE

- Get Vapi keys: **5 minutes**
- Get Gemini key: **2 minutes**
- Update .env.local: **1 minute**
- Test keys: **2 minutes**

**Total: ~10 minutes** ⚡

---

## 🎉 THAT'S IT!

Once you have both keys in `.env.local`, you're ready to build the voice interview features!

Check `SETUP_GUIDE.md` for detailed implementation steps.

# 🔧 API Setup Guide - Fixing 400 Errors

If you're getting **400 Bad Request** errors from Adzuna API, your API credentials are likely invalid or expired.

## ❌ The Problem

When you see:
```
nginx / 400
Well this is embarrassing...
```

This means Adzuna is rejecting your API keys. The keys are being sent correctly, but they're either:
- Invalid/expired
- Not activated
- Wrong format
- Account suspended

## ✅ Solution Steps

### Step 1: Verify Your API Keys

1. Go to https://developer.adzuna.com/
2. Log in to your account
3. Go to "My Account" or "API Keys" section
4. Check if your keys match what's in your `.env` file

### Step 2: Check Account Status

- Make sure your Adzuna account is **activated**
- Check if there are any account warnings or suspensions
- Verify your API quota hasn't been exceeded

### Step 3: Regenerate API Keys

If keys are invalid:

1. In Adzuna dashboard, regenerate your API keys
2. Copy the new **APP_ID** and **APP_KEY**
3. Update your `.env` file:
   ```bash
   ADZUNA_APP_ID=your_new_app_id_here
   ADZUNA_APP_KEY=your_new_app_key_here
   ```
4. **Restart your server** (Ctrl+C, then `npm run dev:all`)

### Step 4: Test Your Keys

Test your API keys directly:

```bash
curl "https://api.adzuna.com/v1/api/jobs/us/search/1?app_id=YOUR_APP_ID&app_key=YOUR_APP_KEY&what=developer&results_per_page=1&content_type=json"
```

If you get JSON back (not HTML error page), your keys work!

## 🔄 Alternative: Use SerpAPI

If Adzuna continues to have issues, you can use SerpAPI instead:

1. Sign up at https://serpapi.com/
2. Get your API key
3. Add to `.env`:
   ```
   SERP_API_KEY=your_serp_api_key_here
   ```

SerpAPI uses Google Jobs and is often more reliable.

## 📝 Current API Key Format

Your keys should be:
- **APP_ID**: 8+ characters (usually letters/numbers)
- **APP_KEY**: 32+ characters (hexadecimal string)

If your keys don't match this format, they're likely wrong.

## 🆘 Still Not Working?

1. **Check server logs** - Look for detailed error messages
2. **Verify .env file** - Make sure no quotes or spaces around values
3. **Test with curl** - Use the command above to test keys directly
4. **Contact Adzuna Support** - If keys are correct but still failing

---

**Remember**: After updating `.env`, you MUST restart your server!


# Fixing .env File Issues

If your API keys aren't working, follow these steps:

## Step 1: Check .env File Location

Your `.env` file **must** be in the project root (same folder as `package.json`):

```
/Users/myx/git/
├── .env          ← Must be here
├── package.json
├── server/
└── src/
```

## Step 2: Check .env File Format

Your `.env` file should look like this (no spaces, no quotes):

```env
ADZUNA_APP_ID=12345678
ADZUNA_APP_KEY=abcdef1234567890abcdef1234567890
```

**Common Mistakes:**
- ❌ `ADZUNA_APP_ID = 12345678` (spaces around =)
- ❌ `ADZUNA_APP_ID="12345678"` (quotes not needed)
- ❌ `ADZUNA_APP_ID: 12345678` (wrong separator)
- ✅ `ADZUNA_APP_ID=12345678` (correct)

## Step 3: Restart the Server

**IMPORTANT:** After changing `.env`, you **must restart the server**:

1. Stop the server (Ctrl+C)
2. Start it again:
   ```bash
   npm run dev:all
   ```

## Step 4: Verify Environment Variables

Check the server console output when you start it. You should see:

```
📋 Environment Variables Status:
   ADZUNA_APP_ID: ✅ Set
   ADZUNA_APP_KEY: ✅ Set
   .env file path: /Users/myx/git/.env
   .env file exists: ✅ Yes
```

Or visit: `http://localhost:3001/api/debug/env` to check if variables are loaded.

## Step 5: Test Job Search

1. Go to "Search Jobs" in the app
2. Enter keywords (e.g., "developer")
3. Enter location (e.g., "us")
4. Click "Search Jobs"

If it still doesn't work, check the browser console and server logs for error messages.

## Troubleshooting

### Problem: Variables show as "Not set"
**Solution:** 
- Check file is named exactly `.env` (not `.env.txt` or `env`)
- Check file is in project root
- Restart server

### Problem: Variables show as "Set" but search fails
**Solution:**
- Verify your API keys are correct at https://developer.adzuna.com/
- Check if your API keys have expired
- Make sure there are no trailing spaces in the .env file

### Problem: "Invalid API credentials" error
**Solution:**
- Get new API keys from https://developer.adzuna.com/
- Make sure you copied the full key (they're long strings)

### Problem: Server can't find .env file
**Solution:**
```bash
# Check if file exists
ls -la .env

# If not, create it
touch .env

# Then add your keys
echo "ADZUNA_APP_ID=your_id" >> .env
echo "ADZUNA_APP_KEY=your_key" >> .env
```

## Need Help?

1. Check server console for error messages
2. Check browser console (F12) for API errors
3. Visit `http://localhost:3001/api/debug/env` to see environment status


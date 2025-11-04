# 🔐 Environment Variables Setup Guide

Your `.env.local` has been updated with placeholders. Here's what you need to fill in:

---

## ✅ Already Configured (No Action Needed)

These are already set up and working:
- ✅ `LLM_PROVIDER=anthropic` 
- ✅ `ANTHROPIC_API_KEY` (Your Claude API key)
- ✅ `OPENAI_API_KEY` (Your OpenAI API key)
- ✅ `DATABASE_URL` (SQLite database)
- ✅ `NEXTAUTH_SECRET` & `NEXTAUTH_URL`
- ✅ Google Maps API keys

---

## 📧 Email Notifications (Optional but Recommended)

**What you need to fill in:**

```bash
SMTP_USER=YOUR_EMAIL@gmail.com
SMTP_PASS=YOUR_GMAIL_APP_PASSWORD
```

### How to Get Gmail App Password:

1. **Go to Google Account Settings:**
   - Visit: https://myaccount.google.com/apppasswords
   - Or: Google Account → Security → 2-Step Verification → App passwords

2. **Generate App Password:**
   - App name: "Saga Events"
   - Click "Create"
   - Copy the 16-character password (e.g., `abcd efgh ijkl mnop`)

3. **Update .env.local:**
   ```bash
   SMTP_USER=youremail@gmail.com
   SMTP_PASS=abcdefghijklmnop  # Remove spaces
   ```

**Note:** You must have 2-Factor Authentication enabled on your Google account to generate app passwords.

### Alternative Email Providers:

**SendGrid:**
```bash
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=YOUR_SENDGRID_API_KEY
```

**Mailgun:**
```bash
SMTP_HOST=smtp.mailgun.org
SMTP_PORT=587
SMTP_USER=postmaster@your-domain.mailgun.org
SMTP_PASS=YOUR_MAILGUN_PASSWORD
```

**Outlook/Hotmail:**
```bash
SMTP_HOST=smtp-mail.outlook.com
SMTP_PORT=587
SMTP_USER=youremail@outlook.com
SMTP_PASS=your_password
```

---

## 🔐 Cron Job Security (Optional)

**What you need to fill in:**

```bash
CRON_SECRET=YOUR_RANDOM_SECRET_STRING
```

### How to Generate a Random Secret:

**Option 1 - Command Line (PowerShell):**
```powershell
-join ((65..90) + (97..122) + (48..57) | Get-Random -Count 32 | % {[char]$_})
```

**Option 2 - Online Generator:**
- Visit: https://www.random.org/strings/
- Generate a 32-character alphanumeric string

**Option 3 - Simple String:**
```bash
CRON_SECRET=my-super-secret-cron-key-12345
```

**What it's used for:**
- Protects your cron job endpoints in production
- Prevents unauthorized triggering of weekend picks and daily glance emails
- Only needed if deploying to production with external cron schedulers

---

## 📅 Google Calendar (Optional - for Calendar Features)

**What you need to fill in:**

```bash
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

### How to Get Google OAuth Credentials:

1. **Go to Google Cloud Console:**
   - Visit: https://console.cloud.google.com/

2. **Create/Select a Project:**
   - Click "Select a project" → "New Project"
   - Name: "Saga Events"
   - Click "Create"

3. **Enable Google Calendar API:**
   - Go to "APIs & Services" → "Library"
   - Search "Google Calendar API"
   - Click "Enable"

4. **Create OAuth Credentials:**
   - Go to "APIs & Services" → "Credentials"
   - Click "Create Credentials" → "OAuth client ID"
   - Application type: "Web application"
   - Name: "Saga Events Web"
   - Authorized redirect URIs:
     - Add: `http://localhost:3000/api/calendar/callback`
     - Add: `https://your-domain.com/api/calendar/callback` (for production)
   - Click "Create"

5. **Copy Credentials:**
   - Copy the "Client ID"
   - Copy the "Client secret"

6. **Update .env.local:**
   ```bash
   GOOGLE_CLIENT_ID=123456789-abcdefg.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=GOCSPX-your-secret-here
   ```

---

## 🌐 Base URL (Already Set)

```bash
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

**Change this in production:**
- Replace with your actual domain: `https://saga-events.vercel.app`
- Used for email links and OAuth redirects

---

## ✅ Quick Setup Checklist

Minimum required (already done):
- [x] `LLM_PROVIDER` - Set to `anthropic`
- [x] `ANTHROPIC_API_KEY` - Your key is configured
- [x] `DATABASE_URL` - SQLite configured

Optional but recommended:
- [ ] `SMTP_USER` - Your Gmail address
- [ ] `SMTP_PASS` - Gmail app password
- [ ] `CRON_SECRET` - Random string for security
- [ ] `GOOGLE_CLIENT_ID` - For calendar integration
- [ ] `GOOGLE_CLIENT_SECRET` - For calendar integration

---

## 🧪 Test Your Configuration

### Test AI Chat (Should work now):
```bash
npm run dev
# Visit http://localhost:3000/ai
```

### Test Email Notifications (after SMTP setup):
```bash
curl http://localhost:3000/api/cron/weekend-picks
```

### Test Calendar Integration (after Google OAuth setup):
```bash
# Visit http://localhost:3000/settings
# Click "Connect Google Calendar"
```

---

## ❓ FAQ

**Q: Do I need email notifications to use the app?**  
A: No! The AI chat, event search, and ranking work without emails. Emails are only for Friday weekend picks and daily glances.

**Q: Do I need Google Calendar integration?**  
A: No! The app works without it. Calendar integration enables checking your availability and creating calendar holds for events.

**Q: What if I don't set CRON_SECRET?**  
A: It's fine for development. Only needed in production to prevent unauthorized cron job triggers.

**Q: Can I use a different email provider?**  
A: Yes! See the "Alternative Email Providers" section above.

**Q: My Gmail app password isn't working.**  
A: Make sure:
  1. You have 2FA enabled on your Google account
  2. You removed all spaces from the 16-character password
  3. You're using an "App Password", not your regular Gmail password

---

## 🚀 You're Ready!

Once you fill in the variables you need, restart your dev server:

```bash
npm run dev
```

Then test the features at:
- 🤖 AI Chat: http://localhost:3000/ai
- ⚙️ Settings: http://localhost:3000/settings
- 📅 Events: http://localhost:3000/events

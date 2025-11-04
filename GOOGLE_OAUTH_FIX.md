# 🔧 Fix Google Calendar OAuth 403 Error

## Problem:
`Error 403: access_denied` when trying to connect Google Calendar

## Root Cause:
Your OAuth app is in "Testing" mode, which requires you to add authorized test users.

---

## ✅ Solution (Takes 2 minutes):

### Step 1: Go to OAuth Consent Screen
1. Open: https://console.cloud.google.com/apis/credentials/consent
2. Make sure you're in the correct project: "Saga Events"

### Step 2: Add Test Users
1. Scroll down to **"Test users"** section
2. Click **"+ ADD USERS"**
3. Enter your email address: `mayowavibecode@gmail.com`
4. Click **"SAVE"**

### Step 3: Try Again
1. Go back to: http://localhost:3000/settings
2. Click "Connect Google Calendar"
3. ✅ Should work now!

---

## Alternative: Publish the App (Optional)

If you want anyone to be able to connect (not just test users):

1. Go to OAuth consent screen
2. Click **"PUBLISH APP"** button
3. Confirm the dialog
4. App status changes to "In production"
5. Now anyone can connect their calendar

**Note:** For testing, just adding yourself as a test user is enough!

---

## Current OAuth Settings (For Reference):

```
Client ID: 142759327119-kapi2emp8d5l4669inbrbcm3m1eo29h9.apps.googleusercontent.com
Client Secret: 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
Redirect URI: http://localhost:3000/api/calendar/callback
Scopes:
  - https://www.googleapis.com/auth/calendar.readonly
  - https://www.googleapis.com/auth/calendar.events
```

---

## ✅ Quick Fix Checklist:

- [ ] Go to Google Cloud Console
- [ ] Navigate to OAuth consent screen
- [ ] Add your email as test user
- [ ] Try connecting calendar again

**That's it!** 🎉

# 🚀 Quick Start - Phase 4

## ✅ Phase 4 is COMPLETE and Ready to Use!

### **Start the Server**
```bash
npm run dev
```

Visit: http://localhost:3000

---

## 🎯 **Try These Features**

### **1. Admin Dashboard**
- URL: http://localhost:3000/admin
- User: `demo@saga.app` (has admin role)
- Features:
  - View platform stats
  - Approve/reject pending events
  - Resolve content flags

### **2. Sign In**
- URL: http://localhost:3000/sign-in
- OAuth buttons (Google, Apple) - ready but need credentials
- Credentials login available (OAUTH_ONLY=0)

### **3. Password Reset**
- URL: http://localhost:3000/forgot-password
- Enter email to get reset link
- ⚠️ Needs EMAIL_SERVER configured

### **4. Create Event**
- URL: http://localhost:3000/organizer/new
- New events start as "draft"
- Need admin approval to appear publicly

### **5. Explore Events**
- URL: http://localhost:3000/explore
- Only shows "published" events
- 32 events seeded across 4 cities

---

## 🔑 **Key Environment Variables**

Add to `.env.local`:

```bash
# Required for NextAuth
NEXTAUTH_SECRET=your-super-secret-key-here
NEXTAUTH_URL=http://localhost:3000

# Admin user (already set up as demo@saga.app)
DEFAULT_ADMIN_EMAIL=demo@saga.app

# OAuth (Optional - set up in Google/Apple consoles)
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret

# Email (Optional - for password reset)
EMAIL_SERVER=smtp://user:pass@smtp.example.com:587
EMAIL_FROM=Saga <no-reply@saga.app>

# Feature Toggles
NEXT_PUBLIC_OAUTH_ONLY=0  # Set to 1 to hide credentials login
```

---

## 📊 **What's Different from Phase 3**

### **New Features**
1. ✅ **Role-Based Access** - Users can be attendee, organizer, or admin
2. ✅ **Event Moderation** - New events need approval before going live
3. ✅ **Admin Dashboard** - Centralized moderation interface
4. ✅ **Password Reset** - Email-based password recovery
5. ✅ **Content Flagging** - Users can report inappropriate events
6. ✅ **OAuth Ready** - Google and Apple sign-in configured

### **Changed Behavior**
- **Events**: New events are `draft` by default (need admin approval)
- **Public API**: Only shows `published` events
- **Auth**: Multiple providers supported (credentials, Google, Apple)
- **Sessions**: Now include user role

---

## 🐛 **Troubleshooting**

### **"Access Denied" on Admin Page**
- User needs `admin` role
- Run: `npx ts-node --project tsconfig.seed.json prisma/seed_admin.ts`
- Make sure `DEFAULT_ADMIN_EMAIL=demo@saga.app` is set

### **No Events Showing**
- Check events are `published` not `draft`
- Go to `/admin` and approve any pending events

### **Password Reset Not Working**
- EMAIL_SERVER must be configured
- Check console for error messages
- Tokens expire after 30 minutes

### **OAuth Not Working**
- Need to create OAuth apps in Google/Apple consoles
- Add callback URL: `http://localhost:3000/api/auth/callback/google`
- Set CLIENT_ID and CLIENT_SECRET in `.env.local`

---

## 🎨 **Next Steps**

### **Quick Wins**
1. Set up Google OAuth (easiest)
2. Configure email service (for password reset)
3. Create test accounts with different roles
4. Try flagging an event and resolving it as admin

### **Production Ready**
1. Switch to PostgreSQL
2. Set strong NEXTAUTH_SECRET
3. Add rate limiting
4. Configure production OAuth apps
5. Set up email service

---

## 📚 **Documentation**

- Full details: `PHASE4_COMPLETE.md`
- Implementation log: `PHASE4_IMPLEMENTATION.md`
- Environment template: `.env.example`

---

**🎉 Enjoy your enterprise-ready event platform!**

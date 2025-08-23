# 🛡️ **Security Guide - Protecting Sensitive Data**
*Keep Your Startup's Secrets Safe - Spoon-Fed Instructions*

---

## 🚨 **CRITICAL: What NEVER Goes to GitHub**

**These are SECRETS - NEVER push to GitHub:**

### 🔑 **Environment Variables (.env.local)**
```env
# ❌ NEVER COMMIT THESE TO GITHUB ❌
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyA...
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----..."
BUNNY_STREAM_ACCESS_KEY=062ff709-1c6b...
NEXTAUTH_SECRET=abc123def456...
```

### 📄 **Firebase Service Account Files**
```json
❌ firebase-adminsdk-xyz123.json
❌ serviceAccount.json  
❌ firebase-config.json
❌ Any .json file with Firebase credentials
```

### 🗂️ **Other Sensitive Files**
```
❌ .env (any environment file)
❌ .env.production
❌ .env.staging
❌ config/secrets.js
❌ Any file with passwords/API keys
❌ Database backup files
❌ SSL certificate files (.pem, .key)
```

---

## 🛡️ **How to Keep Secrets Safe**

### **STEP 1: Local Development (Your Computer)**

**Always use `.env.local` for secrets:**

```bash
# ✅ CORRECT: Store in .env.local (gitignored)
C:\Users\durga\OneDrive\Desktop\e-learning\E-Learning\.env.local

# ❌ WRONG: Don't put secrets in code
const apiKey = "AIzaSyA123..."; // ❌ NEVER DO THIS
```

**Create `.env.local` in your project root:**
```env
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=G-ABC123

# Firebase Admin SDK (Server-side)  
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk@your_project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_FULL_PRIVATE_KEY_HERE\n-----END PRIVATE KEY-----"

# Bunny.net Configuration
BUNNY_STREAM_ACCESS_KEY=your_bunny_access_key
BUNNY_STREAM_LIBRARY_ID=your_bunny_library_id
NEXT_PUBLIC_BUNNY_STREAM_LIBRARY_ID=your_bunny_library_id

# NextAuth Configuration
NEXTAUTH_SECRET=your_random_secret_32_characters_minimum
NEXTAUTH_URL=http://localhost:3000
```

### **STEP 2: GitHub (Source Code)**

**Verify `.gitignore` protects secrets:**

```gitignore
# Environment variables (CRITICAL!)
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# Firebase
firebase-debug.log
.firebase/
firebase-adminsdk-*.json

# Never commit these
*.key
*.pem
config/secrets.*
```

**Double-check before every commit:**
```bash
# ✅ Verify no secrets will be pushed
git status

# ✅ Should NOT see any .env files
# ✅ Should NOT see any .json credential files

# If you see secrets, STOP and add to .gitignore!
```

### **STEP 3: Vercel (Production)**

**Add secrets as Environment Variables in Vercel Dashboard:**

1. **Project Settings → Environment Variables**
2. **Add each secret individually:**
   ```
   Name: FIREBASE_PROJECT_ID
   Value: your-project-id
   Environment: Production, Preview, Development
   ```

3. **For `FIREBASE_PRIVATE_KEY`, special handling:**
   ```
   Name: FIREBASE_PRIVATE_KEY  
   Value: "-----BEGIN PRIVATE KEY-----\nYOUR_KEY_HERE\n-----END PRIVATE KEY-----"
   
   ⚠️ Keep the quotes and \n characters exactly as shown!
   ```

---

## 🔒 **Environment Variable Security Levels**

### **Public Variables (NEXT_PUBLIC_*)**
```env
# ✅ Safe to see in browser (still don't commit to GitHub)
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyA...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project
NEXT_PUBLIC_BUNNY_STREAM_LIBRARY_ID=123456

# These are visible to users but that's intended
```

### **Private Variables (No NEXT_PUBLIC_)**
```env
# 🔒 NEVER visible to users (server-only)
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----..."
BUNNY_STREAM_ACCESS_KEY=062ff709...
NEXTAUTH_SECRET=abc123...

# These must be kept secret always
```

---

## 🔄 **Secret Rotation Best Practices**

### **When to Rotate Secrets:**
- ✅ **Every 90 days** (quarterly rotation)
- ✅ **When team member leaves**
- ✅ **After any security incident**
- ✅ **Before major product launch**
- ✅ **If accidentally exposed**

### **How to Rotate Secrets:**

**1. Firebase Service Account:**
```bash
# Firebase Console → Project Settings → Service Accounts
# Click "Generate new private key"
# Download new JSON file
# Update FIREBASE_PRIVATE_KEY in Vercel
# Delete old service account key
```

**2. Bunny.net Access Key:**
```bash
# Bunny.net Dashboard → Account → API Keys
# Create new API key
# Update BUNNY_STREAM_ACCESS_KEY in Vercel
# Delete old API key
```

**3. NextAuth Secret:**
```bash
# Generate new secret:
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# Update NEXTAUTH_SECRET in Vercel
# Deploy new version
```

---

## 🚨 **Emergency: If Secrets Are Compromised**

### **If you accidentally pushed secrets to GitHub:**

**IMMEDIATE ACTIONS (within 5 minutes):**

1. **Remove from GitHub:**
   ```bash
   # Remove file from tracking
   git rm --cached .env.local
   
   # Add to .gitignore
   echo ".env.local" >> .gitignore
   
   # Commit removal
   git commit -m "Remove sensitive environment file"
   git push origin main
   ```

2. **Rotate ALL secrets immediately:**
   - ✅ Generate new Firebase service account
   - ✅ Generate new Bunny.net API key  
   - ✅ Generate new NextAuth secret
   - ✅ Update all environment variables

3. **Check repository history:**
   ```bash
   # See if secrets are in git history
   git log --all --full-history -- .env.local
   
   # If found in history, contact GitHub support
   # Or make repository private immediately
   ```

**FOLLOW-UP ACTIONS (within 24 hours):**
- ✅ **Monitor Firebase** for unusual activity
- ✅ **Monitor Bunny.net** for unauthorized usage
- ✅ **Review access logs** in all services
- ✅ **Update team** on new secrets
- ✅ **Document incident** for future prevention

---

## 🔍 **Security Audit Checklist**

### **Monthly Security Review:**

```bash
# ✅ Check .gitignore is protecting secrets
cat .gitignore | grep -E "\\.env|firebase"

# ✅ Verify no secrets in code
grep -r "AIzaSy" . --exclude-dir=node_modules
grep -r "PRIVATE KEY" . --exclude-dir=node_modules

# ✅ Check environment variables in Vercel
# Log into Vercel → Project Settings → Environment Variables

# ✅ Review Firebase project permissions
# Firebase Console → IAM & Admin

# ✅ Review Bunny.net access logs
# Bunny.net Dashboard → Analytics
```

### **Security Monitoring:**

**Set up alerts for:**
- ✅ **Unusual Firebase API usage**
- ✅ **High Bunny.net bandwidth**
- ✅ **Failed authentication attempts**
- ✅ **New user registrations** (if suspicious)

---

## 👥 **Team Security Practices**

### **For Your Development Team:**

**1. Onboarding New Developers:**
```bash
# ✅ Give them this security guide
# ✅ Create separate .env.local for them
# ✅ Don't share your .env.local file
# ✅ Add them to Firebase project with limited permissions
# ✅ Give them read-only Bunny.net access initially
```

**2. Team Environment Variables:**
```env
# Each developer should have their own:
FIREBASE_PROJECT_ID=development-project-id
BUNNY_STREAM_LIBRARY_ID=development-library-id

# Production secrets only with senior developers
```

**3. Access Control:**
```
🔒 Production Access:
├── Lead Developer: Full access
├── Senior Developers: Read/write access  
├── Junior Developers: Development environment only
└── Freelancers: Limited scope access

🔐 Secret Access:
├── Only 2-3 people should have production secrets
├── Use password managers (1Password, Bitwarden)
├── Never share secrets in Slack/email
└── Regular access reviews
```

---

## 🛡️ **Advanced Security Measures**

### **1. Firebase Security Rules Hardening:**
```javascript
// Production rules should be restrictive
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Remove "allow read, write: if true;" for production
    // Use specific authentication checks
  }
}
```

### **2. API Rate Limiting:**
```javascript
// Implement in pages/api routes
export default async function handler(req, res) {
  // Add rate limiting logic
  const userIP = req.headers['x-forwarded-for'] || req.connection.remoteAddress;
  
  // Limit requests per IP
  if (isRateLimited(userIP)) {
    return res.status(429).json({ error: 'Too many requests' });
  }
  
  // Your API logic
}
```

### **3. Input Validation:**
```javascript
// Always validate user input
import Joi from 'joi';

const schema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
});

const { error, value } = schema.validate(req.body);
if (error) {
  return res.status(400).json({ error: error.details[0].message });
}
```

---

## 📋 **Security Compliance Checklist**

### **For Startup/Business Compliance:**

```
🏢 Business Security:
├── ✅ All secrets are in secure storage (not GitHub)
├── ✅ Team has security training
├── ✅ Regular security audits scheduled
├── ✅ Incident response plan documented
├── ✅ Customer data protection implemented
├── ✅ GDPR/Privacy policy created
└── ✅ Terms of service include security clauses

🔒 Technical Security:
├── ✅ HTTPS enabled (automatic with Vercel)
├── ✅ Firebase security rules implemented
├── ✅ Input validation on all forms
├── ✅ Rate limiting on API endpoints
├── ✅ User authentication required
├── ✅ File upload restrictions in place
└── ✅ Error messages don't expose sensitive info

📊 Monitoring Security:
├── ✅ Error tracking configured (Sentry)
├── ✅ Security alerts set up
├── ✅ Access logs reviewed monthly
├── ✅ Unusual activity monitoring
└── ✅ Regular security assessments
```

---

## 🎓 **Security Education for Your Team**

### **Common Security Mistakes to Avoid:**

```bash
❌ Committing .env files to GitHub
❌ Hardcoding API keys in source code
❌ Using weak passwords for accounts
❌ Sharing production credentials in chat
❌ Not rotating secrets regularly
❌ Giving too many permissions to team members
❌ Not monitoring for security incidents
❌ Ignoring security warnings from services
```

### **Good Security Habits:**

```bash
✅ Always use .env.local for secrets
✅ Regular secret rotation (quarterly)
✅ Principle of least privilege (minimal access)
✅ Regular security training for team
✅ Document security procedures
✅ Monitor for security incidents
✅ Use strong, unique passwords
✅ Enable 2FA on all accounts
```

---

## 🚀 **Your Security is Professional-Grade!**

**Following this guide ensures:**
- ✅ **Startup-level security** practices
- ✅ **Investor confidence** in your platform
- ✅ **Customer data protection**
- ✅ **Compliance** with industry standards
- ✅ **Team security** awareness
- ✅ **Incident response** readiness

**Your e-learning platform is now secure enough for worldwide launch and enterprise customers! 🛡️🌍**

---

## 📞 **Security Resources**

**For ongoing security:**
- **Firebase Security Docs**: [https://firebase.google.com/docs/rules](https://firebase.google.com/docs/rules)
- **Next.js Security**: [https://nextjs.org/docs/advanced-features/security-headers](https://nextjs.org/docs/advanced-features/security-headers)
- **Vercel Security**: [https://vercel.com/docs/security](https://vercel.com/docs/security)
- **OWASP Top 10**: [https://owasp.org/www-project-top-ten/](https://owasp.org/www-project-top-ten/)

**Remember: Security is not a one-time setup - it's an ongoing practice! 🔒**

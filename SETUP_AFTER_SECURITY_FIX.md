# 🔧 SETUP GUIDE - After Security Fixes

This guide helps you complete the security setup after `.gitignore` was added.

## Step 1: Rotate Your Firebase Credentials ⚠️

**CRITICAL**: Your Firebase private key was exposed in git history.

1. Go to [Firebase Console](https://console.firebase.google.com/project/shinkai-27fb1/settings/serviceaccounts/adminsdk)
2. Click **"Generate New Private Key"**
3. Download the JSON file
4. Replace `backend/config/serviceAccountKey.json` with the new credentials

## Step 2: Untrack the Secret File from Git

The file is currently tracked in git. Untrack it:

```bash
git rm --cached backend/config/serviceAccountKey.json
git rm --cached frontend/android/app/google-services.json
git commit -m "chore: untrack sensitive files from git"
```

## Step 3: Add `.gitignore` Changes

```bash
git add .gitignore
git add backend/config/serviceAccountKey.example.json
git commit -m "chore: add security .gitignore and credential templates"
```

## Step 4: Create Environment Files (Don't Commit These!)

### Backend Setup

```bash
# Create .env file with R2 credentials
echo "R2_ACCESS_KEY_ID=your_cloudflare_access_key" > backend/.env
echo "R2_SECRET_ACCESS_KEY=your_cloudflare_secret_key" >> backend/.env
```

The `.env` file is already ignored by `.gitignore`.

## Step 5: Clean Git History (Recommended)

Remove the exposed secret completely from git history:

### Using git-filter-repo (Best Option):

```bash
# Install if needed: pip install git-filter-repo

git filter-repo --path backend/config/serviceAccountKey.json --invert-paths
git filter-repo --path frontend/android/app/google-services.json --invert-paths

# Force push (teammates will need to re-clone)
git push origin --force-with-lease
```

### Alternative: Using BFG Repo-Cleaner

```bash
# Download BFG jar file and run:
bfg --delete-files '*.json' --protect backend/config/serviceAccountKey.example.json
git reflog expire --expire=now --all
git gc --prune=now --aggressive
git push origin --force-with-lease
```

## Step 6: Verify Everything

```bash
# Check that secrets are NOT in git
git log --all --source -S 'private_key' | head

# Check what will be committed
git status

# Run these - should show no files:
git ls-files -- backend/config/serviceAccountKey.json
git ls-files -- frontend/android/app/google-services.json
```

## Step 7: Notify Your Team

- ⚠️ Share the SECURITY_ALERT.md with your team
- 📢 Tell them to pull the updated .gitignore
- 🔄 They should re-clone or reset their repos if they pushed changes

## Ongoing Prevention

### Add Pre-Commit Hook (Optional but Recommended)

```bash
# Install dependencies
npm install --save-dev husky lint-staged

# Setup husky
npx husky install

# Add pre-commit hook for secret scanning
npm install --save-dev secretlint

# Create hook
npx husky add .husky/pre-commit "npx secretlint"
```

### GitHub Secret Scanning (If using GitHub)

1. Go to Settings → Security
2. Enable **"Secret scanning"**
3. Check "Push protection" to block commits with secrets

---

## File Structure After Setup

```
backend/
├── config/
│   ├── serviceAccountKey.example.json    ← Template (in git)
│   └── serviceAccountKey.json            ← Your credentials (gitignored)
├── .env                                   ← Environment variables (gitignored)
└── src/
    └── app.ts                            ← Loads config from above

frontend/
├── android/
│   └── app/
│       ├── google-services.json          ← Your credentials (gitignored)
│       └── google-services.example.json  ← Template (optional, in git)
└── src/
```

---

## Troubleshooting

### "Still seeing secrets in git status"
- Run: `git rm --cached backend/config/serviceAccountKey.json`
- If file is still tracked after .gitignore, git needs it explicitly removed

### "Changes broken after untracking?"
- Copy your current `.json` file to a safe location first
- Then untrack and re-add
- Restart your backend service

### ".gitignore not working for existing files"
```bash
# Clear git cache and re-apply .gitignore
git rm --cached -r .
git add .
git commit -m "chore: apply updated .gitignore"
```

---

## What's Protected Now ✅

| Category | Files | Status |
|----------|-------|--------|
| Firebase | `serviceAccountKey.json` | ✅ Ignored |
| Mobile Config | `google-services.json` | ✅ Ignored |
| Environment | `.env*` | ✅ Ignored |
| Keys | `*.key`, `*.pem`, `*.keystore` | ✅ Ignored |
| Builds | `node_modules/`, `build/`, `.gradle/` | ✅ Ignored |
| IDE | `.vscode/`, `.idea/` | ✅ Ignored |

---

## Next Steps

1. [ ] Rotate Firebase credentials
2. [ ] Untrack exposed files from git
3. [ ] Commit .gitignore changes
4. [ ] Clean git history
5. [ ] Create local `.env` file
6. [ ] Notify team
7. [ ] Set up pre-commit hooks (optional)

EduBridge AI platform upgrade bundle

Contents:
- scripts/apply-platform-upgrade.mjs (patches the existing main dashboard)
- lib/ (Firebase client/admin initialization, admin session checks, student token verification)
- app/api/ (profile, published courses, shared progress, admin course management, analytics)
- app/account/page.tsx and components/StudentAccountPanel.tsx (student registration and sign-in)
- components/MarkdownMessage.tsx (AI response formatting)
- firestore.rules and firebase.json
- FIREBASE_SETUP.md (one-time Firebase/Vercel setup)

Apply this bundle from the repository root:

1. Extract the bundle into E:\edubridge-ai, allowing it to merge the app, components, lib, and scripts folders.
2. Open PowerShell in E:\edubridge-ai.
3. Run: node .\scripts\apply-platform-upgrade.mjs
4. Run: npm install
5. Follow FIREBASE_SETUP.md before deploying.

The patch script refuses to write if it cannot find expected source sections. Back up your current working tree first. It never reads or writes .env.local and never includes service-account secrets.

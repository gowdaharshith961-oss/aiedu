# EduBridge AI platform upgrade — installation steps

This bundle upgrades the existing EduBridge AI app. Apply it locally first; do not deploy until `npm run build` succeeds and Firebase is configured.

## 0. Protect the working production version

Open PowerShell in `E:\edubridge-ai` and run:

```powershell
git status
git switch -c feature/student-platform
```

If Git says that branch already exists, use a different branch name, for example `feature/student-platform-v2`.

## 1. Extract the upgrade bundle

Extract `edubridge-platform-upgrade-v2.zip` directly into `E:\edubridge-ai` and choose **Replace files in the destination** when Windows asks.

The archive contains the updated `app`, `components`, `lib`, `firestore.rules`, `firebase.json`, `package.json`, `.env.example`, `README.md`, and `FIREBASE_SETUP.md` files.

**Do not delete or replace `.env.local`.** It contains your existing Gemini and Admin configuration and is intentionally not included in this bundle.

The earlier `scripts/apply-platform-upgrade.mjs` patch script is obsolete. Remove only that old script if it still exists:

```powershell
Remove-Item .\scripts\apply-platform-upgrade.mjs -ErrorAction SilentlyContinue
```

## 2. Install the new dependencies and build

```powershell
npm install
npm run build
```

The upgrade adds Firebase Web SDK, Firebase Admin SDK, React Markdown and GitHub Flavored Markdown support. `npm install` also updates `package-lock.json`.

Expected app routes include:

```text
/api/admin
/api/admin/courses
/api/analytics
/api/auth/login
/api/auth/register
/api/chat
/api/courses
/api/profile
/api/progress
/account
```

If the build fails, stop and share the complete error output. Do not deploy a failed build.

## 3. Configure Firebase Console

Follow `FIREBASE_SETUP.md` in this folder. The Firebase project ID is `eduai-3e78c`.

You will need to:

1. Initialize Firebase Authentication (the student flow uses custom tokens, so the Email/Password provider is not required).
2. Create Cloud Firestore in Production mode, preferably in `asia-south1` (Mumbai). The region cannot be changed after creation.
3. Register a Firebase Web App and copy its `apiKey`, `authDomain`, `projectId`, and `appId`.
4. Generate a Firebase Admin service-account JSON key. Keep it private.
5. Publish the supplied `firestore.rules` (all direct client reads/writes are denied; the server uses the Admin SDK after checking the student token or Admin session).

## 4. Add Firebase variables locally

Keep the existing Gemini and Admin variables in `.env.local`. Add the following entries using values from your own Firebase project:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=YOUR_WEB_APP_API_KEY
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=eduai-3e78c.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=eduai-3e78c
NEXT_PUBLIC_FIREBASE_APP_ID=YOUR_WEB_APP_APP_ID
FIREBASE_SERVICE_ACCOUNT_KEY=YOUR_COMPACT_SERVICE_ACCOUNT_JSON
```

`FIREBASE_SERVICE_ACCOUNT_KEY` must be the entire service-account JSON serialized on one line. Never paste it into chat, a screenshot, README, or GitHub.

## 5. Test locally

```powershell
npm run dev
```

Test these flows before deploying:

- Create a new student account with username and password only.
- Complete the profile with a required name; leave email and phone blank to confirm they are optional.
- Sign out and sign back in with username and password.
- Publish a course from Admin and confirm it appears in the student library.
- Complete a lesson and confirm the student record updates.
- Take a 10-question quiz. Verify the score and question history appear in the student's record and Admin analytics.
- Start the AI Tutor, choose a subject, and check that the answer is formatted with Markdown.
- Sign in as Admin and inspect weekly activity, subject performance, student list and an individual student record.

## 6. Configure Vercel and deploy

In Vercel → project `aiedu` → Settings → Environment Variables, add the four `NEXT_PUBLIC_FIREBASE_*` values and `FIREBASE_SERVICE_ACCOUNT_KEY` as Sensitive/Secret. Keep the existing Gemini and Admin variables. Add to Production; add Preview/Development too if you use those environments.

Then deploy from `E:\edubridge-ai`:

```powershell
npx vercel --prod
```

Do not commit `.env.local`, service-account JSON, API keys, or passwords.

## Product behavior and limits

- Student login is username/password only. A name is required after registration. Email and phone are optional.
- Since email is optional, email-based password reset is not available for students who do not provide an email. Do not lose the password.
- Passwords are salted and hashed server-side; Admin analytics never displays passwords or password hashes.
- 35 English-language questions are available for each of Mathematics, Science and English. Each attempt draws 10; questions rotate through unseen questions in that student's account history.
- AI Tutor activity is logged by subject and count. Full chat text is not stored.
- Admin analytics currently reads up to 500 student profiles, 3,000 recent quiz attempts and 5,000 recent activity events per refresh. Add pagination before scaling beyond an initial pilot.
- Progress from the earlier localStorage-only prototype is not automatically migrated to Firestore.

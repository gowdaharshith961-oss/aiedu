# Firebase setup for EduBridge AI (username and password accounts)

Your Firebase project is **eduai-3e78c**. The web app uses Firebase Authentication custom tokens and Cloud Firestore. Students enter only a username and password; a real email address and phone number are optional profile fields.

## 1. Open your Firebase project and initialize Authentication

1. Open the [Firebase Console](https://console.firebase.google.com/).
2. Select the project **eduai** (`eduai-3e78c`).
3. In the left menu, open **Build → Authentication**.
4. Click **Get started** if the Authentication service has not been initialized.
5. This implementation uses Firebase **custom authentication tokens**. You do not need to enable the Email/Password provider for the student login screen.

The server validates each username/password against a salted password hash stored in a server-only Firestore collection, then issues a Firebase custom token. The browser exchanges it using `signInWithCustomToken()`.

## 2. Create Cloud Firestore

1. In the Firebase Console, open **Build → Firestore Database**.
2. Click **Create database**.
3. Choose **Start in production mode**.
4. Choose a location close to your learners. For India, `asia-south1` (Mumbai) is a reasonable choice. The Firestore location cannot be changed after creation.
5. Click **Enable**.

## 3. Register the web app

1. Open **Project Overview**.
2. Click **Add app**, then choose the Web icon (`</>`).
3. Give it a name such as `EduBridge AI Web` and register the app.
4. Copy the values from the Firebase web configuration: `apiKey`, `authDomain`, `projectId`, and `appId`.
5. The project ID should be `eduai-3e78c`.

## 4. Create the Firebase Admin service-account key

1. Open **Project settings → Service accounts**.
2. Click **Generate new private key** and download the JSON file.
3. Keep this file private. Never commit it to GitHub, add it to the browser, or paste it into chat.
4. In Vercel → `aiedu` → **Settings → Environment Variables**, add `FIREBASE_SERVICE_ACCOUNT_KEY` as a **Sensitive/Secret** variable. Its value must be the complete JSON from the service-account file (one-line compact JSON is easiest).
5. Add it to Production, Preview and Development only when you want those environments to use Firebase.

For local development, put the same JSON value in `.env.local`. Do not commit `.env.local`.

## 5. Add Firebase web settings

Add these Vercel environment variables (Production, Preview and Development as needed):

- `NEXT_PUBLIC_FIREBASE_API_KEY` — from the Web App config
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` — from the Web App config (usually `eduai-3e78c.firebaseapp.com`)
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID` — `eduai-3e78c`
- `NEXT_PUBLIC_FIREBASE_APP_ID` — from the Web App config
- `FIREBASE_SERVICE_ACCOUNT_KEY` — service-account JSON, Sensitive/Secret

Keep the existing `GEMINI_API_KEY`, `GEMINI_MODEL`, `ADMIN_PASSWORD`, and `ADMIN_SESSION_SECRET` environment variables too. Generate a fresh `ADMIN_SESSION_SECRET` if its value has ever been shared or exposed.

For local development, use the same keys in `E:\edubridge-ai\.env.local`. The Firebase web configuration values are not the service-account private key; only `FIREBASE_SERVICE_ACCOUNT_KEY` is a server secret.

## 6. Publish Firestore security rules

In Firestore Database → **Rules**, replace the contents with the supplied `firestore.rules` file and click **Publish**.

These rules deny direct browser database access. Next.js server routes use the Firebase Admin SDK only after verifying a student ID token or checking the existing administrator session. The Admin SDK bypasses Firestore client rules, so do not remove the server-side authorization checks.

## 7. Install, build and deploy

From PowerShell in `E:\edubridge-ai`:

```powershell
npm install
npm run build
```

Only after a successful build:

```powershell
npx vercel --prod
```

## How username-only accounts work

- The student creates an account with a unique username and password.
- Passwords are salted and hashed on the server using Node's `scrypt`; plaintext passwords are never stored.
- The server issues a Firebase custom token after validating the credentials.
- The next screen requires the student's name. Email and phone are optional and are stored only as profile contact fields if supplied.
- Because email is optional, automatic email-based password reset is unavailable for accounts without an email. Students should keep their username and password safe; administrator-assisted recovery can be added later.

## Firestore data model

- `usernames/{username}` — maps a normalized username to a Firebase UID.
- `credentials/{uid}` — salted password hash; server-only.
- `users/{uid}` — username, display name, optional email/phone, profile status, completed lesson IDs, creation and last-active timestamps.
- `courses/{courseId}` — admin-published shared courses.
- `quizAttempts/{attemptId}` — student UID, subject, score, percentage, question IDs and timestamp.
- `activityEvents/{eventId}` — sign-in, profile completion, lesson completion, quiz and AI Tutor subject activity. AI question text is not stored.

## Analytics and privacy

The Admin workspace shows aggregate charts and individual student records: completed lessons, lesson opens, quiz attempts, average and best scores, AI Tutor question counts by subject, last activity, and optional contact details provided by the student. It does not store the full text of AI chats or passwords. Use this data only for legitimate educational support and explain the collection to learners before launch.

Analytics are currently capped at 500 student profiles, 3,000 recent quiz attempts and 5,000 recent activity events per request. This is suitable for an initial pilot; larger deployments should add pagination and more efficient aggregation.

The quiz bank contains 35 questions per subject (Mathematics, Science and English). Each attempt draws 10 questions at random and rotates through unseen questions using per-account question history. The current question bank text is in English; interface labels remain available in English, Kannada and Hindi. The server checks submitted answer selections against the question bank before recording quiz scores.

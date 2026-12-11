# EduBridge AI

**Bridging the educational divide through artificial intelligence.**

## 🌐 Live Application

**Visit EduBridge AI:** https://aiedu-smoky.vercel.app

## Features

- Student sign-up and login using username and password only
- Required learner name profile; optional email and phone details
- Firebase Authentication custom tokens and shared Cloud Firestore data
- Shared administrator-published course and lesson library
- Personalized lesson completion and achievements
- 35-question pools for Mathematics, Science and English; 10 random questions per quiz attempt
- Subject-selecting Gemini AI Tutor with Markdown-formatted answers
- Admin dashboard with aggregate charts and individual student records
- English, Kannada and Hindi interface options

## Technology

- Next.js 16, React 19 and TypeScript
- Tailwind CSS and Lucide React
- Firebase Authentication, Firebase Admin SDK and Cloud Firestore
- Google Gemini API
- Vercel

## Account and data notes

- Student accounts use a username and password; a name is required after sign-up, while email and phone are optional.
- Student passwords are salted and hashed by the server. Passwords are never shown in Admin analytics.
- Since email is optional, email-based password recovery is unavailable for students who do not add an email address.
- AI Tutor activity is recorded by subject and count; full chat transcripts are not stored in student analytics.
- Each subject has 35 English-language questions. A quiz attempt draws 10 questions and rotates through unseen questions for that student account.
- Admin analytics currently loads up to 500 student profiles, 3,000 recent quiz attempts and 5,000 recent activity events per refresh. Pagination is a future scale-up task.
- Progress stored by the earlier browser-only prototype is not automatically migrated to Firestore.

## Local setup

```powershell
git clone https://github.com/gowdaharshith961-oss/aiedu.git
cd aiedu
npm install
```

Create `.env.local` using `.env.example` as a guide. Configure Firebase using [FIREBASE_SETUP.md](FIREBASE_SETUP.md), then run:

```powershell
npm run dev
```

Open http://localhost:3000.

## Environment variables

- `GEMINI_API_KEY`, `GEMINI_MODEL`
- `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`
- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`
- `FIREBASE_SERVICE_ACCOUNT_KEY` (server-side secret)

Never commit `.env.local`, service-account JSON, API keys, passwords or session secrets.

## Current limitations

Quiz question text is currently in English (interface labels are multilingual). Accounts without an optional email cannot use email-based password recovery. Historical progress saved only in browser localStorage is not automatically migrated to Firestore.

## License

This project is maintained as an educational project.

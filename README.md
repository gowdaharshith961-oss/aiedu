# EduBridge  AI

**Inclusive learning, powered by AI.**

EduBridge AI is a web-based learning platform that brings together subject learning, short practice quizzes, a multilingual AI tutor and personal learning records. Students sign in with a username and password, while administrators can publish shared learning content and review platform activity.

<p align="center">
  <a href="https://aiedu-smoky.vercel.app/"><strong>Open the live application →</strong></a>
  &nbsp; · &nbsp;
  <a href="https://aiedu-smoky.vercel.app/?admin=1">Administrator sign-in</a>
</p>

<p align="center">
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16-black?logo=next.js" />
  <img alt="React" src="https://img.shields.io/badge/React-19-149eca?logo=react" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript" />
  <img alt="Firebase" src="https://img.shields.io/badge/Firebase-Auth%20%2B%20Firestore-ffca28?logo=firebase" />
  <img alt="Vercel" src="https://img.shields.io/badge/Deployed%20on-Vercel-black?logo=vercel" />
</p>

---

## What it includes

### Student learning space

- **Username/password accounts.** Students register and log in using only a username and password; the current student form does not ask for an email address or phone number.
- **Personal learning dashboard.** The main application checks the Firebase sign-in state before showing student learning features.
- **Learning content.** Explore the built-in subject learning areas and administrator-published shared courses.
- **Progress tracking.** Record lesson opens, completed lessons, quiz attempts and AI Tutor activity against the signed-in student account.
- **Achievements.** Show learning milestones based on completed lessons, quiz results and AI Tutor usage.

### Practice quizzes

- Mathematics, Science and English question banks.
- **35 questions per subject** (105 questions in total in the current bank).
- **10 questions per attempt**, selected at random.
- The student's question history is stored by subject so the quiz can rotate through unseen questions before starting another cycle.
- Quiz answers are checked against the server-side question bank before a score is saved.

### AI Tutor

- Select Mathematics, Science, English or General learning before asking a question.
- English, Kannada and Hindi response-language options.
- Step-by-step explanations and subject-focused guidance.
- Markdown rendering for structured answers, including headings, lists, code and tables.
- Gemini API integration with a fallback model for certain temporary provider errors.

### Administrator workspace

- Separate administrator sign-in.
- Publish and manage shared courses for the student library.
- Review aggregate platform activity and individual student learning records.
- View quiz attempts, average and best scores, completed lessons, lesson views, AI Tutor question counts and recent activity.

### Interface

- Responsive Next.js interface.
- Animated aurora-style background on the sign-in experience and learning application.
- Animated hero treatment, page entrances, hover states and input focus transitions.
- Reduced-motion support for users who request less animation.

---

## Technology stack

| Area | Technology |
|---|---|
| Application framework | Next.js 16 (App Router) |
| UI | React 19, TypeScript |
| Styling | Tailwind CSS 4, custom CSS animations |
| Icons | Lucide React |
| Student authentication | Firebase Authentication custom tokens |
| Database | Cloud Firestore |
| Server-side Firebase access | Firebase Admin SDK |
| AI responses | Google Gemini API |
| Markdown | `react-markdown`, `remark-gfm` |
| Hosting | Vercel |

---

## Application architecture

```mermaid
flowchart TD
    Browser[Student or administrator browser]
    Next[EduBridge AI<br/>Next.js application and API routes]
    Auth[Firebase Authentication<br/>Custom student tokens]
    Store[(Cloud Firestore)]
    Gemini[Google Gemini API]

    Browser --> Next
    Next --> Auth
    Next <--> Store
    Next --> Gemini
```

Student credentials are validated by server-side API routes. The server issues a Firebase custom token after successful registration or login. The browser exchanges that token for a Firebase sign-in session and sends its Firebase ID token to protected student APIs.

Administrator access is separate from student authentication. The administrator API validates the configured password and issues a signed, HTTP-only session cookie.

---

## Getting started

### Requirements

- Node.js and npm
- A Firebase project with Authentication initialized and Cloud Firestore created
- A Google Gemini API key
- A Vercel account for production deployment

### 1. Clone the repository

```bash
git clone https://github.com/gowdaharshith961-oss/aiedu.git
cd aiedu
npm install
```

### 2. Configure environment variables

Copy the example file:

**Windows PowerShell**

```powershell
Copy-Item .env.example .env.local
```

**macOS / Linux**

```bash
cp .env.example .env.local
```

Edit `.env.local` and set the values for your own Firebase and Gemini projects:

```dotenv
# Google Gemini
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.8-flash

# Administrator access
ADMIN_PASSWORD=choose_a_strong_admin_password
ADMIN_SESSION_SECRET=generate_a_long_random_secret

# Firebase Web App configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_web_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_APP_ID=your_firebase_web_app_id

# Firebase Admin service-account JSON (server-side only)
FIREBASE_SERVICE_ACCOUNT_KEY=paste_compact_service_account_json_here
```

`FIREBASE_SERVICE_ACCOUNT_KEY` must contain the complete service-account JSON, serialized onto one line. Keep it private. Never add it to client-side code or commit it to Git.

The `NEXT_PUBLIC_FIREBASE_*` values come from the Firebase Web App configuration. These are browser configuration values; they are not substitutes for the private Admin SDK service-account key.

### 3. Configure Firebase

1. Create or select a Firebase project.
2. Initialize **Firebase Authentication** in the Firebase Console. This application uses Firebase **custom tokens** for username/password accounts; the student form does not require Firebase Email/Password sign-in.
3. Create a **Cloud Firestore** database.
4. Register a Firebase Web App and copy its `apiKey`, `authDomain`, `projectId` and `appId` into `.env.local`.
5. Create a Firebase Admin service-account key and place its complete JSON in `FIREBASE_SERVICE_ACCOUNT_KEY`.
6. Publish the repository's `firestore.rules` in Firestore Database → Rules.

The supplied Firestore rules deny direct browser reads and writes. Application data access is performed through the Next.js server using the Firebase Admin SDK, after the relevant student token or administrator session has been checked.

For additional Firebase Console guidance, see [`FIREBASE_SETUP.md`](FIREBASE_SETUP.md).

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Build for production

```bash
npm run build
```

Only deploy after the production build succeeds.

---

## Deployment

The production application is hosted at:

- Student application: <https://aiedu-smoky.vercel.app/>
- Administrator sign-in: <https://aiedu-smoky.vercel.app/?admin=1>

To deploy from the repository using the Vercel CLI:

```bash
npx vercel --prod
```

Configure the environment variables in **Vercel → Project → Settings → Environment Variables** before deploying. Add `FIREBASE_SERVICE_ACCOUNT_KEY` as a sensitive/secret variable. Add the Firebase web variables and Gemini/Admin settings to the environments you use (Production, Preview and Development).

---

## API routes

| Route | Method | Purpose | Access |
|---|---|---|---|
| `/api/auth/register` | `POST` | Create a username/password student account | Public, validated server-side |
| `/api/auth/login` | `POST` | Validate student credentials and issue a custom token | Public, validated server-side |
| `/api/profile` | `GET`, `POST` | Read or update the signed-in student's profile | Student ID token |
| `/api/progress` | `GET`, `POST` | Read and record lessons, quizzes and learning activity | Student ID token |
| `/api/chat` | `POST` | Send a subject-specific AI Tutor conversation | Student ID token |
| `/api/courses` | `GET` | List published shared courses | Public |
| `/api/admin` | `GET`, `POST`, `DELETE` | Check administrator setup/session, sign in and sign out | Password for sign-in; signed cookie for session |
| `/api/admin/courses` | `GET`, `POST`, `DELETE` | Read, publish and delete shared courses | Administrator session |
| `/api/analytics` | `GET` | Read platform analytics and student records | Administrator session |

Protected student requests use an `Authorization: Bearer <Firebase ID token>` header. Administrator-only requests use the signed administrator session cookie.

---

## Firestore data model

| Collection | Purpose |
|---|---|
| `usernames` | Maps normalized usernames to student UIDs and prevents duplicate usernames. |
| `credentials` | Stores the username and salted password hash material; server-side only. |
| `users` | Student profile, role, completed lesson IDs, quiz question history and activity timestamps. |
| `courses` | Administrator-published shared courses. |
| `quizAttempts` | Quiz subject, score, percentage, selected question IDs and timestamp. |
| `activityEvents` | Registration, login, lesson, quiz and AI Tutor activity events. |

AI Tutor question and answer transcripts are not written to the student analytics collections. The platform records AI Tutor activity counts and subject metadata instead.

---

## Security and privacy notes

- Student passwords are salted and hashed server-side with Node.js `scrypt`; plaintext passwords are not stored.
- Student authentication uses Firebase custom tokens and verified Firebase ID tokens.
- Administrator sessions are signed and stored in an HTTP-only cookie with an eight-hour lifetime.
- Firestore client rules deny direct browser reads and writes. Server routes must continue to enforce their own authorization checks because the Firebase Admin SDK bypasses client security rules.
- The Firebase service-account JSON, Gemini API key, administrator password and administrator session secret must remain server-side secrets.
- Email and phone are not required by the current student sign-up/login form. Since accounts do not require a recovery contact, automatic email-based password recovery is not available for username-only accounts. Users must keep their credentials safe.

Before opening registration broadly, configure request rate limiting for authentication endpoints, define an account-recovery process and complete end-to-end testing of student and administrator workflows.

---

## Current scope and operational limits

- The quiz bank currently contains 35 questions each for Mathematics, Science and English. The question text is in English; interface and AI response-language options include English, Kannada and Hindi.
- Each quiz round contains 10 questions. Question history is stored per student and subject.
- Admin analytics currently reads up to 500 student profiles, 3,000 quiz attempts and 5,000 activity events per request. Larger deployments should add pagination and more efficient aggregation.
- Progress held only in the earlier browser-local prototype is not automatically migrated into Firestore.
- Gemini availability and response times depend on the configured Google AI project, model access and quota.

The production deployment has passed its Next.js production build and basic live HTTP/API health checks. Successful account creation, login, quiz writes, AI responses and administrator publishing should still be exercised end-to-end in the target Firebase/Vercel environment before a broad public rollout.

---

## Contributing

1. Create a feature branch.
2. Keep credentials and service-account files out of commits.
3. Run `npm run build` before opening a pull request.
4. Describe the user-facing change and the tests performed.

## License

No open-source license is currently specified in this repository. Unless a license is added, the source code should not be assumed to be available for unrestricted reuse or redistribution.

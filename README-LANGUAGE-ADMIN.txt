EDUBRIDGE AI — LANGUAGE + ADMIN UPDATE

WHAT THIS UPDATE CHANGES
1. The language selector changes the website interface into English, Kannada, or Hindi.
2. Built-in sample lessons and quiz questions are translated into all three languages.
3. The AI Tutor receives the selected language and is instructed to answer in it.
4. Language, daily goal, completed sample lessons, and admin-created sample lessons are saved in this browser.
5. Adds a password-protected Admin workspace with a server-signed HttpOnly session cookie.
6. Admin can create one subject + featured lesson, see the subjects in this browser, and remove custom subjects.

INSTALL
1. Stop Next.js with Ctrl+C.
2. Extract this ZIP into E:\edubridge-ai.
3. Merge folders and overwrite app\page.tsx when prompted.
4. Keep your existing app\api\chat\route.ts and .env.local. The ZIP also contains the current chat route so it stays in place.
5. Open E:\edubridge-ai\.env.local and keep your Gemini key. Add these two lines:

ADMIN_PASSWORD=choose_a_strong_private_password
ADMIN_SESSION_SECRET=paste_a_long_random_secret_here

You can generate a secret in PowerShell with:
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

Copy the generated value after ADMIN_SESSION_SECRET= . Do not share the password or secret.
6. Run npm run dev and open http://localhost:3000.
7. Click the language selector in the top bar. Choose English, ಕನ್ನಡ, or हिन्दी. The interface should change immediately and remember the selection on this browser.
8. Click Admin in the top bar and sign in using ADMIN_PASSWORD.

ADMIN WORKFLOW IN THIS MVP
- Admin sign-in is checked on the server. The password is not placed in browser code.
- Admin enters a subject title, short description, lesson title, explanation, and key points.
- Save to add the subject to the learning library in this browser.
- Students using this same browser can open the new subject under My Learning.
- Admin can remove a custom subject from this browser's library.
- Sign out ends the admin session.

IMPORTANT PROTOTYPE LIMITATION
This is not yet a multi-user school platform. Course edits and student progress use browser localStorage. That means the admin-created content is not shared with students on other phones/computers, and the admin dashboard cannot show real student accounts or school-wide analytics. Before inviting real students or claiming school-wide admin management, connect a shared database and student authentication (for example Firebase or Supabase), add proper role assignments, and configure privacy/consent safeguards.

GEMINI
The existing /api/chat route is retained. The AI Tutor requires a valid GEMINI_API_KEY in .env.local and internet access. AI quota and availability depend on the provider.

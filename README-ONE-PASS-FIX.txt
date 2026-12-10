EDUBRIDGE AI — ONE-PASS FIX

THIS FIXES THE ERRORS SHOWN IN THE NEXT.JS BUILD SCREEN
1. Removes `export const runtime = "nodejs"` from API route files. With Next.js 16 Cache Components enabled, Node.js is the default runtime and the `runtime` route-segment config is not supported.
2. Removes the old `dynamic = "force-dynamic"` route config from the admin endpoint.
3. Fixes the Gemini conversation history: the welcome message is shown in the UI but is NOT sent as the first model turn. The API conversation now starts with the student's actual question.
4. Uses Google's Gemini REST endpoint with the x-goog-api-key header, avoiding client-side key exposure and giving clearer provider errors.
5. Adds better error messages for missing keys, invalid project access, unavailable models, quota limits and timeouts.
6. Adds a visible Admin setup notice and disables the login button until server configuration is detected.
7. Keeps the existing dashboard, multilingual UI, lessons, quizzes, achievements and admin content form.

INSTALL — REPLACE THE FILES
1. Stop the terminal server: press Ctrl + C.
2. Extract this ZIP into E:\edubridge-ai.
3. Choose Replace files if Windows asks.
4. Confirm these files exist:
   - E:\edubridge-ai\app\page.tsx
   - E:\edubridge-ai\app\api\chat\route.ts
   - E:\edubridge-ai\app\api\admin\route.ts
5. Open the real file E:\edubridge-ai\.env.local. Windows must NOT name it .env.local.txt.
6. Keep your existing Gemini API key and add/confirm:
   GEMINI_API_KEY=your_real_key
   GEMINI_MODEL=gemini-3.8-flash
   ADMIN_PASSWORD=your_private_admin_password
   ADMIN_SESSION_SECRET=your_long_random_secret
   Do not include quotes unless part of the value. Do not share this file or commit it to GitHub.
7. Generate ADMIN_SESSION_SECRET if needed:
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
8. Restart:
   cd E:\edubridge-ai
   npm run dev
9. Refresh http://localhost:3000 with Ctrl + F5.

TEST THE CHAT
1. Click AI Tutor.
2. Ask: Explain photosynthesis in simple words.
3. If Gemini rejects the request, the chat now shows the exact provider reason. The PowerShell window also logs the provider status and message. Do not paste your API key into chat or screenshots.
4. Gemini API free-tier availability and limits are controlled by Google for each project. Code cannot bypass a project-level restriction or quota.

TEST ADMIN
1. Click Admin in the header.
2. The page checks if ADMIN_PASSWORD and ADMIN_SESSION_SECRET are present on the server.
3. If setup is missing, it displays a warning and will not let you submit a password.
4. If configured, enter the exact ADMIN_PASSWORD value and sign in.
5. Add a subject title, short description, lesson title, lesson explanation and key points; click Save.
6. Sign out to return to the student view.

IMPORTANT PROTOTYPE LIMITS
- Admin sign-in uses a server-signed, HttpOnly session cookie.
- Admin-created lessons and student progress are still stored in browser localStorage. They are not shared across other devices or different students.
- Before enrolling real students, add a shared database and student authentication (e.g. Firebase or Supabase), access rules, rate limiting, backups, privacy notice and parental/guardian consent process appropriate for the deployment.
- Gemini free-tier content may be used by Google to improve its products under its free-tier terms. Do not send children's identifying information or sensitive records to the tutor.

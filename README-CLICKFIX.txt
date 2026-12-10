EDUBRIDGE AI - CLICKABLE NAVIGATION FIX

This replacement makes every left-side navigation item open its own working screen:
Overview, My Learning, AI Tutor, Practice & Quizzes, Achievements, Settings.

1. Stop the dev server with Ctrl+C.
2. Extract this ZIP into E:\edubridge-ai.
3. When asked, overwrite app\page.tsx and app\api\chat\route.ts.
4. Keep your existing .env.local file. It must be named exactly .env.local (not .env.local.txt).
5. Make sure it contains:
   GEMINI_API_KEY=your_real_key
6. Run:
   cd E:\edubridge-ai
   npm run dev
7. Open http://localhost:3000 and click each navigation item.

What works in this prototype:
- Overview: dashboard and links to other sections.
- My Learning: sample lesson pages, back button, mark lesson complete.
- AI Tutor: Gemini chat through /api/chat.
- Practice & Quizzes: three subjects, multiple-choice questions, scoring and explanations.
- Achievements: demonstration badges based on lesson completion.
- Settings: language and daily goal selectors.

Student progress is local page state only. There is no user account or cloud database yet.
The AI Tutor needs internet access and a valid Gemini key. Other learning and quiz screens work without the AI key.

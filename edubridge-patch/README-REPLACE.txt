EDUBRIDGE AI - REPLACE THESE TWO FILES

1) Extract this ZIP into your project folder: E:\edubridge-ai
   Allow Windows to merge folders and overwrite app\page.tsx if prompted.

2) The ZIP contains:
   app\page.tsx          Complete dashboard + AI Tutor screen in one file.
   app\api\chat\route.ts Secure server-side Gemini API endpoint.

3) Confirm your API key file is named exactly:
   E:\edubridge-ai\.env.local
   NOT .env.local.txt

   Its contents should be one line:
   GEMINI_API_KEY=YOUR_REAL_GEMINI_API_KEY

   Do not send the API key to anyone or commit it to GitHub.

4) From PowerShell:
   cd E:\edubridge-ai
   npm run dev

5) Open http://localhost:3000, choose AI Tutor and ask a question.

If Next.js was already running while .env.local was created/renamed,
stop it with Ctrl+C and run npm run dev again.

Notes:
- The dashboard numbers and course progress are demonstration data.
- Gemini 3.8 Flash is called on the server through @google/genai.
- Free API usage depends on Google's current quota and account eligibility.

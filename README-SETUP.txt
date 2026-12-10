EDUBRIDGE AI - CHATBOT PATCH

FILES
- app/api/chat/route.ts       Gemini server API route
- components/AITutor.tsx     Chat interface

1) EXTRACT THIS ZIP INTO THE ROOT OF E:\edubridge-ai.
   Merge folders when Windows asks. Do not extract into a new nested folder.

2) FIX THE ENV FILE NAME
   Open PowerShell in E:\edubridge-ai and run:

   Get-ChildItem -Force -Name ".env.local*"

   If it shows .env.local.txt, run:

   Rename-Item -LiteralPath ".env.local.txt" -NewName ".env.local"

   If it shows .env.local already, do not rename it.

3) Open .env.local and make sure it contains this exact format:

   GEMINI_API_KEY=YOUR_REAL_KEY_HERE

   No quotes required. Do not add NEXT_PUBLIC_ to the variable name.
   Never share this key or commit .env.local to Git.

4) CONNECT THE CHAT COMPONENT IN app/page.tsx
   A. Immediately below "use client"; add:

   import AITutor from "@/components/AITutor";

   B. Find the dashboard wrapper line:

   <div className="mx-auto max-w-[1350px] p-5 md:p-9">

   Replace it with:

   {active === "AI Tutor" ? (
     <AITutor language={language} />
   ) : (
     <div className="mx-auto max-w-[1350px] p-5 md:p-9">

   C. Find the end of the dashboard, immediately after its footer and its wrapper div:

       </footer>
     </div>
   </section>

   Change it to:

       </footer>
     </div>
   )}
   </section>

   Keep the existing </footer> and dashboard content. Only add the closing )}.

   Your dashboard must already have the state variables named active and language,
   as in the earlier EduBridge dashboard code.

5) RESTART NEXT.JS
   Press Ctrl+C in the terminal running npm run dev, then run:

   npm run dev

6) Open http://localhost:3000, click AI Tutor, and test:
   Explain photosynthesis in simple words.

MODEL
The API route uses Gemini 3.8 Flash through the official @google/genai SDK.
The API key is used only on the server, never in browser code.

IMPORTANT
The free Gemini tier has quotas and Google says free-tier content may be used
for product improvement. Do not send real children's names, addresses, school IDs,
phone numbers, passwords, or other sensitive student information in this demo.

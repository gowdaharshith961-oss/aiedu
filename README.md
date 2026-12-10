# EduBridge AI

**Bridging the educational divide through artificial intelligence.**

EduBridge AI is an inclusive education platform designed to improve access to quality learning for underprivileged students.

## 🌐 Live Application

**Visit EduBridge AI:**  
https://aiedu-smoky.vercel.app

## Features

- Student learning dashboard
- Gemini-powered AI tutor
- English, Kannada and Hindi language support
- Mathematics, Science and English learning resources
- Interactive quizzes and scoring
- Learning progress and achievements
- Administrator login and content management
- Responsive interface for desktop and mobile

> **Note:** Administrator-created courses and student progress currently use browser-local storage. Content is not yet synchronized between different users or devices.

## Technology Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- Google Gemini API
- Lucide React
- Vercel

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/gowdaharshith961-oss/aiedu.git
cd aiedu
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root using `.env.example` as a reference.

Required variables:

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_available_gemini_model
ADMIN_PASSWORD=your_admin_password
ADMIN_SESSION_SECRET=your_random_secret
```

Never commit `.env.local` or expose API keys, passwords or session secrets.

### 4. Start the development server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

### 5. Create a production build

```bash
npm run build
```

## Project Structure

```text
edubridge-ai/
├── app/
│   ├── api/
│   │   ├── admin/
│   │   └── chat/
│   ├── page.tsx
│   ├── layout.tsx
│   └── globals.css
├── components/
│   └── AITutor.tsx
├── public/
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Deployment

EduBridge AI is deployed using Vercel.

**Live website:** https://aiedu-smoky.vercel.app

## Future Improvements

- Firebase or Supabase cloud database
- Student registration and authentication
- Shared course and lesson management
- Teacher and administrator roles
- Advanced learning analytics
- Offline learning support
- More regional languages

## Contributing

Contributions, suggestions and improvements are welcome.

## License

This project is currently maintained as an educational project.
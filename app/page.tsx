"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getIdToken, onAuthStateChanged, type User } from "firebase/auth";
import { firebaseAuth } from "../lib/firebase-client";
import AITutorPanel from "../components/AITutorPanel";
import LearningExperience from "../components/LearningExperience";
import GlobalSearch, { type SearchDestination } from "../components/GlobalSearch";
import AppNavigation, { type WorkspacePage } from "../components/AppNavigation";
import OverviewDashboard from "../components/OverviewDashboard";
import { STARTER_COURSES, normalizePublishedCourse } from "../lib/learning-catalog";
import AdminAnalyticsPanel from "../components/AdminAnalyticsPanel";
import AdminHealthPanel from "../components/AdminHealthPanel";
import StudentAchievementsPanel from "../components/StudentAchievementsPanel";
import StudentAccountPanel from "../components/StudentAccountPanel";
import { QUIZ_BANK, drawQuizRound } from "../lib/quiz-bank";
import {
  Home, BookOpen, Bot, ClipboardList, Trophy, Settings, Flame, Target,
  Globe2, Menu, X, Sparkles, CheckCircle2, GraduationCap, Lightbulb,
  BookMarked, UserRound, LoaderCircle, LockKeyhole, Languages, Award,
  ShieldCheck, Plus, Trash2, LogOut, Save, AlertCircle,
} from "lucide-react";

type Language = "English" | "ಕನ್ನಡ" | "हिन्दी";
type PageName = "Overview" | "My Learning" | "AI Tutor" | "Practice & Quizzes" | "Achievements" | "Settings" | "Admin";
type SubjectId = "math" | "science" | "english";
type QuizQuestion = { id: string; question: string; options: string[]; answer: number; explanation: string };
type Course = {
  id: string;
  subject: SubjectId | "custom";
  title: string;
  subtitle: string;
  lessonCount: string;
  progress: number;
  color: string;
  icon: "target" | "lightbulb" | "book";
  topic: string;
  explanation: string;
  points: string[];
};

const translations: Record<Language, Record<string, string>> = {
  English: {
    brand: "EduBridge AI", tagline: "Learning without limits", learningSpace: "LEARNING SPACE",
    overview: "Overview", myLearning: "My Learning", aiTutor: "AI Tutor", quizzes: "Practice & Quizzes", achievements: "Achievements", settings: "Settings", admin: "Admin",
    studentWorkspace: "Student workspace", search: "Search subjects...", welcome: "WELCOME BACK, LEARNER 👋", heroTitle: "Your journey starts here.", heroText: "Learn at your own pace. Your future is full of possibilities.", personalSpace: "YOUR PERSONAL LEARNING SPACE", heroBig: "Small steps today. Big achievements tomorrow.", heroDescription: "Explore subjects, practise new skills, and get help whenever you need it. Learning belongs to everyone.", continueLearning: "Continue learning", lessonsCompleted: "Lessons completed", learningStreak: "Learning streak", studyTime: "Study time", quizAverage: "Quiz average", thisDemo: "In this demo", startHabit: "Start building a habit", thisSession: "This session", takeQuiz: "Take your first quiz", yourSubjects: "Your subjects", pickUp: "Pick up where you left off.", viewAll: "View all", courseProgress: "Course progress", openLesson: "Open lesson", aiBuddy: "AI Learning Buddy", personalCompanion: "Your personal study companion", confused: "Confused about a topic? Ask questions and learn through simple explanations and examples.", askTutor: "Ask your AI tutor", dailyGoal: "Daily learning goal", chooseLesson: "Choose a lesson to get started.", learnAnywhere: "Learn anywhere", offlineText: "Saved lesson downloads and full offline access will be added in the next build.", exploreResources: "Explore learning resources", footer: "EduBridge AI · Breaking barriers through education.", footer2: "Built for every learner, everywhere.",
    libraryEyebrow: "LEARNING LIBRARY", libraryTitle: "Your subjects", libraryDescription: "Choose a subject, open a lesson and learn at your own pace.", progress: "Your learning progress", of: "of", sampleLessons: "sample lessons completed", lesson: "YOUR LESSON", beginner: "Beginner-friendly lesson", understand: "Let's understand the topic", remember: "Remember these points", think: "Think about it", thinkText: "Can you explain this topic in your own words? Try telling a friend or asking the AI Tutor for another example.", askAITutor: "Ask the AI Tutor", markComplete: "Mark lesson as completed", markIncomplete: "Lesson completed · Mark incomplete", aboutFive: "About 5 minutes", beginnerLevel: "Beginner level", practiseSubject: "Practise this subject", backSubjects: "Back to subjects", featuredLesson: "Featured lesson",
    quizEyebrow: "PRACTISE WHAT YOU LEARN", quizTitle: "Practice & quizzes", quizDescription: "Answer a few questions and get instant feedback. No pressure — mistakes help us learn.", chooseSubject: "Choose a subject", miniQuiz: "mini quiz", questions: "questions · Choose one answer each", answered: "answered", submitAnswers: "Submit answers", score: "You scored", outOf: "out of", excellent: "Excellent work!", goodEffort: "Good effort. Review the explanations and try again.", tryAgain: "Try again",
    celebrate: "CELEBRATE YOUR PROGRESS", achievementsTitle: "Your achievements", achievementText: "Every small step counts. Keep learning and collect new milestones.", milestones: "Milestones in your student account", firstSteps: "First steps", firstStepsDetail: "Complete your first lesson", curious: "Curious mind", curiousDetail: "Complete all three sample lessons", quizExplorer: "Quiz explorer", quizExplorerDetail: "Complete a practice quiz", keepGoing: "Keep going", keepGoingDetail: "Build a daily learning habit", demoRules: "Your learning record is linked to your student account and syncs when you sign in.",
    makeYours: "MAKE LEARNING YOURS", settingsTitle: "Settings", settingsText: "Choose how you want EduBridge AI to support your learning.", learningLanguage: "Learning language", languageDescription: "Changes the website interface and the AI Tutor's reply language.", dailyStudyGoal: "Daily study goal", goalDescription: "Set a learning target that feels achievable.", minutes15: "15 minutes per day", minutes30: "30 minutes per day", minutes45: "45 minutes per day", minutes60: "60 minutes per day", savedOnDevice: "Saved on this device", customContentLanguage: "Custom lessons stay in the language the admin used when creating them.",
    tutorEyebrow: "YOUR PERSONAL AI TEACHER", tutorTitle: "Meet your learning buddy.", tutorDescription: "No question is too small. Learn at your own pace.", ready: "Ready to help you learn", newChat: "New chat", greeting: "Hello, learner! 👋 I'm your EduBridge AI tutor. Ask me anything about your studies. I'll explain it step by step and help you understand. What shall we learn today?", tryAsking: "TRY ASKING", prompt1: "Explain photosynthesis simply", prompt2: "Help me solve 12 × 8", prompt3: "Teach me five English words", prompt4: "Give me a science quiz", askAnything: "Ask me anything about your studies...", thinking: "Your tutor is thinking...", aiDisclaimer: "AI can make mistakes. Verify important academic information.", learnAnything: "Learn anything", askWithoutFear: "Ask questions without hesitation.", understandBetter: "Understand better", simpleExamples: "Simple explanations and examples.",
    adminEyebrow: "CONTENT & LEARNING MANAGEMENT", adminTitle: "Administrator workspace", adminDescription: "Create learning content and maintain the student learning library.", adminSignIn: "Admin sign in", adminPassword: "Administrator password", adminPasswordHint: "Use the password configured by the project owner in .env.local.", signIn: "Sign in", signingIn: "Signing in...", adminNotConfigured: "Admin access is not configured yet. Add ADMIN_PASSWORD and ADMIN_SESSION_SECRET to .env.local, then restart the server.", invalidPassword: "Incorrect password. Please try again.", adminWelcome: "Welcome, administrator", adminWelcomeText: "Manage courses published to the shared student learning library.", totalSubjects: "Subjects in library", localCompletions: "Lesson completions in student accounts", customSubjects: "Admin-created subjects", addCourse: "Add a subject / lesson", courseTitle: "Subject title", courseSubtitle: "Short description", lessonTitle: "Lesson title", lessonBody: "Lesson explanation", keyPoints: "Key points (one per line)", addAndPublish: "Publish to shared student library", yourContent: "Your added content", noCustom: "You have not added any custom subjects yet.", delete: "Delete", logout: "Sign out", localOnlyTitle: "Shared cloud library", localOnlyText: "Published courses are stored in Cloud Firestore and are available to students on their own devices. Student progress and quiz attempts are stored privately against each signed-in student account.", studentFlow: "Student workflow", adminFlow: "Admin workflow", workflowStudent: "Student chooses a language → opens a subject → studies a lesson → marks it complete → practises with a quiz → asks the AI Tutor for help.", workflowAdmin: "Admin signs in → creates or updates a subject and lesson → saves it → checks the student view. Published lessons are stored in the shared Firestore library and are available to signed-in students.", noTitle: "Enter a subject title and lesson content.", saved: "Subject published to the shared student library.", adminSession: "Admin session active", passwordPlaceholder: "Enter admin password",
    math: "Mathematics", science: "Science", english: "English", mathDesc: "Build strong foundations", scienceDesc: "Explore the world around you", englishDesc: "Improve reading and writing",
  },
  "ಕನ್ನಡ": {
    brand: "EduBridge AI", tagline: "ಮಿತಿಯಿಲ್ಲದ ಕಲಿಕೆ", learningSpace: "ಕಲಿಕಾ ವಿಭಾಗ",
    overview: "ಅವಲೋಕನ", myLearning: "ನನ್ನ ಕಲಿಕೆ", aiTutor: "AI ಶಿಕ್ಷಕ", quizzes: "ಅಭ್ಯಾಸ ಮತ್ತು ಪರೀಕ್ಷೆಗಳು", achievements: "ಸಾಧನೆಗಳು", settings: "ಸೆಟ್ಟಿಂಗ್‌ಗಳು", admin: "ನಿರ್ವಾಹಕ",
    studentWorkspace: "ವಿದ್ಯಾರ್ಥಿ ವಿಭಾಗ", search: "ವಿಷಯಗಳನ್ನು ಹುಡುಕಿ...", welcome: "ಮತ್ತೆ ಸ್ವಾಗತ, ವಿದ್ಯಾರ್ಥಿ 👋", heroTitle: "ನಿಮ್ಮ ಕಲಿಕೆಯ ಪ್ರಯಾಣ ಇಲ್ಲಿಂದ ಪ್ರಾರಂಭ.", heroText: "ನಿಮ್ಮ ವೇಗದಲ್ಲಿ ಕಲಿಯಿರಿ. ನಿಮ್ಮ ಭವಿಷ್ಯದಲ್ಲಿ ಅನೇಕ ಅವಕಾಶಗಳಿವೆ.", personalSpace: "ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಕಲಿಕಾ ಸ್ಥಳ", heroBig: "ಇಂದು ಸಣ್ಣ ಹೆಜ್ಜೆ. ನಾಳೆ ದೊಡ್ಡ ಸಾಧನೆ.", heroDescription: "ವಿಷಯಗಳನ್ನು ಅನ್ವೇಷಿಸಿ, ಹೊಸ ಕೌಶಲ್ಯಗಳನ್ನು ಅಭ್ಯಾಸ ಮಾಡಿ ಮತ್ತು ಬೇಕಾದಾಗ ಸಹಾಯ ಪಡೆಯಿರಿ. ಶಿಕ್ಷಣ ಎಲ್ಲರಿಗೂ ಸೇರಿದೆ.", continueLearning: "ಕಲಿಕೆಯನ್ನು ಮುಂದುವರಿಸಿ", lessonsCompleted: "ಪೂರ್ಣಗೊಳಿಸಿದ ಪಾಠಗಳು", learningStreak: "ನಿರಂತರ ಕಲಿಕೆ", studyTime: "ಅಧ್ಯಯನ ಸಮಯ", quizAverage: "ಪರೀಕ್ಷೆಯ ಸರಾಸರಿ", thisDemo: "ಈ ಮಾದರಿಯಲ್ಲಿ", startHabit: "ಅಭ್ಯಾಸ ಪ್ರಾರಂಭಿಸಿ", thisSession: "ಈ ಅಧಿವೇಶನ", takeQuiz: "ಮೊದಲ ಪರೀಕ್ಷೆ ಬರೆಯಿರಿ", yourSubjects: "ನಿಮ್ಮ ವಿಷಯಗಳು", pickUp: "ನಿಲ್ಲಿಸಿದ ಸ್ಥಳದಿಂದ ಮುಂದುವರಿಸಿ.", viewAll: "ಎಲ್ಲವನ್ನೂ ನೋಡಿ", courseProgress: "ಕೋರ್ಸ್ ಪ್ರಗತಿ", openLesson: "ಪಾಠ ತೆರೆಯಿರಿ", aiBuddy: "AI ಕಲಿಕಾ ಸ್ನೇಹಿತ", personalCompanion: "ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಕಲಿಕಾ ಸಹಾಯಕ", confused: "ವಿಷಯ ಅರ್ಥವಾಗದಿದ್ದರೆ ಪ್ರಶ್ನೆ ಕೇಳಿ. ಸರಳ ವಿವರಣೆಗಳು ಮತ್ತು ಉದಾಹರಣೆಗಳ ಮೂಲಕ ಕಲಿಯಿರಿ.", askTutor: "AI ಶಿಕ್ಷಕರನ್ನು ಕೇಳಿ", dailyGoal: "ದೈನಂದಿನ ಕಲಿಕಾ ಗುರಿ", chooseLesson: "ಪ್ರಾರಂಭಿಸಲು ಒಂದು ಪಾಠ ಆಯ್ಕೆಮಾಡಿ.", learnAnywhere: "ಎಲ್ಲಿಯಾದರೂ ಕಲಿಯಿರಿ", offlineText: "ಪಾಠಗಳನ್ನು ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಕಲಿಯುವ ವ್ಯವಸ್ಥೆಯನ್ನು ಮುಂದಿನ ಆವೃತ್ತಿಯಲ್ಲಿ ಸೇರಿಸಲಾಗುತ್ತದೆ.", exploreResources: "ಕಲಿಕಾ ಸಂಪನ್ಮೂಲಗಳನ್ನು ನೋಡಿ", footer: "EduBridge AI · ಶಿಕ್ಷಣದ ಮೂಲಕ ಅಡೆತಡೆಗಳನ್ನು ನಿವಾರಿಸುವುದು.", footer2: "ಪ್ರತಿಯೊಬ್ಬ ವಿದ್ಯಾರ್ಥಿಗೂ, ಎಲ್ಲೆಡೆ.",
    libraryEyebrow: "ಕಲಿಕಾ ಗ್ರಂಥಾಲಯ", libraryTitle: "ನಿಮ್ಮ ವಿಷಯಗಳು", libraryDescription: "ಒಂದು ವಿಷಯ ಆಯ್ಕೆಮಾಡಿ, ಪಾಠ ತೆರೆಯಿರಿ ಮತ್ತು ನಿಮ್ಮ ವೇಗದಲ್ಲಿ ಕಲಿಯಿರಿ.", progress: "ನಿಮ್ಮ ಕಲಿಕಾ ಪ್ರಗತಿ", of: "ರಲ್ಲಿ", sampleLessons: "ಮಾದರಿ ಪಾಠಗಳು ಪೂರ್ಣ", lesson: "ನಿಮ್ಮ ಪಾಠ", beginner: "ಆರಂಭಿಕರಿಗೆ ಸೂಕ್ತವಾದ ಪಾಠ", understand: "ವಿಷಯವನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳೋಣ", remember: "ಈ ಅಂಶಗಳನ್ನು ನೆನಪಿಡಿ", think: "ಯೋಚಿಸಿ ನೋಡಿ", thinkText: "ಈ ವಿಷಯವನ್ನು ನಿಮ್ಮದೇ ಮಾತಿನಲ್ಲಿ ವಿವರಿಸಬಹುದೇ? ಸ್ನೇಹಿತನಿಗೆ ಹೇಳಿ ಅಥವಾ ಇನ್ನೊಂದು ಉದಾಹರಣೆಗೆ AI ಶಿಕ್ಷಕರನ್ನು ಕೇಳಿ.", askAITutor: "AI ಶಿಕ್ಷಕರನ್ನು ಕೇಳಿ", markComplete: "ಪಾಠ ಪೂರ್ಣಗೊಳಿಸಿ", markIncomplete: "ಪಾಠ ಪೂರ್ಣ · ಅಪೂರ್ಣವೆಂದು ಗುರುತಿಸಿ", aboutFive: "ಸುಮಾರು 5 ನಿಮಿಷಗಳು", beginnerLevel: "ಆರಂಭಿಕ ಹಂತ", practiseSubject: "ಈ ವಿಷಯ ಅಭ್ಯಾಸ ಮಾಡಿ", backSubjects: "ವಿಷಯಗಳಿಗೆ ಹಿಂತಿರುಗಿ", featuredLesson: "ಮುಖ್ಯ ಪಾಠ",
    quizEyebrow: "ಕಲಿತದ್ದನ್ನು ಅಭ್ಯಾಸ ಮಾಡಿ", quizTitle: "ಅಭ್ಯಾಸ ಮತ್ತು ಪರೀಕ್ಷೆಗಳು", quizDescription: "ಕೆಲವು ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ ತಕ್ಷಣ ಪ್ರತಿಕ್ರಿಯೆ ಪಡೆಯಿರಿ. ತಪ್ಪುಗಳಿಂದಲೂ ಕಲಿಯಬಹುದು.", chooseSubject: "ವಿಷಯ ಆಯ್ಕೆಮಾಡಿ", miniQuiz: "ಸಣ್ಣ ಪರೀಕ್ಷೆ", questions: "ಪ್ರಶ್ನೆಗಳು · ಪ್ರತಿ ಪ್ರಶ್ನೆಗೆ ಒಂದು ಉತ್ತರ ಆಯ್ಕೆಮಾಡಿ", answered: "ಉತ್ತರಿಸಲಾಗಿದೆ", submitAnswers: "ಉತ್ತರಗಳನ್ನು ಸಲ್ಲಿಸಿ", score: "ನಿಮ್ಮ ಅಂಕ", outOf: "ರಲ್ಲಿ", excellent: "ಅದ್ಭುತ ಕೆಲಸ!", goodEffort: "ಉತ್ತಮ ಪ್ರಯತ್ನ. ವಿವರಣೆಗಳನ್ನು ಓದಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.", tryAgain: "ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ",
    celebrate: "ನಿಮ್ಮ ಪ್ರಗತಿಯನ್ನು ಸಂಭ್ರಮಿಸಿ", achievementsTitle: "ನಿಮ್ಮ ಸಾಧನೆಗಳು", achievementText: "ಪ್ರತಿ ಸಣ್ಣ ಹೆಜ್ಜೆಯೂ ಮುಖ್ಯ. ಕಲಿಯುತ್ತಿರಿ ಮತ್ತು ಹೊಸ ಸಾಧನೆಗಳನ್ನು ಗಳಿಸಿ.", milestones: "ನಿಮ್ಮ ವಿದ್ಯಾರ್ಥಿ ಖಾತೆಯ ಸಾಧನೆಗಳು", firstSteps: "ಮೊದಲ ಹೆಜ್ಜೆಗಳು", firstStepsDetail: "ಮೊದಲ ಪಾಠ ಪೂರ್ಣಗೊಳಿಸಿ", curious: "ಕುತೂಹಲದ ಮನಸ್ಸು", curiousDetail: "ಮೂರು ಮಾದರಿ ಪಾಠಗಳನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ", quizExplorer: "ಪರೀಕ್ಷಾ ಅನ್ವೇಷಕ", quizExplorerDetail: "ಒಂದು ಅಭ್ಯಾಸ ಪರೀಕ್ಷೆ ಪೂರ್ಣಗೊಳಿಸಿ", keepGoing: "ಮುಂದುವರಿಯಿರಿ", keepGoingDetail: "ದೈನಂದಿನ ಕಲಿಕಾ ಅಭ್ಯಾಸ ಬೆಳೆಸಿಕೊಳ್ಳಿ", demoRules: "ನಿಮ್ಮ ಕಲಿಕಾ ದಾಖಲೆ ವಿದ್ಯಾರ್ಥಿ ಖಾತೆಗೆ ಲಿಂಕ್ ಆಗಿದ್ದು, ಸೈನ್ ಇನ್ ಮಾಡಿದಾಗ ಸಿಂಕ್ ಆಗುತ್ತದೆ.",
    makeYours: "ನಿಮ್ಮ ಕಲಿಕೆಯನ್ನು ವೈಯಕ್ತಿಕಗೊಳಿಸಿ", settingsTitle: "ಸೆಟ್ಟಿಂಗ್‌ಗಳು", settingsText: "EduBridge AI ನಿಮ್ಮ ಕಲಿಕೆಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಬೇಕು ಎಂದು ಆಯ್ಕೆಮಾಡಿ.", learningLanguage: "ಕಲಿಕೆಯ ಭಾಷೆ", languageDescription: "ವೆಬ್‌ಸೈಟ್‌ನ ಭಾಷೆ ಮತ್ತು AI ಶಿಕ್ಷಕರ ಉತ್ತರದ ಭಾಷೆ ಬದಲಾಗುತ್ತದೆ.", dailyStudyGoal: "ದೈನಂದಿನ ಅಧ್ಯಯನ ಗುರಿ", goalDescription: "ನಿಮಗೆ ಸಾಧ್ಯವಾಗುವ ಕಲಿಕಾ ಗುರಿಯನ್ನು ಹೊಂದಿಸಿ.", minutes15: "ದಿನಕ್ಕೆ 15 ನಿಮಿಷ", minutes30: "ದಿನಕ್ಕೆ 30 ನಿಮಿಷ", minutes45: "ದಿನಕ್ಕೆ 45 ನಿಮಿಷ", minutes60: "ದಿನಕ್ಕೆ 60 ನಿಮಿಷ", savedOnDevice: "ಈ ಸಾಧನದಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ", customContentLanguage: "ನಿರ್ವಾಹಕರು ರಚಿಸಿದ ಪಾಠಗಳು ರಚಿಸಿದ ಭಾಷೆಯಲ್ಲೇ ಇರುತ್ತವೆ.",
    tutorEyebrow: "ನಿಮ್ಮ ವೈಯಕ್ತಿಕ AI ಶಿಕ್ಷಕ", tutorTitle: "ನಿಮ್ಮ ಕಲಿಕಾ ಸ್ನೇಹಿತನನ್ನು ಭೇಟಿ ಮಾಡಿ.", tutorDescription: "ಯಾವ ಪ್ರಶ್ನೆಯೂ ಚಿಕ್ಕದಲ್ಲ. ನಿಮ್ಮ ವೇಗದಲ್ಲಿ ಕಲಿಯಿರಿ.", ready: "ಕಲಿಕೆಗೆ ಸಹಾಯ ಮಾಡಲು ಸಿದ್ಧ", newChat: "ಹೊಸ ಚಾಟ್", greeting: "ನಮಸ್ಕಾರ ವಿದ್ಯಾರ್ಥಿ! 👋 ನಾನು EduBridge AI ಶಿಕ್ಷಕ. ನಿಮ್ಮ ಪಾಠಗಳ ಬಗ್ಗೆ ಏನನ್ನಾದರೂ ಕೇಳಿ. ಹಂತ ಹಂತವಾಗಿ ಸರಳವಾಗಿ ವಿವರಿಸುತ್ತೇನೆ. ಇಂದು ಏನು ಕಲಿಯೋಣ?", tryAsking: "ಇವುಗಳನ್ನು ಕೇಳಿ ನೋಡಿ", prompt1: "ದ್ಯುತಿಸಂಶ್ಲೇಷಣೆಯನ್ನು ಸರಳವಾಗಿ ವಿವರಿಸಿ", prompt2: "12 × 8 ಲೆಕ್ಕ ಮಾಡಲು ಸಹಾಯ ಮಾಡಿ", prompt3: "ಐದು ಇಂಗ್ಲಿಷ್ ಪದಗಳನ್ನು ಕಲಿಸಿ", prompt4: "ವಿಜ್ಞಾನ ಪರೀಕ್ಷೆ ನೀಡಿ", askAnything: "ನಿಮ್ಮ ಪಾಠಗಳ ಬಗ್ಗೆ ಏನನ್ನಾದರೂ ಕೇಳಿ...", thinking: "ನಿಮ್ಮ ಶಿಕ್ಷಕರು ಯೋಚಿಸುತ್ತಿದ್ದಾರೆ...", aiDisclaimer: "AI ತಪ್ಪು ಮಾಡಬಹುದು. ಮುಖ್ಯ ಮಾಹಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ.", learnAnything: "ಏನನ್ನಾದರೂ ಕಲಿಯಿರಿ", askWithoutFear: "ಹಿಂಜರಿಕೆಯಿಲ್ಲದೆ ಪ್ರಶ್ನೆ ಕೇಳಿ.", understandBetter: "ಚೆನ್ನಾಗಿ ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ", simpleExamples: "ಸರಳ ವಿವರಣೆಗಳು ಮತ್ತು ಉದಾಹರಣೆಗಳು.",
    adminEyebrow: "ವಿಷಯ ಮತ್ತು ಕಲಿಕಾ ನಿರ್ವಹಣೆ", adminTitle: "ನಿರ್ವಾಹಕ ಕಾರ್ಯಸ್ಥಳ", adminDescription: "ಕಲಿಕಾ ವಿಷಯಗಳನ್ನು ರಚಿಸಿ ಮತ್ತು ವಿದ್ಯಾರ್ಥಿಗಳ ಗ್ರಂಥಾಲಯವನ್ನು ನಿರ್ವಹಿಸಿ.", adminSignIn: "ನಿರ್ವಾಹಕ ಪ್ರವೇಶ", adminPassword: "ನಿರ್ವಾಹಕರ ಪಾಸ್‌ವರ್ಡ್", adminPasswordHint: ".env.local ನಲ್ಲಿ ಯೋಜನೆಯ ನಿರ್ವಾಹಕರು ಹೊಂದಿಸಿದ ಪಾಸ್‌ವರ್ಡ್ ಬಳಸಿ.", signIn: "ಪ್ರವೇಶಿಸಿ", signingIn: "ಪ್ರವೇಶಿಸಲಾಗುತ್ತಿದೆ...", adminNotConfigured: "ನಿರ್ವಾಹಕ ಪ್ರವೇಶ ಹೊಂದಿಸಲಾಗಿಲ್ಲ. .env.local ಗೆ ADMIN_PASSWORD ಮತ್ತು ADMIN_SESSION_SECRET ಸೇರಿಸಿ; ನಂತರ ಸರ್ವರ್ ಮರುಪ್ರಾರಂಭಿಸಿ.", invalidPassword: "ತಪ್ಪಾದ ಪಾಸ್‌ವರ್ಡ್. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.", adminWelcome: "ಸ್ವಾಗತ, ನಿರ್ವಾಹಕರೇ", adminWelcomeText: "ವಿದ್ಯಾರ್ಥಿಗಳ ಹಂಚಿದ ಕಲಿಕಾ ಗ್ರಂಥಾಲಯದ ವಿಷಯಗಳನ್ನು ನಿರ್ವಹಿಸಿ.", totalSubjects: "ಗ್ರಂಥಾಲಯದ ವಿಷಯಗಳು", localCompletions: "ವಿದ್ಯಾರ್ಥಿ ಖಾತೆಗಳಲ್ಲಿ ಪೂರ್ಣಗೊಂಡ ಪಾಠಗಳು", customSubjects: "ನಿರ್ವಾಹಕರು ರಚಿಸಿದ ವಿಷಯಗಳು", addCourse: "ವಿಷಯ / ಪಾಠ ಸೇರಿಸಿ", courseTitle: "ವಿಷಯದ ಶೀರ್ಷಿಕೆ", courseSubtitle: "ಸಣ್ಣ ವಿವರಣೆ", lessonTitle: "ಪಾಠದ ಶೀರ್ಷಿಕೆ", lessonBody: "ಪಾಠದ ವಿವರಣೆ", keyPoints: "ಮುಖ್ಯ ಅಂಶಗಳು (ಪ್ರತಿ ಸಾಲಿಗೆ ಒಂದು)", addAndPublish: "ಹಂಚಿದ ವಿದ್ಯಾರ್ಥಿ ಗ್ರಂಥಾಲಯಕ್ಕೆ ಪ್ರಕಟಿಸಿ", yourContent: "ನೀವು ಸೇರಿಸಿದ ವಿಷಯ", noCustom: "ಇನ್ನೂ ಯಾವುದೇ ಹೊಸ ವಿಷಯ ಸೇರಿಸಿಲ್ಲ.", delete: "ಅಳಿಸಿ", logout: "ನಿರ್ಗಮಿಸಿ", localOnlyTitle: "ಹಂಚಿದ ಕ್ಲೌಡ್ ಗ್ರಂಥಾಲಯ", localOnlyText: "ನಿರ್ವಾಹಕರು ಪ್ರಕಟಿಸಿದ ಪಾಠಗಳು ಹಂಚಿದ Firestore ಗ್ರಂಥಾಲಯದಲ್ಲಿ ಉಳಿಯುತ್ತವೆ ಮತ್ತು ಎಲ್ಲಾ ವಿದ್ಯಾರ್ಥಿಗಳ ಸಾಧನಗಳಲ್ಲಿ ಲಭ್ಯವಿರುತ್ತವೆ. ಪ್ರಗತಿ ಮತ್ತು ಪರೀಕ್ಷಾ ಅಂಕಗಳು ವಿದ್ಯಾರ್ಥಿಯ ಖಾತೆಗೆ ಪ್ರತ್ಯೇಕವಾಗಿ ಉಳಿಯುತ್ತವೆ.", studentFlow: "ವಿದ್ಯಾರ್ಥಿಯ ಕ್ರಮ", adminFlow: "ನಿರ್ವಾಹಕರ ಕ್ರಮ", workflowStudent: "ವಿದ್ಯಾರ್ಥಿ ಭಾಷೆ ಆಯ್ಕೆಮಾಡುತ್ತಾನೆ → ವಿಷಯ ತೆರೆಯುತ್ತಾನೆ → ಪಾಠ ಕಲಿಯುತ್ತಾನೆ → ಪೂರ್ಣಗೊಳಿಸುತ್ತಾನೆ → ಪರೀಕ್ಷೆ ಬರೆಯುತ್ತಾನೆ → AI ಶಿಕ್ಷಕರ ಸಹಾಯ ಪಡೆಯುತ್ತಾನೆ.", workflowAdmin: "ನಿರ್ವಾಹಕರು ಪ್ರವೇಶಿಸಿ → ವಿಷಯ ಮತ್ತು ಪಾಠ ರಚಿಸುತ್ತಾರೆ → ಹಂಚಿದ ಗ್ರಂಥಾಲಯಕ್ಕೆ ಪ್ರಕಟಿಸುತ್ತಾರೆ → ವಿದ್ಯಾರ್ಥಿಗಳ ವೀಕ್ಷಣೆಯಲ್ಲಿ ಪರಿಶೀಲಿಸುತ್ತಾರೆ.", noTitle: "ವಿಷಯದ ಶೀರ್ಷಿಕೆ ಮತ್ತು ಪಾಠದ ವಿಷಯ ನಮೂದಿಸಿ.", saved: "ವಿಷಯವನ್ನು ಹಂಚಿದ ಗ್ರಂಥಾಲಯಕ್ಕೆ ಪ್ರಕಟಿಸಲಾಗಿದೆ.", adminSession: "ನಿರ್ವಾಹಕ ಪ್ರವೇಶ ಸಕ್ರಿಯವಾಗಿದೆ", passwordPlaceholder: "ನಿರ್ವಾಹಕ ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ",
    math: "ಗಣಿತ", science: "ವಿಜ್ಞಾನ", english: "ಇಂಗ್ಲಿಷ್", mathDesc: "ಬಲವಾದ ಅಡಿಪಾಯ ನಿರ್ಮಿಸಿ", scienceDesc: "ನಮ್ಮ ಸುತ್ತಲಿನ ಜಗತ್ತನ್ನು ಅನ್ವೇಷಿಸಿ", englishDesc: "ಓದು ಮತ್ತು ಬರವಣಿಗೆ ಸುಧಾರಿಸಿ",
  },
  "हिन्दी": {
    brand: "EduBridge AI", tagline: "सीखने की कोई सीमा नहीं", learningSpace: "अध्ययन क्षेत्र",
    overview: "अवलोकन", myLearning: "मेरी पढ़ाई", aiTutor: "AI शिक्षक", quizzes: "अभ्यास और प्रश्नोत्तरी", achievements: "उपलब्धियाँ", settings: "सेटिंग्स", admin: "व्यवस्थापक",
    studentWorkspace: "विद्यार्थी कार्यक्षेत्र", search: "विषय खोजें...", welcome: "वापसी पर स्वागत है, विद्यार्थी 👋", heroTitle: "आपकी सीखने की यात्रा यहीं से शुरू होती है।", heroText: "अपनी गति से सीखें। आपका भविष्य अनेक संभावनाओं से भरा है।", personalSpace: "आपका व्यक्तिगत अध्ययन स्थान", heroBig: "आज छोटे कदम। कल बड़ी उपलब्धियाँ।", heroDescription: "विषयों को जानें, नए कौशल का अभ्यास करें और जरूरत पड़ने पर मदद लें। शिक्षा सभी का अधिकार है।", continueLearning: "सीखना जारी रखें", lessonsCompleted: "पूरे किए गए पाठ", learningStreak: "लगातार अध्ययन", studyTime: "अध्ययन का समय", quizAverage: "प्रश्नोत्तरी औसत", thisDemo: "इस डेमो में", startHabit: "अच्छी आदत शुरू करें", thisSession: "इस सत्र में", takeQuiz: "पहली प्रश्नोत्तरी दें", yourSubjects: "आपके विषय", pickUp: "जहाँ छोड़ा था वहाँ से शुरू करें।", viewAll: "सभी देखें", courseProgress: "पाठ्यक्रम की प्रगति", openLesson: "पाठ खोलें", aiBuddy: "AI अध्ययन साथी", personalCompanion: "आपका व्यक्तिगत अध्ययन सहायक", confused: "किसी विषय में उलझन है? प्रश्न पूछें और सरल व्याख्याओं व उदाहरणों से सीखें।", askTutor: "अपने AI शिक्षक से पूछें", dailyGoal: "दैनिक अध्ययन लक्ष्य", chooseLesson: "शुरू करने के लिए एक पाठ चुनें।", learnAnywhere: "कहीं भी सीखें", offlineText: "पाठ डाउनलोड और पूर्ण ऑफलाइन सुविधा अगले संस्करण में जोड़ी जाएगी।", exploreResources: "अध्ययन सामग्री देखें", footer: "EduBridge AI · शिक्षा के माध्यम से बाधाएँ दूर करना।", footer2: "हर विद्यार्थी के लिए, हर जगह।",
    libraryEyebrow: "अध्ययन पुस्तकालय", libraryTitle: "आपके विषय", libraryDescription: "विषय चुनें, पाठ खोलें और अपनी गति से सीखें।", progress: "आपकी अध्ययन प्रगति", of: "में से", sampleLessons: "डेमो पाठ पूरे हुए", lesson: "आपका पाठ", beginner: "शुरुआती विद्यार्थियों के लिए पाठ", understand: "विषय को समझें", remember: "इन बातों को याद रखें", think: "सोचकर देखें", thinkText: "क्या आप इस विषय को अपने शब्दों में समझा सकते हैं? किसी मित्र को बताएं या AI शिक्षक से एक और उदाहरण पूछें।", askAITutor: "AI शिक्षक से पूछें", markComplete: "पाठ पूरा चिह्नित करें", markIncomplete: "पाठ पूरा · अधूरा चिह्नित करें", aboutFive: "लगभग 5 मिनट", beginnerLevel: "शुरुआती स्तर", practiseSubject: "इस विषय का अभ्यास करें", backSubjects: "विषयों पर वापस जाएँ", featuredLesson: "मुख्य पाठ",
    quizEyebrow: "जो सीखा उसका अभ्यास करें", quizTitle: "अभ्यास और प्रश्नोत्तरी", quizDescription: "कुछ प्रश्नों के उत्तर दें और तुरंत प्रतिक्रिया पाएँ। गलतियाँ भी सीखने का हिस्सा हैं।", chooseSubject: "विषय चुनें", miniQuiz: "छोटी प्रश्नोत्तरी", questions: "प्रश्न · हर प्रश्न का एक उत्तर चुनें", answered: "उत्तर दिए", submitAnswers: "उत्तर जमा करें", score: "आपके अंक", outOf: "में से", excellent: "बहुत बढ़िया!", goodEffort: "अच्छा प्रयास। व्याख्या पढ़ें और फिर कोशिश करें।", tryAgain: "फिर कोशिश करें",
    celebrate: "अपनी प्रगति का जश्न मनाएँ", achievementsTitle: "आपकी उपलब्धियाँ", achievementText: "हर छोटा कदम मायने रखता है। सीखते रहें और नई उपलब्धियाँ पाएँ।", milestones: "इस ब्राउज़र में मिली उपलब्धियाँ", firstSteps: "पहले कदम", firstStepsDetail: "अपना पहला पाठ पूरा करें", curious: "जिज्ञासु मन", curiousDetail: "तीनों डेमो पाठ पूरे करें", quizExplorer: "प्रश्नोत्तरी खोजकर्ता", quizExplorerDetail: "एक अभ्यास प्रश्नोत्तरी पूरी करें", keepGoing: "आगे बढ़ते रहें", keepGoingDetail: "रोज़ पढ़ने की आदत बनाएँ", demoRules: "इस डेमो में उपलब्धियों की प्रगति इसी ब्राउज़र में सहेजी जाती है।",
    makeYours: "अपनी पढ़ाई को अपने अनुसार बनाएँ", settingsTitle: "सेटिंग्स", settingsText: "चुनें कि EduBridge AI आपकी पढ़ाई में कैसे मदद करे।", learningLanguage: "अध्ययन की भाषा", languageDescription: "वेबसाइट और AI शिक्षक के उत्तर की भाषा बदलती है।", dailyStudyGoal: "दैनिक अध्ययन लक्ष्य", goalDescription: "ऐसा लक्ष्य चुनें जिसे पूरा करना संभव हो।", minutes15: "प्रतिदिन 15 मिनट", minutes30: "प्रतिदिन 30 मिनट", minutes45: "प्रतिदिन 45 मिनट", minutes60: "प्रतिदिन 60 मिनट", savedOnDevice: "इस डिवाइस पर सहेजा गया", customContentLanguage: "व्यवस्थापक द्वारा बनाए गए पाठ उसी भाषा में रहेंगे जिसमें वे लिखे गए हैं।",
    tutorEyebrow: "आपका व्यक्तिगत AI शिक्षक", tutorTitle: "अपने अध्ययन साथी से मिलें।", tutorDescription: "कोई भी प्रश्न छोटा नहीं होता। अपनी गति से सीखें।", ready: "सीखने में मदद के लिए तैयार", newChat: "नई बातचीत", greeting: "नमस्ते विद्यार्थी! 👋 मैं आपका EduBridge AI शिक्षक हूँ। पढ़ाई के बारे में कुछ भी पूछें। मैं सरल चरणों में समझाऊँगा। आज क्या सीखें?", tryAsking: "ये प्रश्न पूछकर देखें", prompt1: "प्रकाश संश्लेषण सरल भाषा में समझाएँ", prompt2: "12 × 8 हल करने में मदद करें", prompt3: "पाँच अंग्रेज़ी शब्द सिखाएँ", prompt4: "विज्ञान की प्रश्नोत्तरी दें", askAnything: "पढ़ाई के बारे में कुछ भी पूछें...", thinking: "आपका शिक्षक सोच रहा है...", aiDisclaimer: "AI से गलती हो सकती है। महत्वपूर्ण शैक्षणिक जानकारी जाँचें।", learnAnything: "कुछ भी सीखें", askWithoutFear: "बिना झिझक प्रश्न पूछें।", understandBetter: "बेहतर समझें", simpleExamples: "सरल व्याख्याएँ और उदाहरण।",
    adminEyebrow: "सामग्री और अध्ययन प्रबंधन", adminTitle: "व्यवस्थापक कार्यक्षेत्र", adminDescription: "अध्ययन सामग्री बनाएँ और विद्यार्थी पुस्तकालय संभालें।", adminSignIn: "व्यवस्थापक लॉगिन", adminPassword: "व्यवस्थापक पासवर्ड", adminPasswordHint: ".env.local में प्रोजेक्ट मालिक द्वारा सेट किया गया पासवर्ड उपयोग करें।", signIn: "लॉगिन करें", signingIn: "लॉगिन हो रहा है...", adminNotConfigured: "व्यवस्थापक लॉगिन सेट नहीं है। .env.local में ADMIN_PASSWORD और ADMIN_SESSION_SECRET जोड़ें और सर्वर फिर शुरू करें।", invalidPassword: "गलत पासवर्ड। फिर कोशिश करें।", adminWelcome: "स्वागत है, व्यवस्थापक", adminWelcomeText: "विद्यार्थियों की साझा अध्ययन लाइब्रेरी की सामग्री प्रबंधित करें।", totalSubjects: "पुस्तकालय के विषय", localCompletions: "विद्यार्थी खातों में पूरे पाठ", customSubjects: "व्यवस्थापक द्वारा जोड़े विषय", addCourse: "विषय / पाठ जोड़ें", courseTitle: "विषय का शीर्षक", courseSubtitle: "छोटा विवरण", lessonTitle: "पाठ का शीर्षक", lessonBody: "पाठ की व्याख्या", keyPoints: "मुख्य बिंदु (हर पंक्ति में एक)", addAndPublish: "साझा विद्यार्थी लाइब्रेरी में प्रकाशित करें", yourContent: "आपकी जोड़ी सामग्री", noCustom: "अभी तक कोई नया विषय नहीं जोड़ा गया।", delete: "हटाएँ", logout: "लॉगआउट", adminSession: "व्यवस्थापक लॉगिन सक्रिय", passwordPlaceholder: "व्यवस्थापक पासवर्ड दर्ज करें",
    localOnlyTitle: "साझा क्लाउड लाइब्रेरी", localOnlyText: "व्यवस्थापक द्वारा प्रकाशित पाठ Firestore में सहेजे जाते हैं और सभी विद्यार्थियों के उपकरणों पर उपलब्ध होते हैं। प्रगति और प्रश्नोत्तरी के परिणाम हर विद्यार्थी के खाते में अलग से सहेजे जाते हैं।", studentFlow: "विद्यार्थी की प्रक्रिया", adminFlow: "व्यवस्थापक की प्रक्रिया", workflowStudent: "विद्यार्थी भाषा चुनता है → विषय खोलता है → पाठ पढ़ता है → पूरा चिह्नित करता है → प्रश्नोत्तरी देता है → AI शिक्षक से मदद लेता है।", workflowAdmin: "व्यवस्थापक लॉगिन करता है → विषय और पाठ बनाता है → साझा लाइब्रेरी में प्रकाशित करता है → विद्यार्थी दृश्य में जाँचता है।", noTitle: "विषय का शीर्षक और पाठ की सामग्री दर्ज करें।", saved: "विषय साझा लाइब्रेरी में प्रकाशित हुआ।",
    math: "गणित", science: "विज्ञान", english: "अंग्रेज़ी", mathDesc: "मजबूत बुनियाद बनाएँ", scienceDesc: "अपने आसपास की दुनिया जानें", englishDesc: "पढ़ना और लिखना बेहतर बनाएँ",
  },
};

const courseSets: Record<Language, Course[]> = {
  English: [
    { id: "math", subject: "math", title: "Mathematics", subtitle: "Build strong foundations", lessonCount: "12 lessons", progress: 68, color: "bg-blue-100 text-blue-700", icon: "target", topic: "Understanding fractions", explanation: "A fraction represents a part of a whole. The top number is the numerator. It tells us how many parts we have. The bottom number is the denominator. It tells us how many equal parts make the whole.", points: ["1/2 means one out of two equal parts.", "1/4 means one out of four equal parts.", "Fractions can represent pieces of food, time, distance and many other things."] },
    { id: "science", subject: "science", title: "Science", subtitle: "Explore the world around you", lessonCount: "16 lessons", progress: 42, color: "bg-emerald-100 text-emerald-700", icon: "lightbulb", topic: "How plants make their food", explanation: "Green plants make their own food through a process called photosynthesis. They use sunlight, water and carbon dioxide to make sugar. Oxygen is released during this process.", points: ["Roots absorb water from the soil.", "Leaves take in carbon dioxide from the air.", "Chlorophyll helps capture energy from sunlight."] },
    { id: "english", subject: "english", title: "English", subtitle: "Improve reading and writing", lessonCount: "10 lessons", progress: 85, color: "bg-orange-100 text-orange-700", icon: "book", topic: "Parts of a sentence", explanation: "A sentence is a group of words that expresses a complete thought. A simple sentence usually has a subject and a verb. The subject tells us who or what the sentence is about.", points: ["A noun names a person, place, animal or thing.", "A verb tells us what someone or something does.", "Begin a sentence with a capital letter and finish it with punctuation."] },
  ],
  "ಕನ್ನಡ": [
    { id: "math", subject: "math", title: "ಗಣಿತ", subtitle: "ಬಲವಾದ ಅಡಿಪಾಯ ನಿರ್ಮಿಸಿ", lessonCount: "12 ಪಾಠಗಳು", progress: 68, color: "bg-blue-100 text-blue-700", icon: "target", topic: "ಭಿನ್ನರಾಶಿಗಳನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳುವುದು", explanation: "ಭಿನ್ನರಾಶಿ ಎಂದರೆ ಒಂದು ಪೂರ್ಣ ವಸ್ತುವಿನ ಒಂದು ಭಾಗ. ಮೇಲಿನ ಸಂಖ್ಯೆಯನ್ನು ಅಂಶ ಎನ್ನುತ್ತಾರೆ. ಅದು ಎಷ್ಟು ಭಾಗಗಳಿವೆ ಎಂದು ತಿಳಿಸುತ್ತದೆ. ಕೆಳಗಿನ ಸಂಖ್ಯೆಯನ್ನು ಛೇದ ಎನ್ನುತ್ತಾರೆ. ಪೂರ್ಣ ವಸ್ತುವನ್ನು ಎಷ್ಟು ಸಮಾನ ಭಾಗಗಳಾಗಿ ವಿಭಜಿಸಲಾಗಿದೆ ಎಂದು ಅದು ತಿಳಿಸುತ್ತದೆ.", points: ["1/2 ಎಂದರೆ ಎರಡು ಸಮಾನ ಭಾಗಗಳಲ್ಲಿ ಒಂದು ಭಾಗ.", "1/4 ಎಂದರೆ ನಾಲ್ಕು ಸಮಾನ ಭಾಗಗಳಲ್ಲಿ ಒಂದು ಭಾಗ.", "ಭಿನ್ನರಾಶಿಗಳು ಆಹಾರ, ಸಮಯ, ದೂರ ಮುಂತಾದವುಗಳ ಭಾಗಗಳನ್ನು ತೋರಿಸಬಹುದು."] },
    { id: "science", subject: "science", title: "ವಿಜ್ಞಾನ", subtitle: "ನಮ್ಮ ಸುತ್ತಲಿನ ಜಗತ್ತನ್ನು ಅನ್ವೇಷಿಸಿ", lessonCount: "16 ಪಾಠಗಳು", progress: 42, color: "bg-emerald-100 text-emerald-700", icon: "lightbulb", topic: "ಸಸ್ಯಗಳು ಆಹಾರ ತಯಾರಿಸುವ ವಿಧಾನ", explanation: "ಹಸಿರು ಸಸ್ಯಗಳು ದ್ಯುತಿಸಂಶ್ಲೇಷಣೆ ಎಂಬ ಪ್ರಕ್ರಿಯೆಯ ಮೂಲಕ ತಮ್ಮ ಆಹಾರವನ್ನು ತಾವೇ ತಯಾರಿಸುತ್ತವೆ. ಅವು ಸೂರ್ಯನ ಬೆಳಕು, ನೀರು ಮತ್ತು ಕಾರ್ಬನ್ ಡೈಆಕ್ಸೈಡ್ ಬಳಸಿ ಸಕ್ಕರೆಯನ್ನು ತಯಾರಿಸುತ್ತವೆ. ಈ ಪ್ರಕ್ರಿಯೆಯಲ್ಲಿ ಆಮ್ಲಜನಕ ಬಿಡುಗಡೆಯಾಗುತ್ತದೆ.", points: ["ಬೇರುಗಳು ಮಣ್ಣಿನಿಂದ ನೀರನ್ನು ಹೀರಿಕೊಳ್ಳುತ್ತವೆ.", "ಎಲೆಗಳು ಗಾಳಿಯಿಂದ ಕಾರ್ಬನ್ ಡೈಆಕ್ಸೈಡ್ ಪಡೆಯುತ್ತವೆ.", "ಕ್ಲೋರೊಫಿಲ್ ಸೂರ್ಯನ ಬೆಳಕಿನ ಶಕ್ತಿಯನ್ನು ಹಿಡಿಯಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ."] },
    { id: "english", subject: "english", title: "ಇಂಗ್ಲಿಷ್", subtitle: "ಓದು ಮತ್ತು ಬರವಣಿಗೆ ಸುಧಾರಿಸಿ", lessonCount: "10 ಪಾಠಗಳು", progress: 85, color: "bg-orange-100 text-orange-700", icon: "book", topic: "ವಾಕ್ಯದ ಭಾಗಗಳು", explanation: "ವಾಕ್ಯವು ಸಂಪೂರ್ಣ ಅರ್ಥವನ್ನು ನೀಡುವ ಪದಗಳ ಗುಂಪಾಗಿದೆ. ಸರಳ ವಾಕ್ಯದಲ್ಲಿ ಸಾಮಾನ್ಯವಾಗಿ ಕರ್ತೃ ಮತ್ತು ಕ್ರಿಯಾಪದ ಇರುತ್ತವೆ. ವಾಕ್ಯವು ಯಾರ ಬಗ್ಗೆ ಅಥವಾ ಯಾವುದರ ಬಗ್ಗೆ ಇದೆ ಎಂದು ಕರ್ತೃ ತಿಳಿಸುತ್ತದೆ.", points: ["ನಾಮಪದವು ವ್ಯಕ್ತಿ, ಸ್ಥಳ, ಪ್ರಾಣಿ ಅಥವಾ ವಸ್ತುವಿನ ಹೆಸರನ್ನು ಸೂಚಿಸುತ್ತದೆ.", "ಕ್ರಿಯಾಪದವು ವ್ಯಕ್ತಿ ಅಥವಾ ವಸ್ತು ಏನು ಮಾಡುತ್ತದೆ ಎಂದು ತಿಳಿಸುತ್ತದೆ.", "ವಾಕ್ಯವನ್ನು ದೊಡ್ಡ ಅಕ್ಷರದಿಂದ ಪ್ರಾರಂಭಿಸಿ ಸೂಕ್ತ ಚಿಹ್ನೆಯಿಂದ ಮುಗಿಸಿ."] },
  ],
  "हिन्दी": [
    { id: "math", subject: "math", title: "गणित", subtitle: "मजबूत बुनियाद बनाएँ", lessonCount: "12 पाठ", progress: 68, color: "bg-blue-100 text-blue-700", icon: "target", topic: "भिन्न को समझना", explanation: "भिन्न किसी पूरी वस्तु के एक हिस्से को दर्शाता है। ऊपर की संख्या अंश कहलाती है। यह बताती है कि हमारे पास कितने हिस्से हैं। नीचे की संख्या हर कहलाती है। यह बताती है कि पूरी वस्तु को कितने बराबर भागों में बाँटा गया है।", points: ["1/2 का अर्थ है दो बराबर भागों में से एक भाग।", "1/4 का अर्थ है चार बराबर भागों में से एक भाग।", "भिन्न भोजन, समय और दूरी के हिस्से दिखा सकते हैं।"] },
    { id: "science", subject: "science", title: "विज्ञान", subtitle: "अपने आसपास की दुनिया जानें", lessonCount: "16 पाठ", progress: 42, color: "bg-emerald-100 text-emerald-700", icon: "lightbulb", topic: "पौधे अपना भोजन कैसे बनाते हैं", explanation: "हरे पौधे प्रकाश संश्लेषण नामक प्रक्रिया से अपना भोजन स्वयं बनाते हैं। वे सूर्य का प्रकाश, पानी और कार्बन डाइऑक्साइड लेकर शर्करा बनाते हैं। इस प्रक्रिया में ऑक्सीजन निकलती है।", points: ["जड़ें मिट्टी से पानी सोखती हैं।", "पत्तियाँ हवा से कार्बन डाइऑक्साइड लेती हैं।", "क्लोरोफिल सूर्य के प्रकाश की ऊर्जा पकड़ने में मदद करता है।"] },
    { id: "english", subject: "english", title: "अंग्रेज़ी", subtitle: "पढ़ना और लिखना बेहतर बनाएँ", lessonCount: "10 पाठ", progress: 85, color: "bg-orange-100 text-orange-700", icon: "book", topic: "वाक्य के भाग", explanation: "वाक्य शब्दों का ऐसा समूह है जो पूरा विचार बताता है। एक सरल वाक्य में सामान्यतः कर्ता और क्रिया होती है। कर्ता बताता है कि वाक्य किसके बारे में है।", points: ["संज्ञा किसी व्यक्ति, स्थान, जानवर या वस्तु का नाम है।", "क्रिया बताती है कि कोई क्या करता है।", "वाक्य की शुरुआत बड़े अक्षर से करें और अंत में विराम चिह्न लगाएँ।"] },
  ],
};

const navItems: { id: Exclude<PageName, "Admin">; key: string; icon: typeof Home }[] = [
  { id: "Overview", key: "overview", icon: Home },
  { id: "My Learning", key: "myLearning", icon: BookMarked },
  { id: "AI Tutor", key: "aiTutor", icon: Bot },
  { id: "Practice & Quizzes", key: "quizzes", icon: ClipboardList },
  { id: "Achievements", key: "achievements", icon: Trophy },
  { id: "Settings", key: "settings", icon: Settings },
];

function routeFromLocation(): { page: PageName; courseId: string | null; moduleId: string | null; lessonId: string | null; tutorSubject: "math" | "science" | "english" | "general" } {
  const params = new URLSearchParams(window.location.search);
  if (params.get("admin") === "1") return { page: "Admin", courseId: null, moduleId: null, lessonId: null, tutorSubject: "general" };
  const requestedPage = params.get("view");
  const validPages: WorkspacePage[] = ["Overview", "My Learning", "AI Tutor", "Practice & Quizzes", "Achievements", "Settings"];
  const courseId = params.get("course");
  const page = validPages.includes(requestedPage as WorkspacePage) ? requestedPage as WorkspacePage : courseId ? "My Learning" : "Overview";
  const subjectValue = params.get("subject");
  const tutorSubject = subjectValue === "math" || subjectValue === "science" || subjectValue === "english" ? subjectValue : "general";
  return { page, courseId, moduleId: params.get("module"), lessonId: params.get("lesson"), tutorSubject };
}

function PageHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <div className="mb-7"><p className="mb-2 text-xs font-bold uppercase tracking-[0.15em] text-indigo-600">{eyebrow}</p><h2 className="text-3xl font-extrabold tracking-tight text-slate-900">{title}</h2><p className="mt-2 text-sm text-slate-500">{description}</p></div>;
}

export default function HomePage() {
  const router = useRouter();
  const [active, setActive] = useState<PageName>("Overview");
  const [language, setLanguage] = useState<Language>("English");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [recentLessonIds, setRecentLessonIds] = useState<string[]>([]);
  const [tutorSubject, setTutorSubject] = useState<"math" | "science" | "english" | "general">("general");
  const previousRoute = useRef<{ page: WorkspacePage; courseId: string | null; moduleId: string | null; lessonId: string | null }>({ page: "Overview", courseId: null, moduleId: null, lessonId: null });
  const [quizSubject, setQuizSubject] = useState<SubjectId>("math");
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizDone, setQuizDone] = useState(false);
  const [currentQuestions, setCurrentQuestions] = useState<QuizQuestion[]>(() => QUIZ_BANK.math.slice(0, 10));
  const [seenQuestionIdsBySubject, setSeenQuestionIdsBySubject] = useState<Record<SubjectId, string[]>>({ math: [], science: [], english: [] });
  const seenQuestionIdsRef = useRef<Record<SubjectId, string[]>>({ math: [], science: [], english: [] });
  const quizSubjectRef = useRef<SubjectId>("math");
  const [dailyGoal, setDailyGoal] = useState("30");
  const [customCourses, setCustomCourses] = useState<Course[]>([]);
  const [studentUser, setStudentUser] = useState<User | null>(null);
  const [studentProfileComplete, setStudentProfileComplete] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);
  const [adminEntry, setAdminEntry] = useState(false);
  const [adminAuthenticated, setAdminAuthenticated] = useState(false);
  const [adminConfigured, setAdminConfigured] = useState(false);
  const [adminChecking, setAdminChecking] = useState(false);
  const [adminPassword, setAdminPassword] = useState("");
  const [adminError, setAdminError] = useState("");
  const [adminLoading, setAdminLoading] = useState(false);
  const [courseTitle, setCourseTitle] = useState("");
  const [courseSubtitle, setCourseSubtitle] = useState("");
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonBody, setLessonBody] = useState("");
  const [keyPoints, setKeyPoints] = useState("");
  const [adminNotice, setAdminNotice] = useState("");
  const [syncWarning, setSyncWarning] = useState("");

  const t = useCallback((key: string) => translations[language][key] ?? translations.English[key] ?? key, [language]);
  const builtInCourses = courseSets[language];
  const allCourses = useMemo(() => [...builtInCourses, ...customCourses], [builtInCourses, customCourses]);
  const learningCourses = useMemo(() => [...STARTER_COURSES, ...customCourses.map(normalizePublishedCourse).filter((course) => course !== null)], [customCourses]);
  const learningCourse = learningCourses.find((course) => course.id === selectedCourseId) ?? null;
  const selectedLearningEntry = learningCourse?.modules.flatMap((module) => module.lessons.map((lesson) => ({ module, lesson }))).find(({ lesson }) => lesson.id === selectedLessonId) ?? null;
  const selectedLearningModule = selectedLearningEntry?.module ?? learningCourse?.modules.find((module) => module.id === selectedModuleId) ?? null;
  const selectedLearningLesson = selectedLearningEntry?.lesson ?? null;
  const quizScore = currentQuestions.reduce((score, question, index) => score + (answers[index] === question.answer ? 1 : 0), 0);

  // These browser-only values hydrate after mount to avoid server/client storage access.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      const savedLanguage = localStorage.getItem("edubridge-language") as Language | null;
      if (savedLanguage && ["English", "ಕನ್ನಡ", "हिन्दी"].includes(savedLanguage)) setLanguage(savedLanguage);
      const savedGoal = localStorage.getItem("edubridge-goal");
      if (savedGoal) setDailyGoal(savedGoal);
      const savedDone = localStorage.getItem("edubridge-completed");
      if (savedDone) setCompletedLessons(JSON.parse(savedDone));
    } catch { /* Ignore invalid or unavailable local browser storage. */ }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Restore the quiz rotation from browser storage once the client is mounted.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    let saved: Record<SubjectId, string[]> = { math: [], science: [], english: [] };
    try {
      const raw = localStorage.getItem("edubridge-seen-quiz-questions");
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<Record<SubjectId, unknown>>;
        for (const subject of ["math", "science", "english"] as const) {
          if (Array.isArray(parsed[subject])) saved[subject] = parsed[subject].filter((item): item is string => typeof item === "string");
        }
      }
    } catch { /* Start a fresh question rotation if browser storage is unavailable. */ }
    const initialRound = drawQuizRound("math", saved.math);
    saved = { ...saved, math: initialRound.seenIds };
    setCurrentQuestions(initialRound.questions);
    seenQuestionIdsRef.current = saved;
    setSeenQuestionIdsBySubject(saved);
    try { localStorage.setItem("edubridge-seen-quiz-questions", JSON.stringify(saved)); } catch { /* storage unavailable */ }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => { try { localStorage.setItem("edubridge-language", language); } catch { /* storage unavailable */ } }, [language]);
  useEffect(() => { try { localStorage.setItem("edubridge-goal", dailyGoal); } catch { /* storage unavailable */ } }, [dailyGoal]);
  useEffect(() => { try { localStorage.setItem("edubridge-completed", JSON.stringify(completedLessons)); } catch { /* storage unavailable */ } }, [completedLessons]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/courses", { cache: "no-store" })
      .then(async (response) => { const data = await response.json(); if (!response.ok) throw new Error(data.error || "Could not load the shared course library."); return data; })
      .then((data) => { if (!cancelled && Array.isArray(data.courses)) setCustomCourses(data.courses); })
      .catch((error) => { if (!cancelled) console.error("Shared course library:", error); });
    return () => { cancelled = true; };
  }, []);
  // The legacy admin entry point is encoded in the initial URL query.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    // Administrators have a separate entry URL and do not need a student account.
    const params = new URLSearchParams(window.location.search);
    if (params.get("admin") === "1") {
      setAdminEntry(true);
      setActive("Admin");
    }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    const restoreRoute = () => {
      const route = routeFromLocation();
      setActive(route.page);
      setSelectedCourseId(route.courseId);
      setSelectedModuleId(route.moduleId);
      setSelectedLessonId(route.lessonId);
      setTutorSubject(route.tutorSubject);
    };
    restoreRoute();
    window.addEventListener("popstate", restoreRoute);
    return () => window.removeEventListener("popstate", restoreRoute);
  }, []);

  // Firebase's initial unavailable state must release the signed-in workspace gate.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (!firebaseAuth) {
      setAuthChecking(false);
      return;
    }
    return onAuthStateChanged(firebaseAuth, async (user) => {
      setStudentUser(user);
      setStudentProfileComplete(false);
      if (!user) {
        setCompletedLessons([]);
        setAuthChecking(false);
        return;
      }

      setAuthChecking(true);
      try {
        const token = await getIdToken(user);
        const headers = { Authorization: `Bearer ${token}` };
        const [profileResponse, progressResponse] = await Promise.all([
          fetch("/api/profile", { headers, cache: "no-store" }),
          fetch("/api/progress", { headers, cache: "no-store" }),
        ]);
        if (profileResponse.ok) {
          const profileData = await profileResponse.json();
          setStudentProfileComplete(profileData.profile?.profileComplete === true);
        }
        if (progressResponse.ok) {
          const data = await progressResponse.json();
          if (Array.isArray(data.completedLessonIds)) setCompletedLessons(data.completedLessonIds);
          if (Array.isArray(data.activityEvents)) {
            const recent = data.activityEvents
              .filter((event: unknown) => event !== null && typeof event === "object" && "type" in event && event.type === "lesson_opened" && "lessonId" in event && typeof event.lessonId === "string")
              .map((event: { lessonId: string }) => event.lessonId)
              .filter((lessonId: string, index: number, items: string[]) => items.indexOf(lessonId) === index)
              .slice(0, 10);
            setRecentLessonIds(recent);
          }
          const cloudHistory = data.quizQuestionHistoryBySubject;
          if (cloudHistory && typeof cloudHistory === "object") {
            const serverHistory: Record<SubjectId, string[]> = {
              math: Array.isArray(cloudHistory.math) ? cloudHistory.math : [],
              science: Array.isArray(cloudHistory.science) ? cloudHistory.science : [],
              english: Array.isArray(cloudHistory.english) ? cloudHistory.english : [],
            };
            // A signed-in student's cloud history is authoritative. Do not merge
            // quiz history from another learner who may have used this browser.
            const subjectNow = quizSubjectRef.current;
            const round = drawQuizRound(subjectNow, serverHistory[subjectNow], 10);
            const updatedHistory = { ...serverHistory, [subjectNow]: round.seenIds };
            seenQuestionIdsRef.current = updatedHistory;
            setSeenQuestionIdsBySubject(updatedHistory);
            setCurrentQuestions(round.questions);
            try { localStorage.setItem("edubridge-seen-quiz-questions", JSON.stringify(updatedHistory)); } catch { /* Cloud history remains authoritative when signed in. */ }
          }
        }
      } catch (error) {
        console.error("Could not sync student progress:", error);
      } finally {
        setAuthChecking(false);
      }
    });
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Start admin status feedback when entering its session-backed route.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (active !== "Admin") return;
    let cancelled = false;
    setAdminChecking(true);
    setAdminError("");
    fetch("/api/admin", { method: "GET", cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not check administrator access.");
        if (!cancelled) {
          setAdminAuthenticated(Boolean(data.authenticated));
          setAdminConfigured(Boolean(data.configured));
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setAdminAuthenticated(false);
          setAdminConfigured(false);
          setAdminError(error instanceof Error ? error.message : "Cannot reach the administrator service.");
        }
      })
      .finally(() => { if (!cancelled) setAdminChecking(false); });
    return () => { cancelled = true; };
  }, [active]);
  /* eslint-enable react-hooks/set-state-in-effect */



  function navigate(page: PageName, destination: { courseId?: string; moduleId?: string; lessonId?: string; subject?: "math" | "science" | "english" | "general" } = {}) {
    if (adminEntry && page !== "Admin") return;
    if (page === "AI Tutor" && active !== "AI Tutor" && active !== "Admin") {
      previousRoute.current = { page: active, courseId: selectedCourseId, moduleId: selectedModuleId, lessonId: selectedLessonId };
    }
    setActive(page);
    setMobileMenu(false);
    setSelectedCourseId(destination.courseId ?? null);
    setSelectedModuleId(destination.moduleId ?? null);
    setSelectedLessonId(destination.lessonId ?? null);
    if (page === "AI Tutor") setTutorSubject(destination.subject ?? "general");
    const params = new URLSearchParams();
    if (page === "Admin") params.set("admin", "1");
    else if (page !== "Overview") params.set("view", page);
    if (destination.courseId) params.set("course", destination.courseId);
    if (destination.moduleId) params.set("module", destination.moduleId);
    if (destination.lessonId) params.set("lesson", destination.lessonId);
    if (page === "AI Tutor" && destination.subject && destination.subject !== "general") params.set("subject", destination.subject);
    const search = params.toString();
    router.push(search ? `/?${search}` : "/", { scroll: false });
  }
  function openLearningCourse(courseId: string, moduleId?: string) {
    navigate("My Learning", { courseId, moduleId });
  }
  function openLearningLesson(courseId: string, moduleId: string, lessonId: string) {
    navigate("My Learning", { courseId, moduleId, lessonId });
    const course = learningCourses.find((item) => item.id === courseId);
    if (!course || !studentUser || !studentProfileComplete) return;
    void getIdToken(studentUser).then((token) => fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ action: "lesson-opened", lessonId, subject: course.subject }),
    })).then((response) => {
      if (!response.ok) throw new Error("Lesson view was not saved.");
      setRecentLessonIds((items) => [lessonId, ...items.filter((id) => id !== lessonId)].slice(0, 10));
      setSyncWarning("");
    }).catch((error) => {
      console.error("Could not record lesson view:", error);
      setSyncWarning("Your lesson opened, but its activity could not be synced to your account. Check your connection and try again.");
    });
  }
  function goBack() {
    if (active === "My Learning" && selectedLessonId && selectedCourseId) {
      openLearningCourse(selectedCourseId);
      return;
    }
    if (active === "My Learning" && selectedCourseId) {
      navigate("My Learning");
      return;
    }
    if (active === "AI Tutor") {
      const previous = previousRoute.current;
      navigate(previous.page, { courseId: previous.courseId ?? undefined, moduleId: previous.moduleId ?? undefined, lessonId: previous.lessonId ?? undefined });
      return;
    }
    navigate("Overview");
  }
  function nextQuizRound(subject: SubjectId) {
    quizSubjectRef.current = subject;
    const previous = seenQuestionIdsRef.current[subject] ?? seenQuestionIdsBySubject[subject] ?? [];
    const round = drawQuizRound(subject, previous, 10);
    setCurrentQuestions(round.questions);
    const updatedHistory = { ...seenQuestionIdsRef.current, [subject]: round.seenIds };
    seenQuestionIdsRef.current = updatedHistory;
    setSeenQuestionIdsBySubject(updatedHistory);
    try { localStorage.setItem("edubridge-seen-quiz-questions", JSON.stringify(updatedHistory)); } catch { /* storage unavailable */ }
    setAnswers({});
    setQuizSubmitted(false);
  }
  function resetQuiz() { nextQuizRound(quizSubject); }
  function changeQuizSubject(subject: SubjectId) { quizSubjectRef.current = subject; setQuizSubject(subject); nextQuizRound(subject); }

  async function markLessonCompleted(lessonId: string, lessonSubject: string, completed: boolean) {
    const wasComplete = completedLessons.includes(lessonId);
    if (studentUser && !studentProfileComplete) return;
    setCompletedLessons((current) => completed ? (current.includes(lessonId) ? current : [...current, lessonId]) : current.filter((id) => id !== lessonId));
    if (!studentUser || !studentProfileComplete) return;
    try {
      const token = await getIdToken(studentUser);
      const response = await fetch("/api/progress", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ action: "lesson-completed", lessonId, completed, subject: lessonSubject }) });
      if (!response.ok) throw new Error("Progress could not be synced. Please sign in again.");
    } catch (error) {
      console.error("Progress sync:", error);
      setCompletedLessons((current) => wasComplete ? (current.includes(lessonId) ? current : [...current, lessonId]) : current.filter((id) => id !== lessonId));
      setSyncWarning("Your lesson completion could not be saved to the cloud. Your change was rolled back; please try again.");
    }
  }

  async function submitQuiz() {
    setQuizSubmitted(true); setQuizDone(true);
    if (!studentUser || !studentProfileComplete) return;
    try {
      const token = await getIdToken(studentUser);
      const responses = currentQuestions.map((question, index) => ({ questionId: question.id, selectedAnswer: answers[index] }));
      const response = await fetch("/api/progress", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ action: "quiz-attempt", subject: quizSubject, responses }) });
      if (!response.ok) throw new Error("Quiz result could not be saved to your learner record.");
      setSyncWarning("");
    } catch (error) {
      console.error("Quiz analytics sync:", error);
      setSyncWarning("Your quiz score is shown, but it was not saved to your account. Retake the quiz after your connection is restored to save a new attempt.");
    }
  }

  async function loginAdmin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setAdminLoading(true); setAdminError("");
    try {
      const response = await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "login", password: adminPassword }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || t("invalidPassword"));
      setAdminAuthenticated(true); setAdminPassword(""); setAdminError("");
    } catch (error) { setAdminError(error instanceof Error ? error.message : t("invalidPassword")); }
    finally { setAdminLoading(false); }
  }

  async function logoutAdmin() {
    await fetch("/api/admin", { method: "DELETE" }).catch(() => undefined);
    setAdminAuthenticated(false); setActive("Overview"); setAdminNotice(""); setAdminEntry(false);
  }

  async function addAdminCourse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!courseTitle.trim() || !lessonTitle.trim() || !lessonBody.trim()) { setAdminNotice(t("noTitle")); return; }
    setAdminLoading(true); setAdminNotice("");
    const newCourse: Course = {
      id: `custom-${Date.now()}`, subject: "custom", title: courseTitle.trim(), subtitle: courseSubtitle.trim() || "Admin-created learning content",
      lessonCount: "1 lesson", progress: 0, color: "bg-violet-100 text-violet-700", icon: "book", topic: lessonTitle.trim(),
      explanation: lessonBody.trim(), points: keyPoints.split("\n").map((item) => item.trim()).filter(Boolean).slice(0, 8),
    };
    try {
      const response = await fetch("/api/admin/courses", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ course: newCourse }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not publish this course.");
      setCustomCourses((current) => [data.course ?? newCourse, ...current.filter((course) => course.id !== newCourse.id)]);
      setCourseTitle(""); setCourseSubtitle(""); setLessonTitle(""); setLessonBody(""); setKeyPoints(""); setAdminNotice("Course published to the shared student library.");
      window.dispatchEvent(new Event("edubridge:refresh-analytics"));
    } catch (error) { setAdminNotice(error instanceof Error ? error.message : "Could not publish this course."); }
    finally { setAdminLoading(false); }
  }

  async function deleteAdminCourse(id: string) {
    try {
      const response = await fetch("/api/admin/courses", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not delete this course.");
      setCustomCourses((current) => current.filter((course) => course.id !== id));
      window.dispatchEvent(new Event("edubridge:refresh-analytics"));
    } catch (error) { setAdminNotice(error instanceof Error ? error.message : "Could not delete this course."); }
  }

  const pageContent = () => {
    if (active === "AI Tutor") return null;

    if (active === "My Learning") return <LearningExperience
      courses={learningCourses}
      completedLessonIds={completedLessons}
      recentLessonIds={recentLessonIds}
      courseId={selectedCourseId}
      moduleId={selectedModuleId}
      lessonId={selectedLessonId}
      onOpenCourse={openLearningCourse}
      onOpenLesson={openLearningLesson}
      onToggleLesson={(lessonId, subject, complete) => void markLessonCompleted(lessonId, subject, complete)}
      onAskTutor={(subject) => navigate("AI Tutor", { subject: subject === "math" || subject === "science" || subject === "english" ? subject : "general" })}
    />;
    if (active === "Practice & Quizzes") return <div className="mx-auto max-w-[1000px] p-5 md:p-9"><PageHeading eyebrow={t("quizEyebrow")} title={t("quizTitle")} description={t("quizDescription")} /><p className="-mt-4 mb-5 text-xs text-slate-500">Each round selects 10 questions at random from a bank of 35 questions for the selected subject. Question sets rotate to reduce repeats.</p>{(!studentUser || !studentProfileComplete) && <div className="mb-5 rounded-xl border border-indigo-100 bg-indigo-50 p-3 text-xs text-indigo-800">Log in and complete your profile to save quiz attempts to your personal record. <Link href="/account" className="font-bold underline">Student account</Link></div>}<div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4"><label className="text-sm font-semibold text-slate-700" htmlFor="quiz-subject">{t("chooseSubject")}</label><select id="quiz-subject" value={quizSubject} onChange={(event) => changeQuizSubject(event.target.value as SubjectId)} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm outline-none focus:border-indigo-400"><option value="math">{t("math")}</option><option value="science">{t("science")}</option><option value="english">{t("english")}</option></select></div><div className="rounded-3xl border border-slate-200 bg-white p-5 md:p-8"><div className="mb-6 flex items-center justify-between"><div><h3 className="text-lg font-bold text-slate-900">{t(quizSubject)} {t("miniQuiz")}</h3><p className="mt-1 text-xs text-slate-500">{currentQuestions.length} {t("questions")}</p></div><span className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700">{Object.keys(answers).length}/{currentQuestions.length} {t("answered")}</span></div><div className="space-y-7">{currentQuestions.map((question, index) => <div key={question.id ?? `${language}-${quizSubject}-${index}`} className="border-b border-slate-100 pb-6 last:border-0"><p className="mb-4 font-semibold text-slate-900"><span className="mr-2 text-indigo-600">{index + 1}.</span>{question.question}</p><div className="grid gap-2 sm:grid-cols-2">{question.options.map((option, optionIndex) => { const chosen = answers[index] === optionIndex; const correct = quizSubmitted && question.answer === optionIndex; const wrong = quizSubmitted && chosen && !correct; return <button type="button" key={option} disabled={quizSubmitted} onClick={() => setAnswers((current) => ({ ...current, [index]: optionIndex }))} className={`rounded-xl border px-4 py-3 text-left text-sm transition ${correct ? "border-emerald-300 bg-emerald-50 text-emerald-800" : wrong ? "border-rose-300 bg-rose-50 text-rose-700" : chosen ? "border-indigo-400 bg-indigo-50 text-indigo-800" : "border-slate-200 hover:border-indigo-300 hover:bg-indigo-50"}`}>{option}</button>; })}</div>{quizSubmitted && <p className="mt-3 text-xs leading-5 text-slate-500">{question.explanation}</p>}</div>)}</div>{!quizSubmitted ? <button type="button" disabled={Object.keys(answers).length !== currentQuestions.length} onClick={() => void submitQuiz()} className="mt-2 w-full rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300">{t("submitAnswers")}</button> : <div className="mt-2 rounded-2xl bg-emerald-50 p-5"><div className="flex items-center gap-3"><Trophy className="text-emerald-700" size={25} /><div><p className="font-bold text-emerald-900">{t("score")} {quizScore} {t("outOf")} {currentQuestions.length}</p><p className="text-xs text-emerald-800">{quizScore === currentQuestions.length ? t("excellent") : t("goodEffort")}</p></div></div><button type="button" onClick={resetQuiz} className="mt-4 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800">{t("tryAgain")}</button></div>}</div></div>;

    if (active === "Achievements") {
      const badges = [
        { title: t("firstSteps"), detail: t("firstStepsDetail"), earned: completedLessons.length > 0, icon: BookOpen },
        { title: t("curious"), detail: t("curiousDetail"), earned: completedLessons.length >= 3, icon: Lightbulb },
        { title: t("quizExplorer"), detail: t("quizExplorerDetail"), earned: quizDone, icon: ClipboardList },
        { title: t("keepGoing"), detail: t("keepGoingDetail"), earned: false, icon: Flame },
      ];
      return <div className="mx-auto max-w-[1050px] p-5 md:p-9"><PageHeading eyebrow={t("celebrate")} title={t("achievementsTitle")} description={t("achievementText")} /><div className="mb-6 rounded-3xl bg-indigo-700 p-7 text-white"><div className="flex items-center gap-4"><div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15"><Trophy size={29} /></div><div><p className="text-3xl font-extrabold">{badges.filter((badge) => badge.earned).length} / {badges.length}</p><p className="text-sm text-indigo-100">{t("milestones")}</p></div></div></div><div className="grid gap-4 sm:grid-cols-2">{badges.map((badge) => { const Icon = badge.icon; return <div key={badge.title} className={`flex items-center gap-4 rounded-2xl border p-5 ${badge.earned ? "border-emerald-200 bg-emerald-50" : "border-slate-200 bg-white"}`}><div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${badge.earned ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-400"}`}>{badge.earned ? <Award size={23} /> : <Icon size={23} />}</div><div className="min-w-0 flex-1"><p className="font-bold text-slate-900">{badge.title}</p><p className="mt-1 text-xs text-slate-500">{badge.detail}</p></div>{badge.earned ? <CheckCircle2 className="text-emerald-600" size={20} /> : <LockKeyhole className="text-slate-300" size={18} />}</div>; })}</div><p className="mt-5 text-xs text-slate-400">{t("demoRules")}</p><StudentAchievementsPanel /></div>;
    }

    if (active === "Settings") return <div className="mx-auto max-w-[850px] p-5 md:p-9"><PageHeading eyebrow={t("makeYours")} title={t("settingsTitle")} description={t("settingsText")} /><div className="space-y-5"><section className="rounded-2xl border border-slate-200 bg-white p-6"><div className="flex items-center gap-3"><Languages className="text-indigo-600" size={22} /><div><h3 className="font-bold text-slate-900">{t("learningLanguage")}</h3><p className="mt-1 text-xs text-slate-500">{t("languageDescription")}</p></div></div><select value={language} onChange={(event) => setLanguage(event.target.value as Language)} className="mt-5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-400"><option value="English">English</option><option value="ಕನ್ನಡ">ಕನ್ನಡ</option><option value="हिन्दी">हिन्दी</option></select><p className="mt-3 text-xs text-emerald-700">{t("savedOnDevice")}</p></section><section className="rounded-2xl border border-slate-200 bg-white p-6"><div className="flex items-center gap-3"><Target className="text-emerald-600" size={22} /><div><h3 className="font-bold text-slate-900">{t("dailyStudyGoal")}</h3><p className="mt-1 text-xs text-slate-500">{t("goalDescription")}</p></div></div><select value={dailyGoal} onChange={(event) => setDailyGoal(event.target.value)} className="mt-5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-400"><option value="15">{t("minutes15")}</option><option value="30">{t("minutes30")}</option><option value="45">{t("minutes45")}</option><option value="60">{t("minutes60")}</option></select></section><section className="rounded-2xl border border-blue-200 bg-blue-50 p-5"><p className="font-bold text-blue-900">{t("customContentLanguage")}</p></section></div></div>;

    if (active === "Admin") {
      if (!adminAuthenticated) return <div className="mx-auto max-w-[600px] p-5 md:p-9"><Link href="/" className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-indigo-700 hover:text-indigo-900">← Student login / sign up</Link><PageHeading eyebrow={t("adminEyebrow")} title={t("adminSignIn")} description={t("adminDescription")} />{adminChecking && <div className="mb-4 rounded-xl bg-slate-100 p-3 text-sm text-slate-600">Checking administrator setup…</div>}{!adminChecking && !adminConfigured && <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 p-4"><div className="flex items-center gap-2 font-bold text-amber-900"><AlertCircle size={18}/> Administrator setup required</div><p className="mt-2 text-xs leading-6 text-amber-800">Add ADMIN_PASSWORD and ADMIN_SESSION_SECRET to the real file E:\edubridge-ai\.env.local (not .env.local.txt), then stop and restart the development server. Keep the values private.</p></div>}{adminError && <div className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{adminError}</div>}<form onSubmit={loginAdmin} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"><div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700"><ShieldCheck size={28} /></div><label htmlFor="admin-password" className="mb-2 block text-sm font-bold text-slate-800">{t("adminPassword")}</label><input id="admin-password" type="password" autoComplete="current-password" value={adminPassword} onChange={(event) => setAdminPassword(event.target.value)} placeholder={t("passwordPlaceholder")} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-400" /><p className="mt-2 text-xs leading-5 text-slate-400">{t("adminPasswordHint")}</p>{adminError && <p className="mt-4 flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-xs leading-5 text-rose-700"><AlertCircle size={16} className="shrink-0" />{adminError}</p>}<button type="submit" disabled={adminLoading || !adminPassword || !adminConfigured || adminChecking} className="mt-5 w-full rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white hover:bg-indigo-700 disabled:bg-slate-300">{adminLoading ? t("signingIn") : t("signIn")}</button></form></div>;
      return <div className="mx-auto max-w-[1100px] p-5 md:p-9"><div className="mb-7 flex flex-wrap items-start justify-between gap-4"><PageHeading eyebrow={t("adminEyebrow")} title={t("adminTitle")} description={t("adminWelcomeText")} /><button type="button" onClick={logoutAdmin} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"><LogOut size={16} /> {t("logout")}</button></div><AdminHealthPanel />
      <AdminAnalyticsPanel /><div className="mb-6 grid gap-4 sm:grid-cols-2"><div className="rounded-2xl border border-slate-200 bg-white p-5"><BookOpen className="mb-3 text-indigo-600"/><p className="text-2xl font-extrabold">{allCourses.length}</p><p className="text-xs text-slate-500">{t("totalSubjects")}</p></div><div className="rounded-2xl border border-slate-200 bg-white p-5"><Plus className="mb-3 text-violet-600"/><p className="text-2xl font-extrabold">{customCourses.length}</p><p className="text-xs text-slate-500">{t("customSubjects")}</p></div></div><div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]"><form onSubmit={addAdminCourse} className="rounded-3xl border border-slate-200 bg-white p-6"><div className="mb-5 flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700"><Plus size={22}/></div><div><h3 className="font-bold text-slate-900">{t("addCourse")}</h3><p className="text-xs text-slate-400">{t("adminSession")}</p></div></div><label className="mb-2 block text-xs font-semibold text-slate-600">{t("courseTitle")}</label><input value={courseTitle} onChange={(e) => setCourseTitle(e.target.value)} className="mb-4 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-indigo-400" maxLength={80}/><label className="mb-2 block text-xs font-semibold text-slate-600">{t("courseSubtitle")}</label><input value={courseSubtitle} onChange={(e) => setCourseSubtitle(e.target.value)} className="mb-4 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-indigo-400" maxLength={120}/><label className="mb-2 block text-xs font-semibold text-slate-600">{t("lessonTitle")}</label><input value={lessonTitle} onChange={(e) => setLessonTitle(e.target.value)} className="mb-4 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-indigo-400" maxLength={100}/><label className="mb-2 block text-xs font-semibold text-slate-600">{t("lessonBody")}</label><textarea value={lessonBody} onChange={(e) => setLessonBody(e.target.value)} rows={5} className="mb-4 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-indigo-400" maxLength={5000}/><label className="mb-2 block text-xs font-semibold text-slate-600">{t("keyPoints")}</label><textarea value={keyPoints} onChange={(e) => setKeyPoints(e.target.value)} rows={3} className="mb-4 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-indigo-400" maxLength={1200}/>{adminNotice && <p className="mb-3 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">{adminNotice}</p>}<button type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white hover:bg-indigo-700"><Save size={16}/> {t("addAndPublish")}</button></form><div className="space-y-5"><div className="rounded-3xl border border-slate-200 bg-white p-6"><h3 className="mb-4 font-bold text-slate-900">{t("yourContent")}</h3>{customCourses.length === 0 ? <p className="text-sm text-slate-400">{t("noCustom")}</p> : <div className="space-y-3">{customCourses.map((course) => <div key={course.id} className="flex items-start gap-3 rounded-xl border border-slate-100 p-3"><div className="min-w-0 flex-1"><p className="font-semibold text-slate-800">{course.title}</p><p className="mt-1 text-xs text-slate-500">{course.topic}</p></div><button type="button" onClick={() => deleteAdminCourse(course.id)} className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"><Trash2 size={14}/> {t("delete")}</button></div>)}</div>}</div><div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-5"><div className="flex items-center gap-2 text-indigo-900"><AlertCircle size={18}/><p className="font-bold">{t("localOnlyTitle")}</p></div><p className="mt-2 text-xs leading-6 text-indigo-800">{t("localOnlyText")}</p></div><div className="rounded-2xl border border-slate-200 bg-white p-5"><h3 className="mb-2 font-bold text-slate-900">{t("studentFlow")}</h3><p className="text-xs leading-6 text-slate-600">{t("workflowStudent")}</p><h3 className="mb-2 mt-5 font-bold text-slate-900">{t("adminFlow")}</h3><p className="text-xs leading-6 text-slate-600">{t("workflowAdmin")}</p></div></div></div></div>;
    }

    // Overview
    return <OverviewDashboard
      courses={learningCourses}
      completedLessonIds={completedLessons}
      recentLessonIds={recentLessonIds}
      onSelectCourse={openLearningCourse}
      onSelectLesson={openLearningLesson}
      onOpenTutor={() => navigate("AI Tutor")}
      onOpenQuizzes={() => navigate("Practice & Quizzes")}
    />;
  };

  // Never show the learner workspace until Firebase has restored a valid
  // student session and the required learner profile is complete.
  if (!adminEntry && authChecking) {
    return <main className="flex min-h-screen items-center justify-center bg-transparent p-6 text-sm text-slate-500"><div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm"><LoaderCircle className="animate-spin text-indigo-600" size={20} /> Checking your sign-in…</div></main>;
  }
  if (!adminEntry && (!studentUser || !studentProfileComplete)) {
    return <StudentAccountPanel />;
  }

  return <main className="min-h-screen bg-transparent text-slate-800"><div className="mx-auto flex min-h-screen max-w-[1600px]"><aside className="hidden w-[250px] shrink-0 flex-col border-r border-slate-200 bg-white px-5 py-7 lg:flex"><div className="mb-12 flex items-center gap-3 px-2"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-white"><GraduationCap size={25}/></div><div><h1 className="text-lg font-extrabold tracking-tight">{t("brand")}</h1><p className="text-[11px] text-slate-400">{t("tagline")}</p></div></div><p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">{t("learningSpace")}</p><nav className="space-y-1">{navItems.map((item) => {const Icon=item.icon;return <button type="button" key={item.id} onClick={() => navigate(item.id)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${active===item.id?"bg-indigo-50 text-indigo-700":"text-slate-500 hover:bg-slate-50 hover:text-slate-900"}`}><Icon size={19}/>{t(item.key)}{item.id==="AI Tutor"&&<span className="ml-auto rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-bold text-emerald-700">AI</span>}</button>;})}</nav><div className="mt-auto rounded-2xl bg-indigo-600 p-4 text-white"><div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white/15"><Sparkles size={19}/></div><p className="text-sm font-bold">{language==="English"?"Every learner matters.":language==="ಕನ್ನಡ"?"ಪ್ರತಿಯೊಬ್ಬ ವಿದ್ಯಾರ್ಥಿಯೂ ಮುಖ್ಯ.":"हर विद्यार्थी महत्वपूर्ण है।"}</p><p className="mt-1 text-xs leading-5 text-indigo-100">{t("tagline")}</p><div className="mt-4 flex items-center gap-2 text-xs font-semibold"><Globe2 size={14}/> {t("footer2")}</div></div></aside><section className="min-w-0 flex-1"><header className="sticky top-0 z-20 flex h-[76px] items-center justify-between gap-2 border-b border-slate-200 bg-white/95 px-3 backdrop-blur sm:px-5 md:px-6"><div className="flex shrink-0 items-center gap-2 sm:gap-3"><button type="button" className="rounded-lg p-2 hover:bg-slate-100 lg:hidden" onClick={() => setMobileMenu((open) => !open)} aria-label="Toggle menu">{mobileMenu?<X size={22}/>:<Menu size={22}/>}</button><div className="hidden sm:block"><p className="text-xs text-slate-400">{active==="Admin"?t("admin"):t("studentWorkspace")}</p><p className="text-sm font-bold">{active==="Admin"?t("adminTitle"):t(navItems.find((item)=>item.id===active)?.key??"overview")}</p></div></div><div className="flex min-w-0 flex-1 items-center justify-end gap-2 sm:justify-center sm:gap-3"><GlobalSearch courses={learningCourses} onSelect={(destination: SearchDestination) => { if (destination.lessonId && destination.courseId && destination.moduleId) openLearningLesson(destination.courseId, destination.moduleId, destination.lessonId); else if (destination.courseId) openLearningCourse(destination.courseId, destination.moduleId); else navigate(destination.page); }} /><select value={language} onChange={(event)=>setLanguage(event.target.value as Language)} className="max-w-[90px] rounded-xl border border-slate-200 bg-white px-2 py-2 text-xs outline-none sm:max-w-[112px]" aria-label="Select language"><option value="English">English</option><option value="ಕನ್ನಡ">ಕನ್ನಡ</option><option value="हिन्दी">हिन्दी</option></select><button type="button" onClick={()=>navigate("Admin")} className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-2 text-xs font-bold sm:px-3 ${active==="Admin"?"border-indigo-200 bg-indigo-50 text-indigo-700":"border-slate-200 text-slate-600 hover:bg-slate-50"}`}><ShieldCheck size={15}/><span className="hidden xs:inline">{t("admin")}</span></button><Link href="/account" title="Student account" aria-label="Student account" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-2.5 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 sm:px-3"><UserRound size={15}/><span className="hidden lg:inline">{studentUser ? "My account" : "Login / Register"}</span></Link></div></header>{active !== "Admin" && <AppNavigation page={active} course={learningCourse} module={selectedLearningModule} lesson={selectedLearningLesson} onBack={goBack} onNavigate={(page) => navigate(page)} onOpenCourse={(courseId) => openLearningCourse(courseId)} onOpenModule={(courseId, moduleId) => openLearningCourse(courseId, moduleId)} />}{syncWarning && <div role="alert" className="mx-4 mt-3 flex items-start justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900 md:mx-9"><span>{syncWarning}</span><button type="button" onClick={() => setSyncWarning("")} className="shrink-0 font-bold underline">Dismiss</button></div>}{mobileMenu&&<div className="absolute left-0 right-0 z-30 border-b border-slate-200 bg-white p-4 shadow-lg lg:hidden">{navItems.map((item)=>{const Icon=item.icon;return <button type="button" key={item.id} onClick={()=>navigate(item.id)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm ${active===item.id?"bg-indigo-50 text-indigo-700":"hover:bg-slate-50"}`}><Icon size={18}/>{t(item.key)}</button>;})}<button type="button" onClick={()=>navigate("Admin")} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm"><ShieldCheck size={18}/>{t("admin")}</button></div>}<div key={active} className="edubridge-page-enter">{pageContent()}</div><div className={active === "AI Tutor" ? "block" : "hidden"}><AITutorPanel language={language} studentUser={studentUser} profileComplete={studentProfileComplete} subject={tutorSubject} onSubjectChange={setTutorSubject} /></div></section></div></main>;
}

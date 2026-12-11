import "server-only";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

function getServiceAccount() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (!raw) throw new Error("Firebase server credentials are not configured. Add FIREBASE_SERVICE_ACCOUNT_KEY in the hosting environment.");

  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    throw new Error("FIREBASE_SERVICE_ACCOUNT_KEY must contain the full service-account JSON.");
  }

  if (typeof parsed.project_id !== "string" || typeof parsed.client_email !== "string" || typeof parsed.private_key !== "string") {
    throw new Error("The Firebase service-account JSON is missing project_id, client_email, or private_key.");
  }

  return {
    projectId: parsed.project_id,
    clientEmail: parsed.client_email,
    privateKey: parsed.private_key.replace(/\\n/g, "\n"),
  };
}

export function getFirebaseAdmin() {
  const serviceAccount = getServiceAccount();
  const app = getApps().find((item) => item.name === "edubridge-admin") ?? initializeApp(
    { credential: cert(serviceAccount as Parameters<typeof cert>[0]), projectId: String(serviceAccount.projectId) },
    "edubridge-admin",
  );

  return {
    auth: getAuth(app),
    db: getFirestore(app),
  };
}

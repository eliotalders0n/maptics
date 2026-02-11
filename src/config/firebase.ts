import { initializeApp } from "firebase/app";
import { getAuth, connectAuthEmulator, type Auth } from "firebase/auth";
import {
  getFunctions,
  connectFunctionsEmulator,
  type Functions,
} from "firebase/functions";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyCQCT8sJg_8dx4tYl3OjFyTTCcBTzlzGXw",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "maptics-121a8.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "maptics-121a8",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "maptics-121a8.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "414758845376",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:414758845376:web:66de18722e000114906625",
};

export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey);

let auth: Auth | null = null;
let functions: Functions | null = null;

if (isFirebaseConfigured) {
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  functions = getFunctions(app);

  if (import.meta.env.VITE_NODE_ENV === "development") {
    console.log("Connecting to Firebase emulators");
    connectAuthEmulator(auth, "http://localhost:9099");
    connectFunctionsEmulator(functions, "localhost", 5001);
  }
} else {
  console.warn(
    "Firebase is not configured. Add VITE_FIREBASE_* vars to .env to enable auth."
  );
}

export { auth, functions };

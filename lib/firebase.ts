// lib/firebase.ts
// ─────────────────────────────────────────────────────────────────────────────
//  Replace the values below with your own Firebase project credentials.
//  Firebase Console → Project Settings → Your apps → Web app → Config
// ─────────────────────────────────────────────────────────────────────────────

import { getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBsIg4CSRkVH1AJNh_FkuPjW3kjNiwjHWs",
  authDomain: "workhive-4d904.firebaseapp.com",
  projectId: "workhive-4d904",
  storageBucket: "workhive-4d904.firebasestorage.app",
  messagingSenderId: "774193584165",
  appId: "1:774193584165:web:01ac748a678051e41787cc",
};

const app =
  getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;

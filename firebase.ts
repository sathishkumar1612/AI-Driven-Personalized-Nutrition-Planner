import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDbrIJOo0kSdw8pEMkvEJq8m88FQ6AN6Y8",
  authDomain: "ai-driven-nutrition-plan-d78e0.firebaseapp.com",
  projectId: "ai-driven-nutrition-plan-d78e0",
  storageBucket: "ai-driven-nutrition-plan-d78e0.firebasestorage.app",
  messagingSenderId: "81613368481",
  appId: "1:81613368481:web:7c3699ac99171f729414e0",
  measurementId: "G-KPRSLVWB1E"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;

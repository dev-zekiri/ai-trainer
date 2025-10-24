import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDVqZ3Xqh5P8u-AtXPTaYDgYIj2z69vJJs",
  authDomain: "ai-trainer-a5ba0.firebaseapp.com",
  projectId: "ai-trainer-a5ba0",
  storageBucket: "ai-trainer-a5ba0.firebasestorage.app",
  messagingSenderId: "884073538159",
  appId: "1:884073538159:web:271efcc2dcb9bcf8ffe39a",
  measurementId: "G-KR0RTV82ZZ"
};

// Initialize Firebase only if it hasn't been initialized yet
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);

export default app;

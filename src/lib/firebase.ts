
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCV_3tA4z-K8dD0b4sYjL9xWpQvRzG2eFk",
  authDomain: "wealthwise-v3.firebaseapp.com",
  projectId: "wealthwise-v3",
  storageBucket: "wealthwise-v3.appspot.com",
  messagingSenderId: "1085295484883",
  appId: "1:1085295484883:web:9b9f5f5a8a8e3e4c4b6b7e",
  measurementId: "G-9V372C6J7X"
};

// Initialize Firebase (Prevent double initialization in Next.js)
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Export the services so other files can use them
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);

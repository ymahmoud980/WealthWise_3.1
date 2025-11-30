
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
export const firebaseConfig = {
  apiKey: "AIzaSyD235oKmaCDNC9sv1BetoBCn-5CyaNmmxk",
  authDomain: "web-archive-harvester.firebaseapp.com",
  projectId: "web-archive-harvester",
  storageBucket: "web-archive-harvester.appspot.com",
  messagingSenderId: "536596374039",
  appId: "1:536596374039:web:ca213c8c6159457e123252"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

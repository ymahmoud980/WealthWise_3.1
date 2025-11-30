// src/firebase/config.ts
import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { GoogleAuthProvider } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyD235oKmaCDNC9sv1BetoBCn-5CyaNmmxk",
  authDomain: "web-archive-harvester.firebaseapp.com",
  projectId: "web-archive-harvester",
  storageBucket: "web-archive-harvester.appspot.com",
  messagingSenderId: "536596374039",
  appId: "1:536596374039:web:ca213c8c6159457e123252"
};

let app: FirebaseApp;
if (getApps().length === 0) {
    app = initializeApp(firebaseConfig);
} else {
    app = getApp();
}

export const firebaseApp = app;
export const googleProvider = new GoogleAuthProvider();

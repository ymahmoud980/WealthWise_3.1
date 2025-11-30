
// src/firebase/config.ts
import { initializeApp, getApps, getApp } from "firebase/app";

export const firebaseConfig = {
  apiKey: "AIzaSyD235oKmaCDNC9sv1BetoBCn-5CyaNmmxk",
  authDomain: "web-archive-harvester.firebaseapp.com",
  projectId: "web-archive-harvester",
  storageBucket: "web-archive-harvester.appspot.com",
  messagingSenderId: "536596374039",
  appId: "1:536596374039:web:ca213c8c6159457e123252"
};

export function getFirebaseApp() {
    return !getApps().length ? initializeApp(firebaseConfig) : getApp();
}

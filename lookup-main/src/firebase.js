import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDyenGc5G99cS_oHPMCDaxGstGO69tTNsI",
  authDomain: "lookup-6e2d1.firebaseapp.com",
  projectId: "lookup-6e2d1",
  storageBucket: "lookup-6e2d1.firebasestorage.app",
  messagingSenderId: "433613392747",
  appId: "1:433613392747:web:38daec1689483ddd571a2e",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

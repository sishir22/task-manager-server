import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBAyMK2CvLjJJmeKFnSEIbNrTttXfi-Mks",
  authDomain: "task-manager-840d8.firebaseapp.com",
  projectId: "task-manager-840d8",
  storageBucket: "task-manager-840d8.firebasestorage.app",
  messagingSenderId: "518240744707",
  appId: "1:518240744707:web:dacade893dbfa1c2cbe536"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();
export const db = getFirestore(app);
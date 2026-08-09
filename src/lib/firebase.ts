import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
  projectId: "avian-glass-9t8c4",
  appId: "1:966933864122:web:ae2c9a5bef0217df832c83",
  apiKey: "AIzaSyCaN4aCzQDep-0s-PYDyEmRU4mgBGAXkLI",
  authDomain: "avian-glass-9t8c4.firebaseapp.com",
  storageBucket: "avian-glass-9t8c4.firebasestorage.app",
  messagingSenderId: "966933864122",
  measurementId: "",
  firestoreDatabaseId: "ai-studio-restockradar-ee7f5e72-209b-4d4e-b42c-c30d0331c370"
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

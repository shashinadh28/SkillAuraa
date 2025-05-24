import { initializeApp, getApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAuth } from 'firebase/auth';

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAXUX0KyBdz5JVbOGMjsc92ICIsoZTPL6c",
  authDomain: "moonglade-technologies.firebaseapp.com",
  projectId: "moonglade-technologies",
  storageBucket: "moonglade-technologies.firebasestorage.app",
  messagingSenderId: "229705212083",
  appId: "1:229705212083:web:ff83e89ec0be13f77b50c6",
  measurementId: "G-5BZS6NRQL3"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const storage = getStorage(app);
const auth = getAuth(app);

export { app, db, storage, auth };
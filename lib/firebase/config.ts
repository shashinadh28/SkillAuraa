import { initializeApp, getApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyAXUX0KyBdz5JVbOGMjsc92ICIsoZTPL6c",
  authDomain: "moonglade-technologies.firebaseapp.com",
  projectId: "moonglade-technologies",
  storageBucket: "moonglade-technologies.firebasestorage.app",
  messagingSenderId: "229705212083",
  appId: "1:229705212083:web:ff83e89ec0be13f77b50c6",
  measurementId: "G-5BZS6NRQL3"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
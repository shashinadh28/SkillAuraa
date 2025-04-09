const { initializeApp } = require('firebase/app');
const { getFirestore, setDoc, doc } = require('firebase/firestore');

// Your web app's Firebase configuration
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
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function addAdmin() {
  const adminData = {
    name: "admin", // The admin username
    password: "admin123", // The admin password (consider using a more secure one)
    email: "admin@moonglade.com",
    role: "admin",
    status: "approved",
    createdAt: new Date(),
    updatedAt: new Date()
  };

  try {
    // Create a unique document ID (you can modify this if needed)
    const adminId = "admin-" + Date.now();
    
    // Add admin to Firestore
    await setDoc(doc(db, "users", adminId), adminData);
    
    console.log("✅ Admin user created successfully!");
    console.log("Admin Name:", adminData.name);
    console.log("Admin Password:", adminData.password);
    console.log("Admin ID:", adminId);
  } catch (error) {
    console.error("❌ Error adding admin user:", error);
  }
}

// Run the function
addAdmin(); 
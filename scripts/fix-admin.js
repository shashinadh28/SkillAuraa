const { initializeApp } = require('firebase/app');
const { getFirestore, updateDoc, doc } = require('firebase/firestore');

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

async function fixAdmin() {
  try {
    // The ID of Siva's account from the previous script
    const adminId = "dguiVXaRabMQ9IRM8pyRqM6VKQG2";
    
    // Update the account to explicitly set the role to "admin"
    await updateDoc(doc(db, "users", adminId), {
      role: "admin",
      updatedAt: new Date()
    });
    
    console.log("✅ Admin account fixed successfully!");
    console.log("Admin ID:", adminId);
    console.log("Role set to: admin");
  } catch (error) {
    console.error("❌ Error fixing admin account:", error);
  }
}

// Run the function
fixAdmin(); 
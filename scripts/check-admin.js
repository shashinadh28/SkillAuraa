const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs, query, where } = require('firebase/firestore');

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

async function checkAdmins() {
  try {
    // Query Firestore for admin users
    const usersRef = collection(db, 'users');
    const q = query(
      usersRef, 
      where('role', '==', 'admin')
    );
    
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      console.log("❌ No admin users found in the database.");
      return;
    }
    
    console.log("✅ Found admin users:");
    querySnapshot.forEach((doc) => {
      const user = doc.data();
      console.log("------------------------------");
      console.log("User ID:", doc.id);
      console.log("Name:", user.name);
      console.log("Email:", user.email);
      console.log("Role:", user.role);
      console.log("Status:", user.status);
      // Don't log the password for security reasons
    });
  } catch (error) {
    console.error("❌ Error checking admin users:", error);
  }
}

// Run the function
checkAdmins(); 
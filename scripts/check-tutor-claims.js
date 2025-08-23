const admin = require('firebase-admin');
require('dotenv').config({ path: '.env.local' });

// Initialize Firebase Admin SDK
if (!admin.apps.length) {
  const serviceAccount = {
    type: "service_account",
    project_id: process.env.FIREBASE_PROJECT_ID,
    client_email: process.env.FIREBASE_CLIENT_EMAIL,
    private_key: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  };

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    projectId: process.env.FIREBASE_PROJECT_ID,
  });
}

const db = admin.firestore();

async function checkTutorUsers() {
  try {
    console.log('🔍 Checking tutor users in Firestore...');
    
    // Query Firestore for tutor users using Admin SDK
    const usersRef = db.collection('users');
    const querySnapshot = await usersRef.where('role', '==', 'tutor').get();
    
    if (querySnapshot.empty) {
      console.log("❌ No tutor users found in the database.");
      return;
    }
    
    console.log("✅ Found tutor users:");
    
    querySnapshot.docs.forEach((doc) => {
      const user = doc.data();
      console.log("------------------------------");
      console.log("User ID:", doc.id);
      console.log("Name:", user.name);
      console.log("Email:", user.email);
      console.log("Role:", user.role);
      console.log("Status:", user.status);
    });
    
    // Also check Firebase Auth custom claims for these users
    console.log("\n🔍 Checking Firebase Auth custom claims...");
    for (const doc of querySnapshot.docs) {
      try {
        const userRecord = await admin.auth().getUser(doc.id);
        console.log(`\nUser ${doc.id} custom claims:`, userRecord.customClaims || 'No custom claims');
      } catch (error) {
        console.log(`\nError getting custom claims for ${doc.id}:`, error.message);
      }
    }
    
    console.log("\n📝 IMPORTANT: To fix permission issues, you need to:");
    console.log("1. Go to Firebase Console > Authentication > Users");
    console.log("2. For each tutor user, set custom claims using the Admin SDK");
    console.log("3. Or use the API endpoint: POST /api/set-tutor-claim with { uid: 'user_id' }");
    console.log("\n🔧 The Firestore and Storage rules have been updated to support both:");
    console.log("   - request.auth.token.role == 'tutor'");
    console.log("   - request.auth.token.tutor == true");
    
  } catch (error) {
    console.error("❌ Error checking tutor users:", error);
  }
}

checkTutorUsers();
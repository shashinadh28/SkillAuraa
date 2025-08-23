const admin = require('firebase-admin');
const { initializeApp, cert } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const { getAuth } = require('firebase-admin/auth');

// Initialize Firebase Admin SDK
// Note: You need to set up your service account key
// Either set GOOGLE_APPLICATION_CREDENTIALS environment variable
// Or provide the service account key file path
try {
  admin.initializeApp({
    credential: admin.credential.applicationDefault(),
    projectId: 'moonglade-technologies'
  });
} catch (error) {
  console.log('Error initializing Firebase Admin:', error.message);
  console.log('\nTo fix this, you need to:');
  console.log('1. Go to Firebase Console > Project Settings > Service Accounts');
  console.log('2. Generate a new private key');
  console.log('3. Save the JSON file and set GOOGLE_APPLICATION_CREDENTIALS environment variable');
  console.log('4. Or place the file in this project and update the credential path');
  process.exit(1);
}

const db = getFirestore();
const auth = getAuth();

async function fixTutorClaims() {
  try {
    console.log('Fetching users with tutor role from Firestore...');
    
    // Get all users with role 'tutor' from Firestore
    const tutorsSnapshot = await db.collection('users')
      .where('role', '==', 'tutor')
      .get();
    
    if (tutorsSnapshot.empty) {
      console.log('No tutors found in Firestore.');
      return;
    }
    
    console.log(`Found ${tutorsSnapshot.size} tutor(s) in Firestore.`);
    
    for (const doc of tutorsSnapshot.docs) {
      const userData = doc.data();
      const userId = doc.id;
      
      console.log(`\nProcessing tutor: ${userData.name} (${userData.email})`);
      
      try {
        // Get current custom claims
        const userRecord = await auth.getUser(userId);
        const currentClaims = userRecord.customClaims || {};
        
        console.log('Current claims:', currentClaims);
        
        // Set both role and tutor claims for maximum compatibility
        const newClaims = {
          ...currentClaims,
          role: 'tutor',
          tutor: true
        };
        
        // Update custom claims
        await auth.setCustomUserClaims(userId, newClaims);
        console.log('✅ Updated claims:', newClaims);
        
      } catch (error) {
        console.error(`❌ Error updating claims for ${userData.email}:`, error.message);
      }
    }
    
    console.log('\n🎉 Tutor claims update completed!');
    console.log('\nNote: Users may need to sign out and sign back in for the new claims to take effect.');
    
  } catch (error) {
    console.error('Error fixing tutor claims:', error);
  }
}

// Run the function
fixTutorClaims().then(() => {
  process.exit(0);
}).catch((error) => {
  console.error('Script failed:', error);
  process.exit(1);
});
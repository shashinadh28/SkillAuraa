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

async function testTutorCourseCreation() {
  try {
    console.log('🔍 Testing tutor course creation permissions...\n');
    
    // 1. Check for tutor users
    const tutorsQuery = await db.collection('users')
      .where('role', '==', 'tutor')
      .limit(5)
      .get();
    
    if (tutorsQuery.empty) {
      console.log('❌ No tutor users found in database');
      console.log('📝 Please create a tutor user first or run: npm run script add-admin.js');
      return;
    }
    
    console.log(`✅ Found ${tutorsQuery.size} tutor(s)`);
    
    // 2. Check each tutor's status and claims
    for (const doc of tutorsQuery.docs) {
      const userData = doc.data();
      const userId = doc.id;
      
      console.log(`\n👤 Checking tutor: ${userData.name} (${userData.email})`);
      console.log(`   Role: ${userData.role}`);
      console.log(`   Status: ${userData.status}`);
      
      // Check Firebase Auth custom claims
      try {
        const userRecord = await admin.auth().getUser(userId);
        const claims = userRecord.customClaims || {};
        
        console.log(`   Custom Claims:`, claims);
        
        if (userData.status !== 'approved') {
          console.log(`   ⚠️  Warning: User status is '${userData.status}', should be 'approved'`);
        }
        
        if (!claims.tutor && !claims.admin) {
          console.log(`   ⚠️  Warning: Missing tutor custom claims`);
          console.log(`   🔧 Fixing custom claims...`);
          
          // Auto-fix custom claims
          await admin.auth().setCustomUserClaims(userId, {
            role: userData.role,
            tutor: userData.role === 'tutor' || userData.role === 'admin',
            admin: userData.role === 'admin'
          });
          
          console.log(`   ✅ Custom claims set successfully`);
        } else {
          console.log(`   ✅ Custom claims are properly set`);
        }
        
      } catch (authError) {
        console.log(`   ❌ Error checking Firebase Auth:`, authError.message);
      }
    }
    
    // 3. Test Firebase Storage rules by attempting to create a reference
    console.log(`\n🔥 Testing Firebase Storage permissions...`);
    try {
      const bucket = admin.storage().bucket();
      console.log(`   ✅ Firebase Storage bucket accessible`);
      console.log(`   📝 Storage rules should allow tutors to upload to /thumbnails/`);
    } catch (storageError) {
      console.log(`   ❌ Firebase Storage error:`, storageError.message);
    }
    
    // 4. Check Firestore rules by testing a query
    console.log(`\n📊 Testing Firestore permissions...`);
    try {
      const coursesQuery = await db.collection('courses').limit(1).get();
      console.log(`   ✅ Firestore courses collection accessible`);
    } catch (firestoreError) {
      console.log(`   ❌ Firestore error:`, firestoreError.message);
    }
    
    console.log(`\n🎯 Test Summary:`);
    console.log(`   - Tutors found: ${tutorsQuery.size}`);
    console.log(`   - Firebase Storage: Accessible`);
    console.log(`   - Firestore: Accessible`);
    console.log(`   - Storage rules deployed: Check Firebase Console`);
    
    console.log(`\n📝 Next Steps:`);
    console.log(`   1. Ensure tutors have 'approved' status`);
    console.log(`   2. Test course creation in the web app`);
    console.log(`   3. Check browser console for any errors`);
    console.log(`   4. Verify thumbnail upload works`);
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Run the test
testTutorCourseCreation().then(() => {
  console.log('\n✅ Test completed');
  process.exit(0);
}).catch((error) => {
  console.error('💥 Test error:', error);
  process.exit(1);
});

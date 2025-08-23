// Test script to verify Bunny.net connection
// Run with: node scripts/test-bunny-connection.js

require('dotenv').config({ path: '.env.local' });

const BUNNY_API_KEY = process.env.BUNNY_API_KEY;
const BUNNY_VIDEO_LIBRARY_ID = process.env.BUNNY_VIDEO_LIBRARY_ID;
const BUNNY_CDN_HOSTNAME = process.env.BUNNY_CDN_HOSTNAME;

console.log('🐰 Testing Bunny.net Connection...\n');

// Check environment variables
console.log('📋 Checking Environment Variables:');
console.log('BUNNY_API_KEY:', BUNNY_API_KEY ? '✅ Set' : '❌ Missing');
console.log('BUNNY_VIDEO_LIBRARY_ID:', BUNNY_VIDEO_LIBRARY_ID ? '✅ Set' : '❌ Missing');
console.log('BUNNY_CDN_HOSTNAME:', BUNNY_CDN_HOSTNAME ? '✅ Set' : '❌ Missing');

if (!BUNNY_API_KEY || !BUNNY_VIDEO_LIBRARY_ID || !BUNNY_CDN_HOSTNAME) {
  console.log('\n❌ Missing required environment variables!');
  console.log('Please check your .env.local file and ensure all Bunny.net variables are set.');
  process.exit(1);
}

// Test API connection
async function testApiConnection() {
  try {
    console.log('\n🔍 Testing API Connection...');
    
    const response = await fetch(`https://video.bunnycdn.com/library/${BUNNY_VIDEO_LIBRARY_ID}`, {
      headers: {
        'AccessKey': BUNNY_API_KEY,
      },
    });

    if (response.ok) {
      const data = await response.json();
      console.log('✅ API Connection successful!');
      console.log('📚 Library Name:', data.Name || 'Unknown');
      console.log('🌍 Region:', data.Region || 'Unknown');
      console.log('📊 Video Count:', data.VideoCount || 0);
    } else {
      console.log('❌ API Connection failed!');
      console.log('Status:', response.status);
      console.log('Error:', await response.text());
    }
  } catch (error) {
    console.log('❌ API Connection error:', error.message);
  }
}

// Test CDN hostname
async function testCdnHostname() {
  try {
    console.log('\n🌐 Testing CDN Hostname...');
    
    const response = await fetch(`https://${BUNNY_CDN_HOSTNAME}/`, {
      method: 'HEAD'
    });

    if (response.status === 200 || response.status === 404) {
      console.log('✅ CDN Hostname is reachable!');
    } else {
      console.log('⚠️  CDN Hostname returned unexpected status:', response.status);
    }
  } catch (error) {
    console.log('❌ CDN Hostname test failed:', error.message);
  }
}

// Run tests
async function runTests() {
  await testApiConnection();
  await testCdnHostname();
  
  console.log('\n🎯 Next Steps:');
  console.log('1. If tests pass, start your dev server: npm run dev');
  console.log('2. Go to tutor dashboard and try uploading a video');
  console.log('3. Check video playback in student course view');
  console.log('\n📖 For detailed setup instructions, see BUNNY_SETUP_GUIDE.md');
}

runTests();

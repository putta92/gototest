const { initializeApp } = require('firebase/app');
const { getFirestore, collection, addDoc, serverTimestamp } = require('firebase/firestore');

// Your Firebase config - replace with your actual config
const firebaseConfig = {
  apiKey: "AIzaSyBXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function testAnalyticsIntegration() {
  try {
    console.log('🧪 Testing analytics integration...');
    
    // Test real exam view and completion events
    const examEvents = [
      {
        eventType: 'view',
        contentType: 'exam',
        contentId: 'real-exam-1',
        contentTitle: 'Science Demo Exam',
        userId: 'superuser-1',
        userEmail: 'super@example.com',
        userRole: 'superadmin',
        sessionId: 'session-1',
        timestamp: serverTimestamp()
      },
      {
        eventType: 'purchase',
        contentType: 'exam',
        contentId: 'real-exam-1',
        contentTitle: 'Science Demo Exam',
        userId: 'superuser-1',
        userEmail: 'super@example.com',
        userRole: 'superadmin',
        metadata: { price: 0 },
        sessionId: 'session-1',
        timestamp: serverTimestamp()
      },
      {
        eventType: 'view',
        contentType: 'exam',
        contentId: 'real-exam-2',
        contentTitle: 'Math Practice Test',
        userId: 'student-1',
        userEmail: 'student@example.com',
        userRole: 'student',
        sessionId: 'session-2',
        timestamp: serverTimestamp()
      },
      {
        eventType: 'click',
        contentType: 'video',
        contentId: 'video-1',
        contentTitle: 'Introduction to Physics',
        userId: 'student-1',
        userEmail: 'student@example.com',
        userRole: 'student',
        sessionId: 'session-2',
        timestamp: serverTimestamp()
      }
    ];
    
    // Record test events
    for (const event of examEvents) {
      const docRef = await addDoc(collection(db, 'analytics'), event);
      console.log(`✅ Event recorded: ${event.eventType} - ${event.contentTitle} (${event.userRole})`);
    }
    
    console.log('🎉 Analytics integration test completed!');
    console.log('📊 Now check your Analytics Dashboard - it should show real data!');
    console.log('🔍 Look for:');
    console.log('   - Total Views: 2');
    console.log('   - Total Purchases: 1');
    console.log('   - Views by Type: exam=2, video=0, pdf=0, bundle=0');
    console.log('   - Top Viewed Content: Science Demo Exam, Math Practice Test');
    
  } catch (error) {
    console.error('❌ Analytics integration test failed:', error);
  }
}

// Run the test
testAnalyticsIntegration();






















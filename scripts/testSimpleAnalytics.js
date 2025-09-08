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

async function testSimpleAnalytics() {
  try {
    console.log('🧪 Testing simple analytics service...');
    
    // Test events that should work without indexes
    const testEvents = [
      {
        eventType: 'view',
        contentType: 'exam',
        contentId: 'test-exam-1',
        contentTitle: 'Test Exam',
        userId: 'test-user-1',
        userEmail: 'test@example.com',
        userRole: 'student',
        sessionId: 'test-session-1',
        timestamp: serverTimestamp()
      },
      {
        eventType: 'click',
        contentType: 'video',
        contentId: 'test-video-1',
        contentTitle: 'Test Video',
        userId: 'test-user-1',
        userEmail: 'test@example.com',
        userRole: 'student',
        sessionId: 'test-session-1',
        timestamp: serverTimestamp()
      },
      {
        eventType: 'purchase',
        contentType: 'exam',
        contentId: 'test-exam-1',
        contentTitle: 'Test Exam',
        userId: 'test-user-1',
        userEmail: 'test@example.com',
        userRole: 'student',
        metadata: { price: 299 },
        sessionId: 'test-session-1',
        timestamp: serverTimestamp()
      },
      {
        eventType: 'registration',
        userId: 'test-user-1',
        userEmail: 'test@example.com',
        userRole: 'student',
        metadata: { displayName: 'Test User' },
        sessionId: 'test-session-1',
        timestamp: serverTimestamp()
      },
      {
        eventType: 'visit',
        sessionId: 'test-session-1',
        timestamp: serverTimestamp()
      }
    ];
    
    // Record test events
    for (const event of testEvents) {
      const docRef = await addDoc(collection(db, 'analytics'), event);
      console.log(`✅ Event recorded: ${event.eventType} - ${event.contentTitle || event.userEmail || 'visit'}`);
    }
    
    console.log('🎉 Simple analytics test completed successfully!');
    console.log('📊 Now check your Analytics Dashboard - it should show data without index errors!');
    
  } catch (error) {
    console.error('❌ Simple analytics test failed:', error);
  }
}

// Run the test
testSimpleAnalytics();






















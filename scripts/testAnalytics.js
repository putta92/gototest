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

async function testAnalytics() {
  try {
    console.log('🧪 Testing analytics event recording...');
    
    // Test event with user data
    const testEventWithUser = {
      eventType: 'view',
      contentType: 'exam',
      contentId: 'test-exam-1',
      contentTitle: 'Test Exam',
      userId: 'test-user-1',
      userEmail: 'test@example.com',
      userRole: 'student',
      sessionId: 'test-session-1',
      timestamp: serverTimestamp()
    };
    
    // Test event without user data
    const testEventWithoutUser = {
      eventType: 'visit',
      sessionId: 'test-session-2',
      timestamp: serverTimestamp()
    };
    
    // Record test events
    const docRef1 = await addDoc(collection(db, 'analytics'), testEventWithUser);
    console.log('✅ Event with user data recorded:', docRef1.id);
    
    const docRef2 = await addDoc(collection(db, 'analytics'), testEventWithoutUser);
    console.log('✅ Event without user data recorded:', docRef2.id);
    
    console.log('🎉 Analytics test completed successfully!');
    
  } catch (error) {
    console.error('❌ Analytics test failed:', error);
  }
}

// Run the test
testAnalytics();






















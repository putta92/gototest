const { initializeApp } = require('firebase/app');
const { getFirestore, collection, addDoc, serverTimestamp } = require('firebase/firestore');

// Your Firebase config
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

// Sample analytics data
const sampleAnalytics = [
  // View events
  {
    eventType: 'view',
    contentType: 'exam',
    contentId: 'exam-1',
    contentTitle: 'Science Demo Exam',
    userId: 'user-1',
    userEmail: 'student@example.com',
    userRole: 'student',
    sessionId: 'session-1',
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000) // 1 day ago
  },
  {
    eventType: 'view',
    contentType: 'video',
    contentId: 'video-1',
    contentTitle: 'Introduction to Physics',
    userId: 'user-2',
    userEmail: 'student2@example.com',
    userRole: 'student',
    sessionId: 'session-2',
    timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000) // 12 hours ago
  },
  {
    eventType: 'view',
    contentType: 'pdf',
    contentId: 'pdf-1',
    contentTitle: 'Mathematics Fundamentals',
    userId: 'user-3',
    userEmail: 'student3@example.com',
    userRole: 'student',
    sessionId: 'session-3',
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000) // 6 hours ago
  },
  {
    eventType: 'view',
    contentType: 'bundle',
    contentId: 'bundle-1',
    contentTitle: 'Complete Science Course',
    userId: 'user-1',
    userEmail: 'student@example.com',
    userRole: 'student',
    sessionId: 'session-1',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000) // 2 hours ago
  },

  // Click events
  {
    eventType: 'click',
    contentType: 'exam',
    contentId: 'exam-1',
    contentTitle: 'Science Demo Exam',
    userId: 'user-1',
    userEmail: 'student@example.com',
    userRole: 'student',
    sessionId: 'session-1',
    timestamp: new Date(Date.now() - 23 * 60 * 60 * 1000) // 23 hours ago
  },
  {
    eventType: 'click',
    contentType: 'video',
    contentId: 'video-1',
    contentTitle: 'Introduction to Physics',
    userId: 'user-2',
    userEmail: 'student2@example.com',
    userRole: 'student',
    sessionId: 'session-2',
    timestamp: new Date(Date.now() - 11 * 60 * 60 * 1000) // 11 hours ago
  },

  // Purchase events (assignments)
  {
    eventType: 'purchase',
    contentType: 'exam',
    contentId: 'exam-1',
    contentTitle: 'Science Demo Exam',
    userId: 'user-1',
    userEmail: 'student@example.com',
    userRole: 'student',
    metadata: { price: 299 },
    timestamp: new Date(Date.now() - 22 * 60 * 60 * 1000) // 22 hours ago
  },
  {
    eventType: 'purchase',
    contentType: 'bundle',
    contentId: 'bundle-1',
    contentTitle: 'Complete Science Course',
    userId: 'user-2',
    userEmail: 'student2@example.com',
    userRole: 'student',
    metadata: { price: 999 },
    timestamp: new Date(Date.now() - 10 * 60 * 60 * 1000) // 10 hours ago
  },
  {
    eventType: 'purchase',
    contentType: 'video',
    contentId: 'video-1',
    contentTitle: 'Introduction to Physics',
    userId: 'user-3',
    userEmail: 'student3@example.com',
    userRole: 'student',
    metadata: { price: 199 },
    timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000) // 5 hours ago
  },

  // Registration events
  {
    eventType: 'registration',
    userId: 'user-1',
    userEmail: 'student@example.com',
    userRole: 'student',
    metadata: { displayName: 'John Student' },
    timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // 7 days ago
  },
  {
    eventType: 'registration',
    userId: 'user-2',
    userEmail: 'student2@example.com',
    userRole: 'student',
    metadata: { displayName: 'Jane Student' },
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) // 3 days ago
  },
  {
    eventType: 'registration',
    userId: 'user-3',
    userEmail: 'student3@example.com',
    userRole: 'student',
    metadata: { displayName: 'Bob Student' },
    timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) // 1 day ago
  },

  // Visit events
  {
    eventType: 'visit',
    userId: 'user-1',
    userEmail: 'student@example.com',
    userRole: 'student',
    sessionId: 'session-1',
    timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000) // 1 hour ago
  },
  {
    eventType: 'visit',
    userId: 'user-2',
    userEmail: 'student2@example.com',
    userRole: 'student',
    sessionId: 'session-2',
    timestamp: new Date(Date.now() - 30 * 60 * 1000) // 30 minutes ago
  },
  {
    eventType: 'visit',
    sessionId: 'session-4',
    timestamp: new Date(Date.now() - 15 * 60 * 1000) // 15 minutes ago
  },

  // Online user events
  {
    eventType: 'online',
    userId: 'user-1',
    userEmail: 'student@example.com',
    userRole: 'student',
    timestamp: new Date(Date.now() - 5 * 60 * 1000) // 5 minutes ago
  },
  {
    eventType: 'online',
    userId: 'user-2',
    userEmail: 'student2@example.com',
    userRole: 'student',
    timestamp: new Date(Date.now() - 2 * 60 * 1000) // 2 minutes ago
  }
];

async function populateAnalytics() {
  try {
    console.log('Starting to populate analytics data...');
    
    for (const analyticsEvent of sampleAnalytics) {
      await addDoc(collection(db, 'analytics'), {
        ...analyticsEvent,
        timestamp: serverTimestamp()
      });
      console.log(`Added analytics event: ${analyticsEvent.eventType} - ${analyticsEvent.contentTitle || analyticsEvent.userEmail}`);
    }
    
    console.log('✅ Analytics data populated successfully!');
  } catch (error) {
    console.error('❌ Error populating analytics data:', error);
  }
}

// Run the script
populateAnalytics();






















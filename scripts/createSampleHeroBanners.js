const { initializeApp } = require('firebase/app');
const { getFirestore, collection, addDoc, serverTimestamp } = require('firebase/firestore');

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBrJJU1hzw4CcqzUGmVJnJ3m8J88qwH8hI",
  authDomain: "gotoexam-2f78b.firebaseapp.com",
  projectId: "gotoexam-2f78b",
  storageBucket: "gotoexam-2f78b.firebasestorage.app",
  messagingSenderId: "52127258994",
  appId: "1:52127258994:web:26bec2c90a0948432da5eb",
  measurementId: "G-4W585WMD52"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const sampleBanners = [
  {
    title: 'Welcome to GotoTest',
    subtitle: 'Your ultimate learning platform for exams and courses',
    imageUrl: 'https://images.pexels.com/photos/1181467/pexels-photo-1181467.jpeg?auto=compress&cs=tinysrgb&w=1200',
    linkUrl: '/exams',
    buttonText: 'Start Learning',
    backgroundColor: 'rgba(37, 99, 235, 0.7)',
    textColor: '#FFFFFF',
    isActive: true,
    order: 1,
    createdBy: 'admin',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  },
  {
    title: 'Premium Courses Available',
    subtitle: 'Unlock exclusive content and advanced features',
    imageUrl: 'https://images.pexels.com/photos/1181244/pexels-photo-1181244.jpeg?auto=compress&cs=tinysrgb&w=1200',
    linkUrl: '/premium',
    buttonText: 'Upgrade Now',
    backgroundColor: 'rgba(245, 158, 11, 0.7)',
    textColor: '#FFFFFF',
    isActive: true,
    order: 2,
    createdBy: 'admin',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  },
  {
    title: 'Practice Mock Tests',
    subtitle: 'Test your knowledge with our comprehensive mock exams',
    imageUrl: 'https://images.pexels.com/photos/1181472/pexels-photo-1181472.jpeg?auto=compress&cs=tinysrgb&w=1200',
    linkUrl: '/mock-tests',
    buttonText: 'Take Test',
    backgroundColor: 'rgba(139, 92, 246, 0.7)',
    textColor: '#FFFFFF',
    isActive: true,
    order: 3,
    createdBy: 'admin',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  },
];

async function createSampleHeroBanners() {
  try {
    console.log('Creating sample hero banners...');
    
    for (const bannerData of sampleBanners) {
      try {
        const docRef = await addDoc(collection(db, 'heroBanners'), bannerData);
        console.log(`✅ Created banner: ${bannerData.title} with ID: ${docRef.id}`);
      } catch (error) {
        console.log(`❌ Failed to create banner: ${bannerData.title}`, error.message);
      }
    }
    
    console.log('Sample hero banners creation completed!');
  } catch (error) {
    console.error('Error creating sample hero banners:', error);
  }
}

// Run the script
createSampleHeroBanners();

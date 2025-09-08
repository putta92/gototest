const { initializeApp } = require('firebase/app');
const { getFirestore, collection, addDoc, getDocs, query, where } = require('firebase/firestore');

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

const DEFAULT_SUBJECTS = [
  { name: 'English', icon: '📚', color: '#8B5CF6', description: 'English language and literature' },
  { name: 'Mathematics', icon: '🔢', color: '#EF4444', description: 'Mathematical concepts and problem solving' },
  { name: 'History', icon: '🏛️', color: '#DC2626', description: 'Historical events and civilizations' },
  { name: 'Science', icon: '🔬', color: '#10B981', description: 'Scientific knowledge and experiments' },
  { name: 'Geography', icon: '🌍', color: '#059669', description: 'World geography and cultures' },
  { name: 'Physics', icon: '⚡', color: '#7C3AED', description: 'Physical sciences and mechanics' },
  { name: 'Chemistry', icon: '🧪', color: '#F59E0B', description: 'Chemical reactions and compounds' },
  { name: 'Biology', icon: '🧬', color: '#10B981', description: 'Life sciences and organisms' },
  { name: 'Computer Science', icon: '💻', color: '#3B82F6', description: 'Programming and software development' },
  { name: 'Economics', icon: '💰', color: '#F59E0B', description: 'Economic principles and finance' },
  { name: 'Literature', icon: '📖', color: '#8B5CF6', description: 'Literary works and analysis' },
  { name: 'Art', icon: '🎨', color: '#EC4899', description: 'Creative arts and design' },
  { name: 'Music', icon: '🎵', color: '#8B5CF6', description: 'Musical theory and performance' },
  { name: 'Physical Education', icon: '⚽', color: '#059669', description: 'Sports and physical fitness' },
  { name: 'Psychology', icon: '🧠', color: '#7C3AED', description: 'Human behavior and mental processes' },
];

async function initializeSubjectCategories() {
  try {
    console.log('Checking for existing subject categories...');
    
    // Check if categories already exist
    const categoriesRef = collection(db, 'subjectCategories');
    const querySnapshot = await getDocs(categoriesRef);
    
    // Filter active categories
    const activeCategories = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      if (data.isActive !== false) {
        activeCategories.push(doc);
      }
    });
    
    if (activeCategories.length > 0) {
      console.log(`Found ${activeCategories.length} existing categories. Skipping initialization.`);
      return;
    }
    
    console.log('No existing categories found. Creating default subject categories...');
    
    // Create default categories
    for (const subject of DEFAULT_SUBJECTS) {
      const categoryData = {
        name: subject.name,
        description: subject.description,
        icon: subject.icon,
        color: subject.color,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      console.log(`Creating category: ${subject.name}`);
      const docRef = await addDoc(collection(db, 'subjectCategories'), categoryData);
      console.log(`Created category with ID: ${docRef.id}`);
    }
    
    console.log('✅ All default subject categories created successfully!');
  } catch (error) {
    console.error('❌ Error initializing subject categories:', error);
  }
}

// Run the initialization
initializeSubjectCategories()
  .then(() => {
    console.log('Initialization complete');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Initialization failed:', error);
    process.exit(1);
  });

const { initializeApp } = require('firebase/app');
const { getFirestore, doc, getDoc, updateDoc } = require('firebase/firestore');

// Your Firebase config
const firebaseConfig = {
  // Add your Firebase config here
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

async function checkAndFixUserRole(userId) {
  try {
    console.log('🔍 Checking user role for:', userId);
    
    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);
    
    if (!userDoc.exists()) {
      console.log('❌ User document does not exist');
      return;
    }
    
    const userData = userDoc.data();
    console.log('📋 Current user data:', userData);
    console.log('👤 Current role:', userData.role);
    
    // Check if role needs to be updated
    const validRoles = ['admin', 'Admin', 'superadmin', 'Superadmin', 'teacher', 'Teacher'];
    const currentRole = userData.role;
    
    if (!validRoles.includes(currentRole)) {
      console.log('⚠️ User role is not valid for admin operations');
      console.log('🔄 Updating role to "admin"...');
      
      await updateDoc(userRef, {
        role: 'admin',
        updatedAt: new Date()
      });
      
      console.log('✅ User role updated to "admin"');
    } else {
      console.log('✅ User role is valid for admin operations');
    }
    
  } catch (error) {
    console.error('❌ Error checking/fixing user role:', error);
  }
}

// Usage: Replace 'USER_ID_HERE' with the actual user ID
// checkAndFixUserRole('USER_ID_HERE');

module.exports = { checkAndFixUserRole };







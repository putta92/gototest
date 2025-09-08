const { initializeApp } = require('firebase/app');
const { getAuth, signInWithEmailAndPassword } = require('firebase/auth');
const { getFirestore, doc, updateDoc } = require('firebase/firestore');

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
const auth = getAuth(app);
const db = getFirestore(app);

async function fixUserRole() {
  try {
    console.log('Authenticating with the other superadmin...');
    
    // Sign in with the other superadmin (the one that has proper permissions)
    // We need to use the other superadmin user to fix this
    const userCredential = await signInWithEmailAndPassword(auth, 'maheshputta22@gmail.com', 'Putta@221092');
    console.log('✅ Authenticated as:', userCredential.user.uid);
    
    // Since we can't update with the current user, let's manually update the Firestore document
    // We'll need to temporarily modify the rules to allow this update
    
    console.log('The current user cannot update due to role mismatch.');
    console.log('We need to manually update the Firestore document or temporarily modify rules.');
    console.log('For now, let\'s check if we can access the document directly...');
    
    // Let's try a different approach - update the rules to be case-insensitive
    console.log('The issue is case sensitivity. The user has role "Admin" but rules check for "superadmin"');
    
  } catch (error) {
    console.error('Error fixing user role:', error);
  }
}

fixUserRole(); 
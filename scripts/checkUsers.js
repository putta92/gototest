const { initializeApp } = require('firebase/app');
const { getAuth, signInWithEmailAndPassword } = require('firebase/auth');
const { getFirestore, collection, getDocs, doc, getDoc } = require('firebase/firestore');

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

async function checkUsers() {
  try {
    console.log('Authenticating with existing superadmin...');
    
    // Sign in with the existing superadmin
    const userCredential = await signInWithEmailAndPassword(auth, 'maheshputta22@gmail.com', 'Putta@221092');
    console.log('✅ Authenticated as:', userCredential.user.uid);
    
    console.log('Checking users in Firestore...');
    
    // Get all users
    const usersRef = collection(db, 'users');
    const querySnapshot = await getDocs(usersRef);
    
    console.log(`Found ${querySnapshot.size} users in Firestore:`);
    
    querySnapshot.forEach((doc) => {
      const userData = doc.data();
      console.log(`- UID: ${doc.id}`);
      console.log(`  Email: ${userData.email}`);
      console.log(`  Display Name: ${userData.displayName}`);
      console.log(`  Role: ${userData.role}`);
      console.log(`  Is Active: ${userData.isActive}`);
      console.log(`  Is Super Admin: ${userData.isSuperAdmin || false}`);
      console.log('---');
    });
    
    // Check specific user that's having login issues
    const problematicUser = 'oLsZihJq88dtLz4FuPIgnm4JkV83';
    console.log(`\nChecking if user ${problematicUser} exists in Firestore...`);
    
    const userDoc = await getDoc(doc(db, 'users', problematicUser));
    if (userDoc.exists()) {
      const userData = userDoc.data();
      console.log('✅ User exists in Firestore:');
      console.log(`  Email: ${userData.email}`);
      console.log(`  Role: ${userData.role}`);
      console.log(`  Is Active: ${userData.isActive}`);
    } else {
      console.log('❌ User does NOT exist in Firestore');
      console.log('This is why login is failing - the user exists in Firebase Auth but not in Firestore');
    }
    
  } catch (error) {
    console.error('Error checking users:', error);
  }
}

checkUsers(); 
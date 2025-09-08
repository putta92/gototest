const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs, doc, updateDoc } = require('firebase/firestore');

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

// Improved thumbnail generation function with better fonts and colors
function generateExamThumbnail(examData) {
  const colors = {
    primary: '#3B82F6',    // Blue
    secondary: '#1E40AF',  // Dark Blue
    accent: '#60A5FA',     // Light Blue
    text: '#FFFFFF'
  };

  const width = 300;
  const height = 200;
  
  // Truncate title if too long
  const truncatedTitle = examData.title.length > 25 ? 
    examData.title.substring(0, 22) + '...' : examData.title;
  
  // Truncate description if too long
  const truncatedDescription = examData.description && examData.description.length > 35 ? 
    examData.description.substring(0, 32) + '...' : examData.description;

  // Build premium/paid badge
  let badgeContent = '';
  if (examData.isPaid && examData.price) {
    badgeContent = `<rect x="220" y="15" width="65" height="25" rx="12" fill="#F59E0B"/>
                   <text x="252" y="30" text-anchor="middle" fill="white" font-size="12" font-weight="bold" font-family="Arial, sans-serif">₹${examData.price}</text>`;
  } else if (examData.isPremium) {
    badgeContent = `<rect x="230" y="15" width="55" height="25" rx="12" fill="#F59E0B"/>
                   <text x="257" y="30" text-anchor="middle" fill="white" font-size="12" font-weight="bold" font-family="Arial, sans-serif">PRO</text>`;
  }

  // Build meta info
  let metaInfo = '';
  const baseY = truncatedDescription ? 175 : 165;
  if (examData.duration) {
    metaInfo = `<text x="20" y="${baseY}" fill="${colors.text}" font-size="11" opacity="0.9" font-family="Arial, sans-serif">⏱️ ${examData.duration} min</text>`;
  }
  if (examData.difficulty) {
    metaInfo += `<text x="150" y="${baseY}" fill="${colors.text}" font-size="11" opacity="0.9" font-family="Arial, sans-serif">📊 ${examData.difficulty}</text>`;
  }

  const svg = `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="gradient-exam" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:${colors.primary};stop-opacity:1" />
          <stop offset="100%" style="stop-color:${colors.secondary};stop-opacity:1" />
        </linearGradient>
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="rgba(0,0,0,0.3)"/>
        </filter>
      </defs>
      
      <!-- Background -->
      <rect width="100%" height="100%" fill="url(#gradient-exam)" rx="12"/>
      
      <!-- Decorative pattern -->
      <circle cx="250" cy="50" r="40" fill="${colors.accent}" opacity="0.2"/>
      <circle cx="280" cy="150" r="30" fill="${colors.accent}" opacity="0.15"/>
      <circle cx="20" cy="30" r="20" fill="${colors.accent}" opacity="0.1"/>
      
      <!-- Main icon -->
      <text x="250" y="70" text-anchor="middle" font-size="36" opacity="0.8" font-family="Arial, sans-serif">📝</text>
      
      <!-- Content type label -->
      <rect x="15" y="15" width="80" height="25" rx="12" fill="rgba(255,255,255,0.2)"/>
      <text x="55" y="30" text-anchor="middle" fill="${colors.text}" font-size="12" font-weight="bold" font-family="Arial, sans-serif">EXAM</text>
      
      <!-- Premium/Paid badge -->
      ${badgeContent}
      
      <!-- Title Background -->
      <rect x="10" y="110" width="280" height="50" rx="8" fill="rgba(0,0,0,0.1)"/>
      
      <!-- Title with improved font -->
      <text x="20" y="130" fill="${colors.text}" font-size="18" font-weight="bold" font-family="Arial, sans-serif">${truncatedTitle}</text>
      
      <!-- Subtitle if provided -->
      ${truncatedDescription ? `<text x="20" y="150" fill="${colors.text}" font-size="12" opacity="0.9" font-family="Arial, sans-serif">${truncatedDescription}</text>` : ''}
      
      <!-- Meta information -->
      ${metaInfo}
    </svg>
  `;

  // Convert SVG to data URL
  const encodedSvg = encodeURIComponent(svg);
  return `data:image/svg+xml,${encodedSvg}`;
}

async function fixMissingThumbnails() {
  try {
    console.log('🔍 Checking for exams without thumbnails...');
    
    const examsSnapshot = await getDocs(collection(db, 'exams'));
    let fixedCount = 0;
    let skippedCount = 0;
    
    for (const doc of examsSnapshot.docs) {
      const examData = doc.data();
      
      // Check if exam has no thumbnail or empty thumbnail
      if (!examData.thumbnail || examData.thumbnail.trim() === '') {
        console.log(`📝 Generating thumbnail for: ${examData.title}`);
        
        try {
          const thumbnail = generateExamThumbnail(examData);
          
          // Update the exam with the new thumbnail
          const examRef = doc(db, 'exams', doc.id);
          await updateDoc(examRef, {
            thumbnail: thumbnail,
            thumbnailGenerated: true,
            thumbnailGeneratedAt: new Date()
          });
          
          console.log(`✅ Generated thumbnail for: ${examData.title}`);
          fixedCount++;
        } catch (error) {
          console.error(`❌ Failed to generate thumbnail for ${examData.title}:`, error.message);
        }
      } else {
        console.log(`⏭️ Skipping ${examData.title} - already has thumbnail`);
        skippedCount++;
      }
    }
    
    console.log('\n🎉 Thumbnail generation completed!');
    console.log(`✅ Fixed: ${fixedCount} exams`);
    console.log(`⏭️ Skipped: ${skippedCount} exams (already had thumbnails)`);
    
  } catch (error) {
    console.error('❌ Error fixing missing thumbnails:', error);
  }
}

// Run the script
fixMissingThumbnails();






















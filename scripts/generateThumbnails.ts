import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { ThumbnailGenerationService } from '../services/thumbnailGenerationService';

// Initialize Firebase (you'll need to replace with your config)
const firebaseConfig = {
  // Your Firebase config here - copy from config/firebase.ts
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  projectId: process.env.FIREBASE_PROJECT_ID,
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

/**
 * Migration script to generate thumbnails for all existing content
 */
async function main() {
  console.log('🎨 Starting thumbnail generation for existing content...');
  console.log('This may take a few minutes depending on the amount of content.');
  
  try {
    const startTime = Date.now();
    
    // Generate thumbnails for all existing content
    const results = await ThumbnailGenerationService.generateThumbnailsForExistingContent();
    
    const endTime = Date.now();
    const duration = ((endTime - startTime) / 1000).toFixed(2);
    
    console.log('\n✅ Thumbnail generation completed!');
    console.log(`⏱️  Duration: ${duration} seconds`);
    console.log(`✅ Successfully generated: ${results.success} thumbnails`);
    console.log(`❌ Failed: ${results.failed} thumbnails`);
    
    if (results.details.length > 0) {
      console.log('\n📋 Detailed Results:');
      console.log('===================');
      
      // Group by type
      const byType = results.details.reduce((acc, item) => {
        if (!acc[item.type]) acc[item.type] = { success: 0, failed: 0, errors: [] };
        if (item.error) {
          acc[item.type].failed++;
          acc[item.type].errors.push(`${item.id}: ${item.error}`);
        } else {
          acc[item.type].success++;
        }
        return acc;
      }, {} as Record<string, { success: number; failed: number; errors: string[] }>);
      
      for (const [type, stats] of Object.entries(byType)) {
        console.log(`\n${type.toUpperCase()}:`);
        console.log(`  ✅ Success: ${stats.success}`);
        console.log(`  ❌ Failed: ${stats.failed}`);
        
        if (stats.errors.length > 0) {
          console.log(`  Errors:`);
          stats.errors.forEach(error => console.log(`    - ${error}`));
        }
      }
    }
    
    if (results.failed === 0) {
      console.log('\n🎉 All thumbnails generated successfully!');
    } else {
      console.log(`\n⚠️  ${results.failed} thumbnails failed to generate. Check the errors above.`);
    }
    
  } catch (error) {
    console.error('❌ Error during thumbnail generation:', error);
    process.exit(1);
  }
}

// Handle CLI arguments
const args = process.argv.slice(2);

if (args.includes('--help') || args.includes('-h')) {
  console.log(`
🎨 Thumbnail Generation Script
=============================

This script generates default thumbnails for all existing content in your database.

Usage:
  npm run generate-thumbnails
  
  or
  
  npx ts-node scripts/generateThumbnails.ts

Features:
- Generates unique color-coded thumbnails for each content type:
  • 📝 Exams: Blue theme
  • 🎥 Videos: Red theme  
  • 📄 PDFs: Green theme
  • 📦 Bundles: Purple theme
  
- Includes content metadata (duration, difficulty, page count, etc.)
- Shows premium/paid badges
- SVG-based for crisp quality at any size
- Batch processes all existing content

Note: Make sure your Firebase credentials are properly configured.
`);
  process.exit(0);
}

// Run the script
if (require.main === module) {
  main().catch(console.error);
}

export { main as generateThumbnails };


























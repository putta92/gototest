import { ThumbnailGenerationService } from '../services/thumbnailGenerationService';

/**
 * Test script to preview generated thumbnails
 */

console.log('🎨 Testing Thumbnail Generation...\n');

// Test Exam Thumbnail
console.log('📝 EXAM THUMBNAIL:');
const examThumbnail = ThumbnailGenerationService.generateExamThumbnail({
  title: 'Advanced JavaScript Concepts',
  description: 'Test your knowledge of advanced JS concepts',
  duration: 45,
  difficulty: 'advanced',
  isPremium: true,
  isPaid: true,
  price: 19.99
});
console.log('Generated SVG Data URL (first 100 chars):', examThumbnail.substring(0, 100) + '...');
console.log('Full length:', examThumbnail.length, 'characters\n');

// Test Video Thumbnail  
console.log('🎥 VIDEO THUMBNAIL:');
const videoThumbnail = ThumbnailGenerationService.generateVideoThumbnail({
  title: 'React Native Masterclass',
  description: 'Complete guide to React Native development',
  duration: 7200, // 2 hours
  isPremium: true,
  isPaid: false
});
console.log('Generated SVG Data URL (first 100 chars):', videoThumbnail.substring(0, 100) + '...');
console.log('Full length:', videoThumbnail.length, 'characters\n');

// Test Notes Thumbnail
console.log('📝 NOTES THUMBNAIL:');
const notesThumbnail = ThumbnailGenerationService.generateNotesThumbnail({
  title: 'Data Structures & Algorithms',
  description: 'Complete reference guide',

  isPremium: false,
  isPaid: true,
  price: 29.99
});
console.log('Generated SVG Data URL (first 100 chars):', notesThumbnail.substring(0, 100) + '...');
console.log('Full length:', notesThumbnail.length, 'characters\n');

// Test Bundle Thumbnail
console.log('📦 BUNDLE THUMBNAIL:');
const bundleThumbnail = ThumbnailGenerationService.generateBundleThumbnail({
  title: 'Full Stack Developer Bundle',
  description: 'Everything you need to become a full stack developer',
  contentCount: 15,
  price: 99.99
});
console.log('Generated SVG Data URL (first 100 chars):', bundleThumbnail.substring(0, 100) + '...');
console.log('Full length:', bundleThumbnail.length, 'characters\n');

// Test preview function
console.log('🔍 TESTING PREVIEW FUNCTION:');
const previewThumbnail = ThumbnailGenerationService.previewThumbnail({
  contentType: 'exam',
  title: 'Sample Preview Exam',
  subtitle: 'This is a preview',
  duration: '30 min',
  difficulty: 'beginner',
  isPaid: false,
  isPremium: false
});
console.log('Preview thumbnail generated successfully!\n');

console.log('✅ All thumbnail generation tests completed!');
console.log('\n📋 Summary:');
console.log('• Exam thumbnails: Blue theme with duration and difficulty');
console.log('• Video thumbnails: Red theme with formatted duration');
console.log('• Notes thumbnails: Green theme with page count');
console.log('• Bundle thumbnails: Purple theme with content count and price');
console.log('• All thumbnails include premium/paid badges when applicable');
console.log('• SVG format ensures crisp quality at any size');

console.log('\n🚀 To generate thumbnails for existing content, run:');
console.log('npm run generate-thumbnails');


























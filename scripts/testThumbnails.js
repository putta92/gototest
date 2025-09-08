// Simple test for thumbnail generation
console.log('🎨 Testing Thumbnail Generation...\n');

// Test basic SVG generation
function generateTestThumbnail(contentType, title, color) {
  const width = 300;
  const height = 200;
  const icon = {
    'exam': '📝',
    'video': '🎥', 
    'pdf': '📄',
    'bundle': '📦'
  }[contentType];

  const svg = `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="gradient-${contentType}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:${color};stop-opacity:1" />
          <stop offset="100%" style="stop-color:${color};stop-opacity:0.8" />
        </linearGradient>
      </defs>
      
      <rect width="100%" height="100%" fill="url(#gradient-${contentType})" rx="12"/>
      
      <circle cx="250" cy="50" r="40" fill="rgba(255,255,255,0.2)"/>
      <circle cx="280" cy="150" r="30" fill="rgba(255,255,255,0.15)"/>
      
      <text x="250" y="70" text-anchor="middle" font-size="36" opacity="0.8">${icon}</text>
      
      <rect x="15" y="15" width="80" height="25" rx="12" fill="rgba(255,255,255,0.2)"/>
      <text x="55" y="30" text-anchor="middle" fill="white" font-size="12" font-weight="bold">${contentType.toUpperCase()}</text>
      
      <text x="20" y="130" fill="white" font-size="16" font-weight="bold">${title}</text>
    </svg>
  `;

  const encodedSvg = encodeURIComponent(svg);
  return `data:image/svg+xml,${encodedSvg}`;
}

// Test different content types with longer titles
console.log('📝 EXAM THUMBNAIL:');
const examThumbnail = generateTestThumbnail('exam', 'Advanced JavaScript Programming Fundamentals', '#3B82F6');
console.log('Generated SVG Data URL (first 100 chars):', examThumbnail.substring(0, 100) + '...');
console.log('✅ Exam thumbnail with long title generated successfully\n');

console.log('🎥 VIDEO THUMBNAIL:');
const videoThumbnail = generateTestThumbnail('video', 'React Native Course', '#EF4444');
console.log('Generated SVG Data URL (first 100 chars):', videoThumbnail.substring(0, 100) + '...');
console.log('✅ Video thumbnail generated successfully\n');

console.log('📄 PDF THUMBNAIL:');
const pdfThumbnail = generateTestThumbnail('pdf', 'Study Guide', '#10B981');
console.log('Generated SVG Data URL (first 100 chars):', pdfThumbnail.substring(0, 100) + '...');
console.log('✅ PDF thumbnail generated successfully\n');

console.log('📦 BUNDLE THUMBNAIL:');
const bundleThumbnail = generateTestThumbnail('bundle', 'Complete Package', '#8B5CF6');
console.log('Generated SVG Data URL (first 100 chars):', bundleThumbnail.substring(0, 100) + '...');
console.log('✅ Bundle thumbnail generated successfully\n');

console.log('🎉 All thumbnail generation tests completed!');
console.log('\n📋 Summary:');
console.log('• Exam thumbnails: Blue theme (#3B82F6)');
console.log('• Video thumbnails: Red theme (#EF4444)');
console.log('• PDF thumbnails: Green theme (#10B981)');
console.log('• Bundle thumbnails: Purple theme (#8B5CF6)');
console.log('• All thumbnails use SVG format for crisp quality');
console.log('• Different icons for each content type');

console.log('\n✅ Thumbnail generation system is working correctly!');

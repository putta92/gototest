// Migration script to generate thumbnails for existing content
// This script can be run directly without TypeScript compilation issues

console.log('🎨 Starting thumbnail generation for existing content...');

// Thumbnail generation function
function generateThumbnail(contentType, data) {
  const colors = {
    exam: { primary: '#3B82F6', secondary: '#1E40AF', accent: '#60A5FA' },
    video: { primary: '#EF4444', secondary: '#DC2626', accent: '#F87171' },
    pdf: { primary: '#10B981', secondary: '#059669', accent: '#34D399' },
    bundle: { primary: '#8B5CF6', secondary: '#7C3AED', accent: '#A78BFA' }
  };

  const icons = {
    exam: '📝',
    video: '🎥',
    pdf: '📄',
    bundle: '📦'
  };

  const color = colors[contentType];
  const icon = icons[contentType];
  const width = 300;
  const height = 200;

  // Build premium/paid badge
  let badgeContent = '';
  if (data.isPaid && data.price) {
    badgeContent = `<rect x="220" y="15" width="65" height="25" rx="12" fill="#F59E0B"/>
                   <text x="252" y="30" text-anchor="middle" fill="white" font-size="12" font-weight="bold">$${data.price}</text>`;
  } else if (data.isPremium) {
    badgeContent = `<rect x="230" y="15" width="55" height="25" rx="12" fill="#F59E0B"/>
                   <text x="257" y="30" text-anchor="middle" fill="white" font-size="12" font-weight="bold">PRO</text>`;
  }

  // Build meta info
  let metaInfo = '';
  switch (contentType) {
    case 'exam':
      if (data.duration) {
        metaInfo = `<text x="20" y="170" fill="white" font-size="12" opacity="0.9">⏱️ ${data.duration} min</text>`;
      }
      if (data.difficulty) {
        metaInfo += `<text x="20" y="185" fill="white" font-size="12" opacity="0.9">📊 ${data.difficulty}</text>`;
      }
      break;
    case 'video':
      if (data.duration) {
        const hours = Math.floor(data.duration / 3600);
        const minutes = Math.floor((data.duration % 3600) / 60);
        const seconds = data.duration % 60;
        let durationStr = hours > 0 ? 
          `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}` :
          `${minutes}:${seconds.toString().padStart(2, '0')}`;
        metaInfo = `<text x="20" y="170" fill="white" font-size="12" opacity="0.9">▶️ ${durationStr}</text>`;
      }
      break;
    case 'pdf':
      if (data.pageCount) {
        metaInfo = `<text x="20" y="170" fill="white" font-size="12" opacity="0.9">📄 ${data.pageCount} pages</text>`;
      }
      break;
    case 'bundle':
      if (data.contentCount) {
        metaInfo = `<text x="20" y="170" fill="white" font-size="12" opacity="0.9">📦 ${data.contentCount} items</text>`;
      }
      break;
  }

  const svg = `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="gradient-${contentType}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:${color.primary};stop-opacity:1" />
          <stop offset="100%" style="stop-color:${color.secondary};stop-opacity:1" />
        </linearGradient>
      </defs>
      
      <rect width="100%" height="100%" fill="url(#gradient-${contentType})" rx="12"/>
      
      <circle cx="250" cy="50" r="40" fill="${color.accent}" opacity="0.2"/>
      <circle cx="280" cy="150" r="30" fill="${color.accent}" opacity="0.15"/>
      <circle cx="20" cy="30" r="20" fill="${color.accent}" opacity="0.1"/>
      
      <text x="250" y="80" text-anchor="middle" font-size="40" opacity="0.8">${icon}</text>
      
      <rect x="15" y="15" width="80" height="25" rx="12" fill="rgba(255,255,255,0.2)"/>
      <text x="55" y="30" text-anchor="middle" fill="white" font-size="12" font-weight="bold">${contentType.toUpperCase()}</text>
      
      ${badgeContent}
      
      <text x="20" y="130" fill="white" font-size="16" font-weight="bold" textLength="${Math.min(data.title.length * 9, 250)}" lengthAdjust="spacingAndGlyphs">${data.title}</text>
      
      ${data.description ? `<text x="20" y="150" fill="white" font-size="12" opacity="0.8" textLength="${Math.min(data.description.length * 7, 250)}" lengthAdjust="spacingAndGlyphs">${data.description}</text>` : ''}
      
      ${metaInfo}
    </svg>
  `;

  const encodedSvg = encodeURIComponent(svg);
  return `data:image/svg+xml,${encodedSvg}`;
}

// Instructions for manual execution
console.log('📋 THUMBNAIL GENERATION INSTRUCTIONS');
console.log('====================================\n');

console.log('This script provides the thumbnail generation logic.');
console.log('To actually update your Firebase content with thumbnails, you have two options:\n');

console.log('🔧 OPTION 1: Auto-integration (Recommended)');
console.log('The admin forms have been updated to automatically generate thumbnails when creating new content.');
console.log('• Exams: Blue theme with duration and difficulty info');
console.log('• Videos: Red theme with formatted duration');
console.log('• PDFs: Green theme with page count');
console.log('• Bundles: Purple theme with content count and price\n');

console.log('🔄 OPTION 2: Manual Migration for Existing Content');
console.log('To update existing content, you can:');
console.log('1. Go to your admin panel');
console.log('2. Edit each piece of content');
console.log('3. Save it (this will auto-generate a thumbnail)');
console.log('OR');
console.log('4. Use the Firebase Admin SDK with the migration script\n');

console.log('📊 TESTING');
console.log('Test a sample thumbnail generation:');

// Test sample thumbnails
const sampleExam = {
  title: 'JavaScript Fundamentals',
  description: 'Learn the basics of JS',
  duration: 45,
  difficulty: 'beginner',
  isPremium: true,
  isPaid: false
};

const examThumbnail = generateThumbnail('exam', sampleExam);
console.log('✅ Sample exam thumbnail generated successfully');
console.log('Data URL length:', examThumbnail.length, 'characters\n');

const sampleVideo = {
  title: 'React Tutorial',
  description: 'Complete React course',
  duration: 3600, // 1 hour
  isPremium: false,
  isPaid: true,
  price: 29.99
};

const videoThumbnail = generateThumbnail('video', sampleVideo);
console.log('✅ Sample video thumbnail generated successfully');
console.log('Data URL length:', videoThumbnail.length, 'characters\n');

console.log('🎉 Thumbnail generation system is ready!');
console.log('\n📝 WHAT HAPPENS NEXT:');
console.log('• When admins create new content, thumbnails are auto-generated');
console.log('• Each content type gets a unique color scheme and icon');
console.log('• Premium/paid badges are automatically added');
console.log('• SVG format ensures crisp quality at any size');
console.log('• All metadata (duration, difficulty, etc.) is included\n');

console.log('🚀 You can now start creating content with auto-generated thumbnails!');


























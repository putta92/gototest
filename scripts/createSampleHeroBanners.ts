import { HeroBannerService } from '../services/heroBannerService';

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
  },
];

async function createSampleHeroBanners() {
  try {
    console.log('Creating sample hero banners...');
    
    for (const bannerData of sampleBanners) {
      const bannerId = await HeroBannerService.createBanner(bannerData);
      if (bannerId) {
        console.log(`✅ Created banner: ${bannerData.title}`);
      } else {
        console.log(`❌ Failed to create banner: ${bannerData.title}`);
      }
    }
    
    console.log('Sample hero banners creation completed!');
  } catch (error) {
    console.error('Error creating sample hero banners:', error);
  }
}

// Run the script
createSampleHeroBanners();






















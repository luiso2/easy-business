import { NextRequest, NextResponse } from 'next/server';

// Import templates from main route
const templates = [
  {
    id: 'modern-restaurant',
    name: 'Modern Restaurant',
    slug: 'modern-restaurant',
    description: 'Perfect for restaurants, cafes, and food establishments',
    style: 'restaurant',
    primaryColor: '#DC2626',
    secondaryColor: '#F59E0B',
    isActive: true,
    benefitsTitle: 'Member Exclusive Benefits',
    benefitsSubtitle: 'Enjoy these amazing perks with your membership',
    benefitsConfig: {
      layout: 'grid',
      showCategories: true,
      itemsPerRow: 3,
      showIcons: true
    }
  },
  {
    id: 'premium-fitness',
    name: 'Premium Fitness Club',
    slug: 'premium-fitness',
    description: 'Ideal for gyms, fitness centers, and wellness studios',
    style: 'fitness',
    primaryColor: '#10B981',
    secondaryColor: '#6366F1',
    isActive: true,
    benefitsTitle: 'Membership Perks',
    benefitsSubtitle: 'Unlock your full potential with exclusive member benefits',
    benefitsConfig: {
      layout: 'list',
      showCategories: false,
      itemsPerRow: 2,
      showIcons: true
    }
  },
  {
    id: 'luxury-spa',
    name: 'Luxury Spa & Wellness',
    slug: 'luxury-spa',
    description: 'Designed for spas, salons, and beauty establishments',
    style: 'wellness',
    primaryColor: '#EC4899',
    secondaryColor: '#A78BFA',
    isActive: true,
    benefitsTitle: 'Exclusive Spa Benefits',
    benefitsSubtitle: 'Indulge in luxury with our member-only treatments',
    benefitsConfig: {
      layout: 'carousel',
      showCategories: true,
      itemsPerRow: 3,
      showIcons: true
    }
  },
  {
    id: 'tech-startup',
    name: 'Tech Startup SaaS',
    slug: 'tech-startup',
    description: 'Modern template for software companies and tech startups',
    style: 'tech',
    primaryColor: '#3B82F6',
    secondaryColor: '#8B5CF6',
    isActive: true,
    benefitsTitle: 'Platform Features',
    benefitsSubtitle: 'Everything you need to scale your business',
    benefitsConfig: {
      layout: 'grid',
      showCategories: false,
      itemsPerRow: 4,
      showIcons: true
    }
  },
  {
    id: 'retail-store',
    name: 'Retail Store Premium',
    slug: 'retail-store',
    description: 'Great for retail shops, boutiques, and e-commerce',
    style: 'retail',
    primaryColor: '#F97316',
    secondaryColor: '#0EA5E9',
    isActive: true,
    benefitsTitle: 'VIP Shopping Benefits',
    benefitsSubtitle: 'Shop smarter with exclusive member rewards',
    benefitsConfig: {
      layout: 'grid',
      showCategories: true,
      itemsPerRow: 3,
      showIcons: true
    }
  },
  {
    id: 'professional-services',
    name: 'Professional Services',
    slug: 'professional-services',
    description: 'Perfect for consultants, agencies, and B2B services',
    style: 'corporate',
    primaryColor: '#1F2937',
    secondaryColor: '#059669',
    isActive: true,
    benefitsTitle: 'Client Benefits',
    benefitsSubtitle: 'Premium services for our valued clients',
    benefitsConfig: {
      layout: 'list',
      showCategories: false,
      itemsPerRow: 2,
      showIcons: false
    }
  },
  {
    id: 'entertainment-venue',
    name: 'Entertainment Venue',
    slug: 'entertainment-venue',
    description: 'Ideal for theaters, cinemas, and entertainment venues',
    style: 'entertainment',
    primaryColor: '#BE185D',
    secondaryColor: '#FACC15',
    isActive: true,
    benefitsTitle: 'Member Exclusive Perks',
    benefitsSubtitle: 'Get more from every visit with these benefits',
    benefitsConfig: {
      layout: 'carousel',
      showCategories: true,
      itemsPerRow: 3,
      showIcons: true
    }
  },
  {
    id: 'education-platform',
    name: 'Education Platform',
    slug: 'education-platform',
    description: 'Built for online courses, schools, and educational services',
    style: 'education',
    primaryColor: '#7C3AED',
    secondaryColor: '#2563EB',
    isActive: true,
    benefitsTitle: 'Student Benefits',
    benefitsSubtitle: 'Enhance your learning experience with these perks',
    benefitsConfig: {
      layout: 'grid',
      showCategories: true,
      itemsPerRow: 3,
      showIcons: true
    }
  },
  {
    id: 'medical-clinic',
    name: 'Medical & Healthcare',
    slug: 'medical-clinic',
    description: 'Designed for clinics, hospitals, and healthcare providers',
    style: 'healthcare',
    primaryColor: '#0891B2',
    secondaryColor: '#10B981',
    isActive: true,
    benefitsTitle: 'Patient Benefits',
    benefitsSubtitle: 'Your health and comfort are our priority',
    benefitsConfig: {
      layout: 'list',
      showCategories: false,
      itemsPerRow: 2,
      showIcons: true
    }
  },
  {
    id: 'coworking-space',
    name: 'Coworking Space',
    slug: 'coworking-space',
    description: 'Modern template for coworking spaces and shared offices',
    style: 'workspace',
    primaryColor: '#EA580C',
    secondaryColor: '#4F46E5',
    isActive: true,
    benefitsTitle: 'Member Benefits',
    benefitsSubtitle: 'Work smarter with these exclusive perks',
    benefitsConfig: {
      layout: 'grid',
      showCategories: true,
      itemsPerRow: 4,
      showIcons: true
    }
  },
  {
    id: 'travel-agency',
    name: 'Travel & Tourism',
    slug: 'travel-agency',
    description: 'Perfect for travel agencies, tour operators, and hospitality',
    style: 'travel',
    primaryColor: '#0EA5E9',
    secondaryColor: '#F59E0B',
    isActive: true,
    benefitsTitle: 'Travel Rewards',
    benefitsSubtitle: 'Explore more with exclusive member benefits',
    benefitsConfig: {
      layout: 'carousel',
      showCategories: true,
      itemsPerRow: 3,
      showIcons: true
    }
  },
  {
    id: 'automotive-service',
    name: 'Automotive Services',
    slug: 'automotive-service',
    description: 'Ideal for car dealerships, repair shops, and auto services',
    style: 'automotive',
    primaryColor: '#DC2626',
    secondaryColor: '#374151',
    isActive: true,
    benefitsTitle: 'Service Benefits',
    benefitsSubtitle: 'Drive with confidence with our member perks',
    benefitsConfig: {
      layout: 'grid',
      showCategories: false,
      itemsPerRow: 3,
      showIcons: true
    }
  }
];

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    
    const template = templates.find(t => t.slug === slug);
    
    if (!template) {
      return NextResponse.json(
        { error: 'Template not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(template);

  } catch (error) {
    console.error('Error fetching template by slug:', error);
    return NextResponse.json(
      { error: 'Failed to fetch template' },
      { status: 500 }
    );
  }
}
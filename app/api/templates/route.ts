import { NextRequest, NextResponse } from 'next/server';

// Pre-built templates with different styles and purposes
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
    benefitsCount: 8,
    benefitsConfig: {
      layout: 'grid',
      showCategories: true,
      itemsPerRow: 3,
      showIcons: true
    },
    benefitsTitle: 'Member Exclusive Benefits',
    benefitsSubtitle: 'Enjoy these amazing perks with your membership',
    suggestedBenefits: ['Free Coffee', 'Free Dessert', '20% Discount', 'Priority Service', 'Birthday Special'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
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
    benefitsCount: 10,
    benefitsConfig: {
      layout: 'list',
      showCategories: false,
      itemsPerRow: 2,
      showIcons: true
    },
    benefitsTitle: 'Membership Perks',
    benefitsSubtitle: 'Unlock your full potential with exclusive member benefits',
    suggestedBenefits: ['Priority Service', 'Free Classes', 'Guest Passes', 'Personal Training Discount'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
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
    benefitsCount: 12,
    benefitsConfig: {
      layout: 'carousel',
      showCategories: true,
      itemsPerRow: 3,
      showIcons: true
    },
    benefitsTitle: 'Exclusive Spa Benefits',
    benefitsSubtitle: 'Indulge in luxury with our member-only treatments',
    suggestedBenefits: ['20% Discount', 'Priority Service', 'Birthday Special', 'Free Upgrades'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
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
    benefitsCount: 15,
    benefitsConfig: {
      layout: 'grid',
      showCategories: false,
      itemsPerRow: 4,
      showIcons: true
    },
    benefitsTitle: 'Platform Features',
    benefitsSubtitle: 'Everything you need to scale your business',
    suggestedBenefits: ['Priority Support', 'API Access', 'Advanced Analytics', 'Custom Integrations'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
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
    benefitsCount: 9,
    benefitsConfig: {
      layout: 'grid',
      showCategories: true,
      itemsPerRow: 3,
      showIcons: true
    },
    benefitsTitle: 'VIP Shopping Benefits',
    benefitsSubtitle: 'Shop smarter with exclusive member rewards',
    suggestedBenefits: ['20% Discount', 'Free Shipping', 'Early Access', 'Birthday Special', 'Loyalty Points'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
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
    benefitsCount: 7,
    benefitsConfig: {
      layout: 'list',
      showCategories: false,
      itemsPerRow: 2,
      showIcons: false
    },
    benefitsTitle: 'Client Benefits',
    benefitsSubtitle: 'Premium services for our valued clients',
    suggestedBenefits: ['Priority Service', 'Consultation Credits', 'Partner Discounts', 'Extended Support'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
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
    benefitsCount: 11,
    benefitsConfig: {
      layout: 'carousel',
      showCategories: true,
      itemsPerRow: 3,
      showIcons: true
    },
    benefitsTitle: 'Member Exclusive Perks',
    benefitsSubtitle: 'Get more from every visit with these benefits',
    suggestedBenefits: ['Early Access', 'Priority Seating', '20% Discount', 'Free Upgrades', 'Birthday Special'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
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
    benefitsCount: 13,
    benefitsConfig: {
      layout: 'grid',
      showCategories: true,
      itemsPerRow: 3,
      showIcons: true
    },
    benefitsTitle: 'Student Benefits',
    benefitsSubtitle: 'Enhance your learning experience with these perks',
    suggestedBenefits: ['Free Resources', 'Priority Support', 'Certification Discount', 'Exclusive Workshops'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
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
    benefitsCount: 8,
    benefitsConfig: {
      layout: 'list',
      showCategories: false,
      itemsPerRow: 2,
      showIcons: true
    },
    benefitsTitle: 'Patient Benefits',
    benefitsSubtitle: 'Your health and comfort are our priority',
    suggestedBenefits: ['Priority Appointments', 'Health Screenings', 'Wellness Programs', 'Family Discounts'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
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
    benefitsCount: 14,
    benefitsConfig: {
      layout: 'grid',
      showCategories: true,
      itemsPerRow: 4,
      showIcons: true
    },
    benefitsTitle: 'Member Benefits',
    benefitsSubtitle: 'Work smarter with these exclusive perks',
    suggestedBenefits: ['24/7 Access', 'Free Coffee', 'Meeting Room Credits', 'Guest Passes', 'Printing Credits'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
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
    benefitsCount: 10,
    benefitsConfig: {
      layout: 'carousel',
      showCategories: true,
      itemsPerRow: 3,
      showIcons: true
    },
    benefitsTitle: 'Travel Rewards',
    benefitsSubtitle: 'Explore more with exclusive member benefits',
    suggestedBenefits: ['Early Booking', 'Travel Insurance', 'Loyalty Points', 'Free Upgrades', 'Airport Lounge'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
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
    benefitsCount: 9,
    benefitsConfig: {
      layout: 'grid',
      showCategories: false,
      itemsPerRow: 3,
      showIcons: true
    },
    benefitsTitle: 'Service Benefits',
    benefitsSubtitle: 'Drive with confidence with our member perks',
    suggestedBenefits: ['Free Oil Change', 'Priority Service', 'Discount on Parts', 'Free Car Wash', 'Roadside Assistance'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

export async function GET(request: NextRequest) {
  try {
    // You could filter by query params if needed
    const { searchParams } = new URL(request.url);
    const style = searchParams.get('style');
    const active = searchParams.get('active');

    let filteredTemplates = [...templates];

    if (style) {
      filteredTemplates = filteredTemplates.filter(t => t.style === style);
    }

    if (active !== null) {
      filteredTemplates = filteredTemplates.filter(t => t.isActive === (active === 'true'));
    }

    return NextResponse.json({
      templates: filteredTemplates,
      total: filteredTemplates.length
    });

  } catch (error) {
    console.error('Error fetching templates:', error);
    return NextResponse.json(
      { error: 'Failed to fetch templates' },
      { status: 500 }
    );
  }
}

// GET template by ID
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { id } = body;

    const template = templates.find(t => t.id === id);
    
    if (!template) {
      return NextResponse.json(
        { error: 'Template not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(template);

  } catch (error) {
    console.error('Error fetching template:', error);
    return NextResponse.json(
      { error: 'Failed to fetch template' },
      { status: 500 }
    );
  }
}
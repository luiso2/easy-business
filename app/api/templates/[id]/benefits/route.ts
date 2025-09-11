import { NextRequest, NextResponse } from 'next/server';

// In-memory database for template-specific benefit configurations
// In production, this would be stored in a real database
const templateBenefitsDB = new Map();

// Template category mappings - which categories are relevant for each template
const templateCategories = {
  'modern-restaurant': ['food', 'beverages', 'discount', 'special', 'service'],
  'premium-fitness': ['fitness', 'wellness', 'discount', 'special', 'service'],
  'tech-startup': ['technology', 'tools', 'discount', 'special', 'service'],
  'ecommerce-fashion': ['fashion', 'discount', 'special', 'shipping', 'exclusive'],
  'beauty-spa': ['beauty', 'wellness', 'discount', 'special', 'service']
};

// Initialize empty template benefits - will be populated from database
templateBenefitsDB.set('modern-restaurant', {
  templateBenefits: [],
  config: { layout: 'grid', showCategories: true, itemsPerRow: 3, showIcons: true }
});

templateBenefitsDB.set('premium-fitness', {
  templateBenefits: [],
  config: { layout: 'list', showCategories: false, itemsPerRow: 2, showIcons: true }
});

templateBenefitsDB.set('tech-startup', {
  templateBenefits: [],
  config: { layout: 'grid', showCategories: false, itemsPerRow: 4, showIcons: true }
});

// Function to fetch benefits from the benefits API
async function getBenefits() {
  try {
    // In production, use absolute URL or environment variable
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    const response = await fetch(`${baseUrl}/api/benefits`);
    if (response.ok) {
      const data = await response.json();
      return data.benefits || [];
    }
  } catch (error) {
    console.error('Error fetching benefits:', error);
  }
  
  // Fallback to default benefits if API fails
  return [
    { id: 'b1', name: 'Free Coffee', description: 'Any coffee drink of your choice', category: 'beverages', creditCost: 2, icon: '☕', isActive: true },
    { id: 'b4', name: 'Free Dessert', description: 'Complimentary dessert with any meal', category: 'food', creditCost: 4, icon: '🍰', isActive: true },
    { id: 'b7', name: '20% Discount', description: 'Get 20% off your next purchase', category: 'discounts', creditCost: 5, icon: '🏷️', isActive: true },
    { id: 'b10', name: 'Priority Service', description: 'Skip the line with VIP treatment', category: 'services', creditCost: 3, icon: '⚡', isActive: true },
    { id: 'b14', name: 'Birthday Special', description: 'Exclusive birthday month reward', category: 'special', creditCost: 0, icon: '🎂', isActive: true }
  ];
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: templateId } = await params;
    const { searchParams } = new URL(request.url);
    const mode = searchParams.get('mode'); // 'configured' or 'suggested'
    
    // Fetch current benefits from the benefits API
    const benefitsDB = await getBenefits();
    
    if (mode === 'suggested') {
      // Return benefits filtered by template categories
      const categories = (templateCategories as any)[templateId] || [];
      const suggestedBenefits = benefitsDB.filter((b: any) => 
        categories.includes(b.category) || !b.category
      );
      
      return NextResponse.json({
        benefits: suggestedBenefits,
        categories: categories
      });
    }
    
    // Get template benefits from database (mock)
    const templateBenefits = templateBenefitsDB.get(templateId) || {
      templateBenefits: [],
      config: {
        layout: 'grid',
        showCategories: true,
        itemsPerRow: 3,
        showIcons: true,
        animationStyle: 'fade-in'
      }
    };

    // If no benefits are configured, auto-populate with suggested benefits
    if (!templateBenefits.templateBenefits || templateBenefits.templateBenefits.length === 0) {
      const categories = (templateCategories as any)[templateId] || [];
      const suggestedBenefits = benefitsDB.filter((b: any) => 
        categories.includes(b.category) || !b.category
      ).slice(0, 5); // Take first 5 matching benefits
      
      // Auto-create template benefits from suggested ones
      const autoPopulated = suggestedBenefits.map((b: any, index: number) => ({
        id: `tb_auto_${b.id}`,
        benefitId: b.id,
        benefit: b,
        displayOrder: index,
        isVisible: true,
        layoutStyle: 'card',
        emphasized: index === 0 // Emphasize first benefit
      }));
      
      return NextResponse.json({
        templateBenefits: autoPopulated,
        config: templateBenefits.config,
        autoPopulated: true
      });
    }
    
    // Populate benefit details
    const populatedBenefits = templateBenefits.templateBenefits.map((tb: any) => {
      const benefit = benefitsDB.find((b: any) => b.id === tb.benefitId);
      return {
        ...tb,
        benefit: benefit || null
      };
    });

    return NextResponse.json({
      templateBenefits: populatedBenefits,
      config: templateBenefits.config
    });

  } catch (error) {
    console.error('Error fetching template benefits:', error);
    return NextResponse.json(
      { error: 'Failed to fetch template benefits' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: templateId } = await params;
    const body = await request.json();
    const { templateBenefits, config } = body;

    // Save to database (mock)
    templateBenefitsDB.set(templateId, {
      templateBenefits: templateBenefits.map((tb: any) => ({
        id: tb.id,
        benefitId: tb.benefitId,
        displayOrder: tb.displayOrder,
        isVisible: tb.isVisible,
        customTitle: tb.customTitle,
        customDesc: tb.customDesc,
        layoutStyle: tb.layoutStyle,
        iconOverride: tb.iconOverride,
        emphasized: tb.emphasized
      })),
      config
    });

    return NextResponse.json({
      success: true,
      message: 'Template benefits saved successfully'
    });

  } catch (error) {
    console.error('Error saving template benefits:', error);
    return NextResponse.json(
      { error: 'Failed to save template benefits' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: templateId } = await params;
    const body = await request.json();
    const { benefitId, updates } = body;

    // Get existing template benefits
    const templateData = templateBenefitsDB.get(templateId);
    if (!templateData) {
      return NextResponse.json(
        { error: 'Template not found' },
        { status: 404 }
      );
    }

    // Update specific benefit
    templateData.templateBenefits = templateData.templateBenefits.map((tb: any) => {
      if (tb.benefitId === benefitId) {
        return { ...tb, ...updates };
      }
      return tb;
    });

    // Save updated data
    templateBenefitsDB.set(templateId, templateData);

    return NextResponse.json({
      success: true,
      message: 'Benefit updated successfully'
    });

  } catch (error) {
    console.error('Error updating benefit:', error);
    return NextResponse.json(
      { error: 'Failed to update benefit' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: templateId } = await params;
    const { searchParams } = new URL(request.url);
    const benefitId = searchParams.get('benefitId');

    if (!benefitId) {
      return NextResponse.json(
        { error: 'Benefit ID is required' },
        { status: 400 }
      );
    }

    // Get existing template benefits
    const templateData = templateBenefitsDB.get(templateId);
    if (!templateData) {
      return NextResponse.json(
        { error: 'Template not found' },
        { status: 404 }
      );
    }

    // Remove benefit
    templateData.templateBenefits = templateData.templateBenefits.filter(
      (tb: any) => tb.benefitId !== benefitId
    );

    // Save updated data
    templateBenefitsDB.set(templateId, templateData);

    return NextResponse.json({
      success: true,
      message: 'Benefit removed successfully'
    });

  } catch (error) {
    console.error('Error removing benefit:', error);
    return NextResponse.json(
      { error: 'Failed to remove benefit' },
      { status: 500 }
    );
  }
}
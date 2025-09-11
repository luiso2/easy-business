import { NextRequest, NextResponse } from 'next/server';

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

// Page-specific design templates
const pageTemplates: Record<string, string> = {
  dashboard: 'dashboard widgets, stats cards, charts, activity feeds',
  employees: 'employee tables, user cards, permission forms, team management',
  subscriptions: 'pricing cards, plan comparisons, subscription forms, billing tables',
  customers: 'customer lists, profile cards, contact forms, customer analytics',
  coupons: 'coupon cards, discount badges, promo code generators, offer banners',
  benefits: 'benefit lists, feature cards, comparison tables, benefit selectors',
  integrations: 'API cards, webhook forms, integration status, connection widgets',
  reports: 'charts, graphs, data tables, export buttons, analytics dashboards',
  embed: 'embeddable widgets, HTML generators, preview panels, code snippets',
  general: 'buttons, forms, modals, navigation, headers, footers'
};

export async function POST(request: NextRequest) {
  try {
    const { message, currentPage, context } = await request.json();

    if (!OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 500 }
      );
    }

    const pageContext = pageTemplates[currentPage] || pageTemplates.general;

    // Create system prompt with context
    const systemPrompt = `You are an expert UI/UX designer and frontend developer specializing in creating beautiful, modern designs with code.
    
    Current page: ${currentPage}
    Typical elements for this page: ${pageContext}
    
    You MUST:
    1. ALWAYS generate complete, working code when asked for designs
    2. Use modern glass morphism effects with Apple's 2025 design language
    3. Include beautiful gradients, shadows, and animations
    4. Make all designs responsive and accessible
    5. Use Tailwind CSS classes for styling
    6. Format all code with proper syntax highlighting using markdown
    
    Design principles to follow:
    - Glass morphism: backdrop-blur, semi-transparent backgrounds
    - Smooth animations: transition-all, hover effects, scale transforms
    - Modern gradients: from-blue-600 to-purple-600
    - Soft shadows: shadow-lg, shadow-2xl
    - Rounded corners: rounded-xl, rounded-2xl
    - Clean spacing: p-6, gap-4, space-y-4
    
    For code blocks, use:
    \`\`\`html
    <!-- HTML code -->
    \`\`\`
    
    \`\`\`tsx
    // React/TypeScript code
    \`\`\`
    
    \`\`\`css
    /* CSS code */
    \`\`\`
    
    Available context: ${JSON.stringify(context)}
    
    Generate beautiful, production-ready code for every request!`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-4-turbo-preview',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: message }
        ],
        temperature: 0.7,
        max_tokens: 2000
      })
    });

    if (!response.ok) {
      // Fallback to GPT-3.5
      const fallbackResponse = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: message }
          ],
          temperature: 0.7,
          max_tokens: 2000
        })
      });

      if (!fallbackResponse.ok) {
        throw new Error('Failed to get AI response');
      }

      const fallbackData = await fallbackResponse.json();
      return NextResponse.json({
        message: fallbackData.choices[0].message.content,
        codeGenerated: true
      });
    }

    const data = await response.json();
    return NextResponse.json({
      message: data.choices[0].message.content,
      codeGenerated: true
    });

  } catch (error) {
    console.error('AI design error:', error);
    
    // Provide helpful fallback based on page
    const { message, currentPage } = await request.json();
    
    let fallbackMessage = generateFallbackDesign(message, currentPage);

    return NextResponse.json({
      message: fallbackMessage,
      codeGenerated: true
    });
  }
}

function generateFallbackDesign(message: string, currentPage: string): string {
  const lowerMessage = message.toLowerCase();

  if (lowerMessage.includes('button')) {
    return `Here's a beautiful glass morphism button design:

\`\`\`tsx
import React from 'react';

const GlassButton = ({ children, onClick, variant = 'primary' }) => {
  const variants = {
    primary: 'from-blue-600 to-purple-600',
    success: 'from-green-600 to-emerald-600',
    danger: 'from-red-600 to-pink-600'
  };

  return (
    <button
      onClick={onClick}
      className={\`
        relative px-6 py-3 font-semibold text-white
        bg-gradient-to-r \${variants[variant]}
        rounded-xl shadow-lg
        transform transition-all duration-300
        hover:scale-105 hover:shadow-2xl
        active:scale-95
        before:absolute before:inset-0
        before:bg-white/20 before:rounded-xl
        before:backdrop-blur-sm
      \`}
    >
      <span className="relative z-10">{children}</span>
    </button>
  );
};

export default GlassButton;
\`\`\`

Usage example:
\`\`\`tsx
<GlassButton onClick={() => console.log('Clicked!')} variant="primary">
  Click Me
</GlassButton>
\`\`\``;
  }

  if (lowerMessage.includes('card')) {
    return `Here's a modern glass morphism card design:

\`\`\`tsx
import React from 'react';

const GlassCard = ({ title, description, icon, stats }) => {
  return (
    <div className="relative group">
      {/* Glass effect background */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-300" />
      
      <div className="relative bg-white/90 backdrop-blur-xl rounded-2xl p-6 border border-white/50 shadow-2xl transform transition-all duration-300 hover:scale-[1.02]">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
              {icon || <span className="text-white text-xl">📊</span>}
            </div>
            <h3 className="text-xl font-bold text-gray-900">{title}</h3>
          </div>
        </div>
        
        {/* Description */}
        <p className="text-gray-600 mb-4">{description}</p>
        
        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
            {stats.map((stat, idx) => (
              <div key={idx}>
                <p className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  {stat.value}
                </p>
                <p className="text-sm text-gray-500">{stat.label}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default GlassCard;
\`\`\``;
  }

  if (lowerMessage.includes('form')) {
    return `Here's a beautiful glass morphism form design:

\`\`\`tsx
import React, { useState } from 'react';

const GlassForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });

  return (
    <div className="relative max-w-md mx-auto">
      <div className="absolute inset-0 bg-gradient-to-r from-blue-600/30 to-purple-600/30 rounded-3xl blur-2xl" />
      
      <form className="relative bg-white/95 backdrop-blur-xl rounded-2xl p-8 shadow-2xl border border-white/50">
        <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Contact Form
        </h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Name
            </label>
            <input
              type="text"
              className="w-full px-4 py-3 bg-white/50 backdrop-blur-sm border border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
              placeholder="Your name"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <input
              type="email"
              className="w-full px-4 py-3 bg-white/50 backdrop-blur-sm border border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
              placeholder="your@email.com"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Message
            </label>
            <textarea
              className="w-full px-4 py-3 bg-white/50 backdrop-blur-sm border border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white transition-all h-32 resize-none"
              placeholder="Your message..."
              value={formData.message}
              onChange={(e) => setFormData({...formData, message: e.target.value})}
            />
          </div>
        </div>
        
        <button
          type="submit"
          className="w-full mt-6 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl shadow-lg transform transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl"
        >
          Send Message
        </button>
      </form>
    </div>
  );
};

export default GlassForm;
\`\`\``;
  }

  // Default response for current page
  return `Here's a custom design for the ${currentPage} page:

\`\`\`tsx
import React from 'react';

const ${currentPage.charAt(0).toUpperCase() + currentPage.slice(1)}Component = () => {
  return (
    <div className="space-y-6">
      {/* Glass Header */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-2xl blur-xl" />
        <div className="relative bg-white/95 backdrop-blur-xl rounded-2xl p-8 shadow-2xl border border-white/50">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            ${currentPage.charAt(0).toUpperCase() + currentPage.slice(1)} Dashboard
          </h1>
          <p className="text-gray-600 mt-2">Manage your ${currentPage} with style</p>
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map(i => (
          <div key={i} className="group">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-xl blur-lg group-hover:blur-xl transition-all" />
              <div className="relative bg-white/90 backdrop-blur-sm rounded-xl p-6 border border-white/50 shadow-lg hover:shadow-2xl transition-all">
                <h3 className="font-semibold text-gray-900 mb-2">Feature {i}</h3>
                <p className="text-gray-600 text-sm">Beautiful glass morphism design</p>
                <button className="mt-4 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm rounded-lg hover:shadow-lg transition-all">
                  Learn More
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ${currentPage.charAt(0).toUpperCase() + currentPage.slice(1)}Component;
\`\`\`

This design features:
- Glass morphism effects with backdrop blur
- Beautiful gradients and shadows
- Hover animations
- Responsive grid layout
- Modern Apple-inspired design`;
}
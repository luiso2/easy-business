import { NextRequest, NextResponse } from 'next/server';

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

export async function POST(request: NextRequest) {
  try {
    const { message, context } = await request.json();

    if (!OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 500 }
      );
    }

    // Create system prompt with context
    const systemPrompt = `You are an expert AI assistant specialized in creating HTML, CSS, and JavaScript code for subscription widgets. 
    You have access to the following context:
    - Current plans: ${JSON.stringify(context.plans)}
    - Benefits available: ${context.benefits?.length || 0}
    - Current widget configuration: ${JSON.stringify(context.widgetConfig)}
    - Has generated code: ${context.hasGeneratedCode}
    
    You are CAPABLE of:
    1. Generating complete HTML/CSS/JavaScript code for subscription widgets
    2. Creating custom styles and layouts based on user requirements
    3. Writing integration code for different frameworks (React, Vue, Angular, etc.)
    4. Providing code snippets with proper syntax highlighting
    5. Creating responsive designs that work on all devices
    
    When users ask for code or HTML:
    - ALWAYS provide complete, working code
    - Use modern best practices
    - Include comments to explain the code
    - Format code properly with syntax highlighting using markdown code blocks
    - Provide both the code AND explanation
    
    For code blocks, use markdown syntax:
    \`\`\`html
    <!-- HTML code here -->
    \`\`\`
    
    \`\`\`css
    /* CSS code here */
    \`\`\`
    
    \`\`\`javascript
    // JavaScript code here
    \`\`\`
    
    Be creative, helpful, and always provide working code when requested.`;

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
        max_tokens: 500
      })
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('OpenAI API error:', error);
      
      // Fallback to GPT-3.5 if GPT-4 fails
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
          max_tokens: 500
        })
      });

      if (!fallbackResponse.ok) {
        throw new Error('Failed to get AI response from both GPT-4 and GPT-3.5');
      }

      const fallbackData = await fallbackResponse.json();
      const aiMessage = fallbackData.choices[0].message.content;

      // Check if we should suggest generating code
      const shouldGenerateCode = message.toLowerCase().includes('generate') || 
                                message.toLowerCase().includes('create') ||
                                message.toLowerCase().includes('make') ||
                                message.toLowerCase().includes('build');

      return NextResponse.json({
        message: aiMessage,
        shouldGenerateCode: shouldGenerateCode && !context.hasGeneratedCode
      });
    }

    const data = await response.json();
    const aiMessage = data.choices[0].message.content;

    // Check if we should suggest generating code
    const shouldGenerateCode = message.toLowerCase().includes('generate') || 
                              message.toLowerCase().includes('create') ||
                              message.toLowerCase().includes('make') ||
                              message.toLowerCase().includes('build');

    return NextResponse.json({
      message: aiMessage,
      shouldGenerateCode: shouldGenerateCode && !context.hasGeneratedCode
    });

  } catch (error) {
    console.error('AI chat error:', error);
    
    // Provide helpful fallback responses with code examples
    const { message } = await request.json();
    let fallbackMessage = "I'm here to help you create the perfect subscription widget for your website. I can generate HTML, CSS, and JavaScript code for you!";

    if (message.toLowerCase().includes('html') || message.toLowerCase().includes('code') || message.toLowerCase().includes('create')) {
      fallbackMessage = `I'll create a custom subscription widget for you! Here's a complete HTML code example:

\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Subscription Plans</title>
    <style>
        .plans-container {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
            gap: 2rem;
            padding: 2rem;
            max-width: 1200px;
            margin: 0 auto;
        }
        
        .plan-card {
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(20px);
            border-radius: 1rem;
            padding: 2rem;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
            transition: transform 0.3s ease;
        }
        
        .plan-card:hover {
            transform: translateY(-5px);
        }
        
        .plan-name {
            font-size: 1.5rem;
            font-weight: bold;
            margin-bottom: 0.5rem;
        }
        
        .plan-price {
            font-size: 2.5rem;
            font-weight: 800;
            background: linear-gradient(135deg, #3B82F6, #8B5CF6);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            margin-bottom: 1rem;
        }
        
        .plan-button {
            width: 100%;
            padding: 0.75rem;
            background: linear-gradient(135deg, #3B82F6, #8B5CF6);
            color: white;
            border: none;
            border-radius: 0.5rem;
            font-weight: 600;
            cursor: pointer;
            transition: transform 0.2s;
        }
        
        .plan-button:hover {
            transform: scale(1.02);
        }
    </style>
</head>
<body>
    <div class="plans-container">
        <div class="plan-card">
            <h3 class="plan-name">Basic</h3>
            <div class="plan-price">$29</div>
            <p>Perfect for small teams</p>
            <button class="plan-button">Get Started</button>
        </div>
        
        <div class="plan-card">
            <h3 class="plan-name">Professional</h3>
            <div class="plan-price">$79</div>
            <p>For growing businesses</p>
            <button class="plan-button">Get Started</button>
        </div>
        
        <div class="plan-card">
            <h3 class="plan-name">Enterprise</h3>
            <div class="plan-price">$199</div>
            <p>For large organizations</p>
            <button class="plan-button">Contact Sales</button>
        </div>
    </div>
</body>
</html>
\`\`\`

This code creates a beautiful, responsive subscription widget with glass morphism effects. Would you like me to customize it for your specific needs?`;
    } else if (message.toLowerCase().includes('react')) {
      fallbackMessage = `Here's a React component for your subscription widget:

\`\`\`jsx
import React from 'react';
import './SubscriptionWidget.css';

const SubscriptionWidget = ({ plans }) => {
  const handleSelectPlan = (planId) => {
    window.location.href = \`/subscribe?plan=\${planId}\`;
  };

  return (
    <div className="subscription-widget">
      <h2>Choose Your Plan</h2>
      <div className="plans-grid">
        {plans.map((plan) => (
          <div key={plan.id} className="plan-card">
            {plan.recommended && (
              <span className="badge">Recommended</span>
            )}
            <h3>{plan.name}</h3>
            <div className="price">
              <span className="currency">$</span>
              <span className="amount">{plan.price}</span>
              <span className="period">/{plan.interval}</span>
            </div>
            <ul className="features">
              {plan.features.map((feature, idx) => (
                <li key={idx}>{feature}</li>
              ))}
            </ul>
            <button 
              onClick={() => handleSelectPlan(plan.id)}
              className="select-button"
            >
              Select {plan.name}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SubscriptionWidget;
\`\`\`

Would you like me to add TypeScript types or additional features?`;
    } else if (message.toLowerCase().includes('javascript') || message.toLowerCase().includes('js')) {
      fallbackMessage = `Here's a vanilla JavaScript implementation for your widget:

\`\`\`javascript
// Subscription Widget JavaScript
class SubscriptionWidget {
  constructor(containerId, plans) {
    this.container = document.getElementById(containerId);
    this.plans = plans;
    this.init();
  }

  init() {
    this.render();
    this.attachEventListeners();
  }

  render() {
    const html = \`
      <div class="widget-container">
        <h2>Select Your Plan</h2>
        <div class="plans-grid">
          \${this.plans.map(plan => this.createPlanCard(plan)).join('')}
        </div>
      </div>
    \`;
    this.container.innerHTML = html;
  }

  createPlanCard(plan) {
    return \`
      <div class="plan-card" data-plan-id="\${plan.id}">
        \${plan.recommended ? '<span class="recommended">Recommended</span>' : ''}
        <h3>\${plan.name}</h3>
        <div class="price">$\${plan.price}<span>/\${plan.interval}</span></div>
        <ul>
          \${plan.features.map(f => \`<li>\${f}</li>\`).join('')}
        </ul>
        <button class="select-btn">Choose Plan</button>
      </div>
    \`;
  }

  attachEventListeners() {
    this.container.querySelectorAll('.select-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const planId = e.target.closest('.plan-card').dataset.planId;
        this.selectPlan(planId);
      });
    });
  }

  selectPlan(planId) {
    console.log('Selected plan:', planId);
    // Redirect to subscription page
    window.location.href = \`/subscribe?plan=\${planId}\`;
  }
}

// Initialize widget
const plans = [
  { id: 1, name: 'Basic', price: 29, interval: 'month', features: ['10 Users', '100GB Storage'] },
  { id: 2, name: 'Pro', price: 79, interval: 'month', features: ['Unlimited Users', '1TB Storage'], recommended: true }
];

new SubscriptionWidget('subscription-widget', plans);
\`\`\`

Need help integrating this with your existing website?`;
    } else if (message.toLowerCase().includes('css') || message.toLowerCase().includes('style')) {
      fallbackMessage = `Here's modern CSS styling for your subscription widget:

\`\`\`css
/* Glass Morphism Subscription Widget Styles */
.widget-container {
  padding: 2rem;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.plans-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
  margin-top: 2rem;
}

.plan-card {
  position: relative;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.5);
  border-radius: 20px;
  padding: 2rem;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.plan-card:hover {
  transform: translateY(-10px);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
}

.plan-card.featured {
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(147, 51, 234, 0.1));
  border: 2px solid #3B82F6;
}

.price {
  font-size: 3rem;
  font-weight: 800;
  background: linear-gradient(135deg, #3B82F6, #8B5CF6);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 1rem 0;
}

.select-btn {
  width: 100%;
  padding: 1rem;
  background: linear-gradient(135deg, #3B82F6, #8B5CF6);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.select-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 10px 25px rgba(59, 130, 246, 0.3);
}

/* Responsive Design */
@media (max-width: 768px) {
  .plans-grid {
    grid-template-columns: 1fr;
  }
}
\`\`\`

Want me to create more advanced animations or effects?`;
    }

    return NextResponse.json({
      message: fallbackMessage,
      shouldGenerateCode: false
    });
  }
}
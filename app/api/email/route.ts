import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';

const prisma = new PrismaClient();

// Get business ID from the authenticated user
async function getBusinessId() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('token');
    
    if (!token) {
      const firstBusiness = await prisma.businesses.findFirst();
      return firstBusiness?.id || null;
    }

    const decoded = jwt.verify(token.value, process.env.JWT_SECRET || 'super-secret-jwt-key-for-development-only') as any;
    const user = await prisma.users.findUnique({
      where: { id: decoded.userId }
    });
    return user?.business_id;
  } catch (error) {
    const firstBusiness = await prisma.businesses.findFirst();
    return firstBusiness?.id || null;
  }
}

// In-memory storage for email templates (in production, use database)
const emailTemplates = new Map();

// Initialize default templates
emailTemplates.set('welcome', {
  id: 'welcome',
  name: 'Welcome Email',
  subject: 'Welcome to {{businessName}}!',
  body: `
    <h1>Welcome to {{businessName}}!</h1>
    <p>Hi {{customerName}},</p>
    <p>Thank you for joining our subscription service. We're excited to have you as part of our community!</p>
    <p>Your subscription includes:</p>
    <ul>
      <li>{{credits}} credits per month</li>
      <li>Access to exclusive benefits</li>
      <li>Priority support</li>
    </ul>
    <p>Best regards,<br>The {{businessName}} Team</p>
  `,
  variables: ['businessName', 'customerName', 'credits']
});

emailTemplates.set('subscription-confirmation', {
  id: 'subscription-confirmation',
  name: 'Subscription Confirmation',
  subject: 'Your {{planName}} subscription is active!',
  body: `
    <h1>Subscription Confirmed!</h1>
    <p>Hi {{customerName}},</p>
    <p>Your {{planName}} subscription is now active.</p>
    <p><strong>Details:</strong></p>
    <ul>
      <li>Plan: {{planName}}</li>
      <li>Price: {{price}}</li>
      <li>Credits: {{credits}}</li>
      <li>Next billing date: {{nextBillingDate}}</li>
    </ul>
    <p>Thank you for your business!</p>
  `,
  variables: ['customerName', 'planName', 'price', 'credits', 'nextBillingDate']
});

emailTemplates.set('benefit-redeemed', {
  id: 'benefit-redeemed',
  name: 'Benefit Redemption Confirmation',
  subject: 'You redeemed: {{benefitName}}',
  body: `
    <h1>Benefit Redeemed Successfully!</h1>
    <p>Hi {{customerName}},</p>
    <p>You have successfully redeemed the following benefit:</p>
    <p><strong>{{benefitName}}</strong></p>
    <p>Redemption code: <strong>{{redemptionCode}}</strong></p>
    <p>Credits used: {{creditsUsed}}</p>
    <p>Remaining balance: {{creditsBalance}}</p>
    <p>Enjoy your benefit!</p>
  `,
  variables: ['customerName', 'benefitName', 'redemptionCode', 'creditsUsed', 'creditsBalance']
});

// GET - List email templates
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const templateId = searchParams.get('id');
    
    if (templateId) {
      const template = emailTemplates.get(templateId);
      if (!template) {
        return NextResponse.json(
          { error: 'Template not found' },
          { status: 404 }
        );
      }
      return NextResponse.json({ template });
    }
    
    // Return all templates
    const templates = Array.from(emailTemplates.values());
    return NextResponse.json({
      templates,
      total: templates.length
    });

  } catch (error) {
    console.error('Error fetching email templates:', error);
    return NextResponse.json(
      { error: 'Failed to fetch templates' },
      { status: 500 }
    );
  }
}

// POST - Send email or create template
export async function POST(request: NextRequest) {
  try {
    const businessId = await getBusinessId();
    if (!businessId) {
      return NextResponse.json(
        { error: 'Business not found' },
        { status: 404 }
      );
    }

    const body = await request.json();
    
    // Check if this is a template creation request
    if (body.action === 'create-template') {
      const template = {
        id: body.id || `template-${Date.now()}`,
        name: body.name,
        subject: body.subject,
        body: body.body,
        variables: body.variables || []
      };
      
      emailTemplates.set(template.id, template);
      
      return NextResponse.json({
        success: true,
        template
      });
    }
    
    // Otherwise, send email
    const business = await prisma.businesses.findUnique({
      where: { id: businessId }
    });
    
    if (!business) {
      return NextResponse.json(
        { error: 'Business configuration not found' },
        { status: 404 }
      );
    }
    
    // Configure email transporter
    let transporter;
    
    if (business.smtp_host && business.smtp_user && business.smtp_pass) {
      // Use business SMTP settings
      transporter = nodemailer.createTransport({
        host: business.smtp_host,
        port: business.smtp_port || 587,
        secure: business.smtp_port === 465,
        auth: {
          user: business.smtp_user,
          pass: business.smtp_pass
        }
      });
    } else {
      // Use default settings (for development)
      transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: false,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS
        }
      });
    }
    
    // Process template if provided
    let subject = body.subject;
    let html = body.html || body.body;
    
    if (body.templateId) {
      const template = emailTemplates.get(body.templateId);
      if (template) {
        subject = template.subject;
        html = template.body;
        
        // Replace variables
        if (body.variables) {
          Object.entries(body.variables).forEach(([key, value]) => {
            const regex = new RegExp(`{{${key}}}`, 'g');
            subject = subject.replace(regex, value as string);
            html = html.replace(regex, value as string);
          });
        }
      }
    }
    
    // Send email
    const mailOptions = {
      from: body.from || business.email || process.env.SMTP_USER,
      to: body.to,
      subject: subject,
      html: html,
      text: body.text
    };
    
    try {
      const info = await transporter.sendMail(mailOptions);
      
      return NextResponse.json({
        success: true,
        messageId: info.messageId,
        accepted: info.accepted,
        rejected: info.rejected
      });
    } catch (emailError) {
      console.error('Email sending error:', emailError);
      return NextResponse.json({
        success: false,
        error: 'Failed to send email. Please check SMTP configuration.'
      }, { status: 500 });
    }

  } catch (error) {
    console.error('Error processing email request:', error);
    return NextResponse.json(
      { error: 'Failed to process email request' },
      { status: 500 }
    );
  }
}

// PUT - Update email template
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ...updates } = body;
    
    if (!id) {
      return NextResponse.json(
        { error: 'Template ID is required' },
        { status: 400 }
      );
    }
    
    const template = emailTemplates.get(id);
    if (!template) {
      return NextResponse.json(
        { error: 'Template not found' },
        { status: 404 }
      );
    }
    
    // Update template
    const updatedTemplate = {
      ...template,
      ...updates
    };
    
    emailTemplates.set(id, updatedTemplate);
    
    return NextResponse.json({
      success: true,
      template: updatedTemplate
    });

  } catch (error) {
    console.error('Error updating template:', error);
    return NextResponse.json(
      { error: 'Failed to update template' },
      { status: 500 }
    );
  }
}

// DELETE - Delete email template
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { error: 'Template ID is required' },
        { status: 400 }
      );
    }
    
    if (!emailTemplates.has(id)) {
      return NextResponse.json(
        { error: 'Template not found' },
        { status: 404 }
      );
    }
    
    emailTemplates.delete(id);
    
    return NextResponse.json({
      success: true,
      message: 'Template deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting template:', error);
    return NextResponse.json(
      { error: 'Failed to delete template' },
      { status: 500 }
    );
  }
}
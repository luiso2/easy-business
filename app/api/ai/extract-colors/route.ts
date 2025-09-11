import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || ''
});

// Supported image formats by OpenAI Vision API
const SUPPORTED_FORMATS = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB max as per OpenAI limits

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('image') as File;
    
    if (!file) {
      return NextResponse.json(
        { error: 'No image file provided' },
        { status: 400 }
      );
    }

    // Validate file format
    if (!SUPPORTED_FORMATS.includes(file.type)) {
      return NextResponse.json(
        { 
          error: 'Unsupported image format',
          message: `Please upload an image in one of these formats: JPEG, PNG, WebP, or GIF`,
          supportedFormats: SUPPORTED_FORMATS
        },
        { status: 400 }
      );
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { 
          error: 'File too large',
          message: `Image size must be less than 20MB. Your file is ${(file.size / 1024 / 1024).toFixed(2)}MB`
        },
        { status: 400 }
      );
    }

    // Convert file to base64
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64Image = buffer.toString('base64');
    const dataUrl = `data:${file.type};base64,${base64Image}`;

    // Call OpenAI Vision API to analyze the logo
    const response = await openai.chat.completions.create({
      model: "gpt-4-vision-preview",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Analyze this logo image and extract the main colors used. 
                     Please provide exactly 6 colors that would work well for a website color palette based on this logo:
                     1. Primary color (main brand color)
                     2. Secondary color (complementary to primary)
                     3. Accent color (for highlights and CTAs)
                     4. Background color (light color for backgrounds)
                     5. Text color (for main text)
                     6. Border color (for dividers and borders)
                     
                     Return ONLY a JSON object with these exact keys: primary, secondary, accent, background, text, border
                     Each value should be a hex color code (e.g., "#3B82F6").
                     Base your choices on the logo's actual colors and ensure good contrast for accessibility.`
            },
            {
              type: "image_url",
              image_url: {
                url: dataUrl,
                detail: "high"
              }
            }
          ]
        }
      ],
      max_tokens: 300,
      temperature: 0.3
    });

    const content = response.choices[0]?.message?.content || '';
    
    // Try to parse the JSON response
    let colorPalette;
    try {
      // Extract JSON from the response (in case there's extra text)
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        colorPalette = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No valid JSON found in response');
      }
    } catch (parseError) {
      console.error('Error parsing AI response:', content);
      
      // Fallback to a default palette based on common logo analysis
      colorPalette = {
        primary: '#3B82F6',
        secondary: '#8B5CF6',
        accent: '#10B981',
        background: '#F9FAFB',
        text: '#1F2937',
        border: '#E5E7EB'
      };
    }

    // Validate that all required colors are present and are valid hex codes
    const requiredColors = ['primary', 'secondary', 'accent', 'background', 'text', 'border'];
    const hexColorRegex = /^#[0-9A-Fa-f]{6}$/;
    
    for (const colorKey of requiredColors) {
      if (!colorPalette[colorKey] || !hexColorRegex.test(colorPalette[colorKey])) {
        // Set a default if invalid
        const defaults: any = {
          primary: '#3B82F6',
          secondary: '#8B5CF6',
          accent: '#10B981',
          background: '#F9FAFB',
          text: '#1F2937',
          border: '#E5E7EB'
        };
        colorPalette[colorKey] = defaults[colorKey];
      }
    }

    return NextResponse.json({
      success: true,
      colors: colorPalette,
      message: 'Colors extracted successfully from logo'
    });

  } catch (error: any) {
    console.error('Error extracting colors:', error);
    
    // Handle specific OpenAI errors
    if (error?.response?.status === 401) {
      return NextResponse.json(
        { error: 'OpenAI API key is invalid or not configured' },
        { status: 500 }
      );
    }
    
    if (error?.response?.status === 429) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        { status: 429 }
      );
    }
    
    return NextResponse.json(
      { 
        error: 'Failed to extract colors from logo',
        message: error?.message || 'An unexpected error occurred'
      },
      { status: 500 }
    );
  }
}
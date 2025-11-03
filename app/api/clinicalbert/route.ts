import { NextRequest, NextResponse } from 'next/server';

const API_URL = "https://router.huggingface.co/hf-inference/models/emilyalsentzer/Bio_ClinicalBERT";

export async function POST(request: NextRequest) {
  try {
    const { inputs } = await request.json();

    if (!inputs) {
      return NextResponse.json(
        { error: 'Input text is required' },
        { status: 400 }
      );
    }

    const token = process.env.HF_TOKEN;
    if (!token) {
      return NextResponse.json(
        { error: 'HF_TOKEN environment variable is not set' },
        { status: 500 }
      );
    }

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ inputs }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json(
        { error: `ClinicalBERT API error: ${errorText}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error('ClinicalBERT API error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to process request' },
      { status: 500 }
    );
  }
}


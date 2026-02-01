import { NextRequest, NextResponse } from 'next/server';
import { getExperience, updateExperience } from '../../lib/storage';

const MESHY_API_KEY = process.env.MESHY_API_KEY;
const MESHY_API_URL = 'https://api.meshy.ai/openapi/v2/text-to-3d';

export async function POST(request: NextRequest) {
  try {
    const { experienceId, objectPrompt } = await request.json();

    if (!experienceId || !objectPrompt) {
      return NextResponse.json(
        { error: 'experienceId and objectPrompt are required' },
        { status: 400 }
      );
    }

    // Check if the experience exists
    const experience = getExperience(experienceId);
    if (!experience) {
      return NextResponse.json(
        { error: 'Experience not found' },
        { status: 404 }
      );
    }

    // Check for Meshy API key
    if (!MESHY_API_KEY) {
      // For development/demo without API key, use a mock response
      console.warn('MESHY_API_KEY not set, using mock mode');

      // Update experience to processing
      updateExperience(experienceId, { status: 'processing' });

      return NextResponse.json({
        taskId: `mock-${experienceId}`,
        mode: 'mock',
      });
    }

    // Call Meshy API to start 3D generation
    const response = await fetch(MESHY_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${MESHY_API_KEY}`,
      },
      body: JSON.stringify({
        mode: 'preview', // Use preview mode for faster generation
        prompt: objectPrompt,
        art_style: 'realistic',
        should_remesh: true,
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('Meshy API error:', errorData);
      throw new Error(`Meshy API error: ${response.status}`);
    }

    const data = await response.json();
    const taskId = data.result;

    // Update experience status
    updateExperience(experienceId, { status: 'processing' });

    return NextResponse.json({
      taskId,
      mode: 'live',
    });
  } catch (error) {
    console.error('Error starting generation:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to start generation' },
      { status: 500 }
    );
  }
}

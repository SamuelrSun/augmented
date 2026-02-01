import { NextRequest, NextResponse } from 'next/server';
import { getExperience, updateExperience } from '../../lib/storage';

const MESHY_API_KEY = process.env.MESHY_API_KEY;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const experienceId = searchParams.get('experienceId');
    const taskId = searchParams.get('taskId');

    if (!experienceId || !taskId) {
      return NextResponse.json(
        { error: 'experienceId and taskId are required' },
        { status: 400 }
      );
    }

    const experience = getExperience(experienceId);
    if (!experience) {
      return NextResponse.json(
        { error: 'Experience not found' },
        { status: 404 }
      );
    }

    // Check if this is mock mode
    if (taskId.startsWith('mock-')) {
      // Simulate generation progress
      const createdAt = new Date(experience.createdAt).getTime();
      const now = Date.now();
      const elapsed = (now - createdAt) / 1000; // seconds

      // Complete after 5 seconds in mock mode
      if (elapsed >= 5) {
        // Use a sample model from Google's model-viewer examples for demo
        const updatedExperience = updateExperience(experienceId, {
          status: 'completed',
          modelUrl: 'https://modelviewer.dev/shared-assets/models/Astronaut.glb',
          thumbnailUrl: 'https://modelviewer.dev/shared-assets/models/Astronaut.png',
        });

        return NextResponse.json({
          status: 'completed',
          progress: 100,
          experience: updatedExperience,
        });
      }

      return NextResponse.json({
        status: 'processing',
        progress: Math.min(Math.round((elapsed / 5) * 100), 99),
      });
    }

    // Live mode - call Meshy API
    if (!MESHY_API_KEY) {
      return NextResponse.json(
        { error: 'MESHY_API_KEY not configured' },
        { status: 500 }
      );
    }

    const response = await fetch(
      `https://api.meshy.ai/openapi/v2/text-to-3d/${taskId}`,
      {
        headers: {
          'Authorization': `Bearer ${MESHY_API_KEY}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Meshy API error: ${response.status}`);
    }

    const data = await response.json();

    if (data.status === 'SUCCEEDED') {
      const modelUrl = data.model_urls?.glb;
      const thumbnailUrl = data.thumbnail_url;

      const updatedExperience = updateExperience(experienceId, {
        status: 'completed',
        modelUrl,
        thumbnailUrl,
      });

      return NextResponse.json({
        status: 'completed',
        progress: 100,
        experience: updatedExperience,
      });
    } else if (data.status === 'FAILED' || data.status === 'EXPIRED') {
      updateExperience(experienceId, {
        status: 'failed',
        error: 'Generation failed',
      });

      return NextResponse.json({
        status: 'failed',
        error: data.message || 'Generation failed',
      });
    }

    // Still processing
    return NextResponse.json({
      status: 'processing',
      progress: data.progress || 0,
    });
  } catch (error) {
    console.error('Error checking status:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to check status' },
      { status: 500 }
    );
  }
}

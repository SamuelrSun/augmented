import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { v4 as uuidv4 } from 'uuid';
import { ParsedPrompt, ARExperience } from '../../types';
import { saveExperience } from '../../lib/storage';

const anthropic = new Anthropic();

const SYSTEM_PROMPT = `You are an AI assistant that parses user prompts for a text-to-3D AR experience generator.

Given a user prompt describing a 3D object and an action/animation, you must extract:
1. A detailed description of the 3D object to generate (optimized for a text-to-3D AI model)
2. The animation type that best matches what the user wants

Available animation types:
- spin: Continuous rotation around an axis (good for: spinning, rotating, turning)
- bounce: Object moves up and down in a loop (good for: bouncing, jumping)
- float: Gentle bobbing up and down slowly (good for: floating, hovering, bobbing)
- pulse: Object scales larger and smaller in a loop (good for: pulsing, breathing, glowing, beating)
- wobble: Object tilts side to side (good for: wobbling, wiggling, shaking)
- orbit: Object moves in a circular path (good for: orbiting, circling)
- flip: 360-degree rotation on X-axis, then pauses (good for: flipping, backflip, frontflip)
- grow: Starts small and scales up to full size once (good for: growing, appearing, expanding)
- shrink: Starts full size and scales down (good for: shrinking, disappearing)
- none: No animation, static object

Respond with ONLY a JSON object in this exact format:
{
  "object_prompt": "detailed description optimized for 3D generation",
  "animation": "animation_type",
  "animation_params": {
    "axis": "y",
    "speed": 1.0,
    "direction": "clockwise"
  }
}

For object_prompt, enhance the description to help the 3D model generator create a better result:
- Add details about style (realistic, cartoon, stylized)
- Include material descriptions (metallic, glossy, matte)
- Mention any important visual details
- Keep it concise but descriptive

For animation_params:
- axis: "x", "y", or "z" (default "y" for most animations)
- speed: 0.5 (slow) to 2.0 (fast), default 1.0
- direction: "clockwise" or "counterclockwise" for rotations`;

export async function POST(request: NextRequest) {
  try {
    const { prompt } = await request.json();

    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      );
    }

    // Call Claude to parse the prompt
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: `Parse this prompt for a 3D AR experience: "${prompt}"`,
        },
      ],
      system: SYSTEM_PROMPT,
    });

    // Extract the text content
    const textContent = message.content.find((c) => c.type === 'text');
    if (!textContent || textContent.type !== 'text') {
      throw new Error('No text response from Claude');
    }

    // Parse the JSON response
    let parsedPrompt: ParsedPrompt;
    try {
      // Try to extract JSON from the response
      const jsonMatch = textContent.text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }
      parsedPrompt = JSON.parse(jsonMatch[0]);
    } catch {
      throw new Error('Failed to parse Claude response as JSON');
    }

    // Create a new experience
    const experienceId = uuidv4();
    const experience: ARExperience = {
      id: experienceId,
      prompt,
      parsedPrompt,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    // Save to storage
    saveExperience(experience);

    return NextResponse.json({
      parsedPrompt,
      experienceId,
    });
  } catch (error) {
    console.error('Error parsing prompt:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to parse prompt' },
      { status: 500 }
    );
  }
}

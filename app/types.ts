// Animation types supported by the platform
export type AnimationType =
  | 'spin'
  | 'bounce'
  | 'float'
  | 'pulse'
  | 'wobble'
  | 'orbit'
  | 'flip'
  | 'grow'
  | 'shrink'
  | 'none';

// Animation parameters for each type
export interface AnimationParams {
  axis?: 'x' | 'y' | 'z';
  speed?: number;
  direction?: 'clockwise' | 'counterclockwise';
  amplitude?: number;
}

// Response from Claude prompt parsing
export interface ParsedPrompt {
  object_prompt: string;
  animation: AnimationType;
  animation_params: AnimationParams;
}

// Generation status
export type GenerationStatus =
  | 'pending'
  | 'processing'
  | 'completed'
  | 'failed';

// A generated AR experience
export interface ARExperience {
  id: string;
  prompt: string;
  parsedPrompt: ParsedPrompt;
  status: GenerationStatus;
  modelUrl?: string;
  thumbnailUrl?: string;
  createdAt: string;
  error?: string;
}

// Meshy API response types
export interface MeshyTaskResponse {
  result: string;
}

export interface MeshyTaskStatus {
  id: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'SUCCEEDED' | 'FAILED' | 'EXPIRED';
  progress: number;
  model_urls?: {
    glb?: string;
    fbx?: string;
    usdz?: string;
  };
  thumbnail_url?: string;
  video_url?: string;
}

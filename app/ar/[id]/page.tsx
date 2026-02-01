'use client';

import { useEffect, useState, useRef, use } from 'react';
import { ARExperience, AnimationParams } from '../../types';

export default function ARViewerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [experience, setExperience] = useState<ARExperience | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModelViewerLoaded, setIsModelViewerLoaded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const modelViewerRef = useRef<HTMLElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Load model-viewer script
  useEffect(() => {
    const script = document.createElement('script');
    script.type = 'module';
    script.src = 'https://unpkg.com/@google/model-viewer/dist/model-viewer.min.js';
    script.onload = () => setIsModelViewerLoaded(true);
    document.head.appendChild(script);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  // Fetch experience data
  useEffect(() => {
    const fetchExperience = async () => {
      try {
        const response = await fetch(`/api/experience/${id}`);
        if (!response.ok) {
          throw new Error('Experience not found');
        }
        const data = await response.json();
        setExperience(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load experience');
      } finally {
        setIsLoading(false);
      }
    };

    fetchExperience();
  }, [id]);

  // Create model-viewer element when ready
  useEffect(() => {
    if (!isModelViewerLoaded || !containerRef.current || !experience?.modelUrl) return;

    // Create model-viewer element dynamically
    const modelViewer = document.createElement('model-viewer');
    modelViewer.setAttribute('src', experience.modelUrl);
    modelViewer.setAttribute('alt', experience.prompt);
    modelViewer.setAttribute('ar', '');
    modelViewer.setAttribute('ar-modes', 'webxr scene-viewer quick-look');
    modelViewer.setAttribute('ar-scale', 'auto');
    modelViewer.setAttribute('camera-controls', '');
    modelViewer.setAttribute('shadow-intensity', '1');
    modelViewer.setAttribute('environment-image', 'neutral');
    modelViewer.setAttribute('exposure', '1');

    if (experience.parsedPrompt.animation === 'none') {
      modelViewer.setAttribute('auto-rotate', '');
    }

    Object.assign(modelViewer.style, {
      width: '100%',
      height: '100%',
      backgroundColor: '#1a1a2e',
    });

    containerRef.current.appendChild(modelViewer);
    modelViewerRef.current = modelViewer;

    return () => {
      if (modelViewer.parentNode) {
        modelViewer.parentNode.removeChild(modelViewer);
      }
    };
  }, [isModelViewerLoaded, experience]);

  // Apply animation
  useEffect(() => {
    if (!modelViewerRef.current || !experience) return;

    const modelViewer = modelViewerRef.current;
    const animation = experience.parsedPrompt.animation;
    const animationParams: AnimationParams = experience.parsedPrompt.animation_params || {};
    const speed = animationParams.speed || 1.0;
    const startTime = Date.now();

    const applyAnimation = () => {
      const elapsed = (Date.now() - startTime) / 1000;

      switch (animation) {
        case 'spin':
          {
            const rotation = elapsed * 45 * speed;
            modelViewer.setAttribute('camera-orbit', `${rotation}deg 75deg 105%`);
          }
          break;

        case 'bounce':
          {
            const bounceY = Math.abs(Math.sin(elapsed * 3 * speed)) * 20;
            modelViewer.style.transform = `translateY(-${bounceY}px)`;
          }
          break;

        case 'float':
          {
            const floatY = Math.sin(elapsed * 1.5 * speed) * 10;
            modelViewer.style.transform = `translateY(${floatY}px)`;
          }
          break;

        case 'pulse':
          {
            const scale = 1 + Math.sin(elapsed * 2 * speed) * 0.1;
            modelViewer.style.transform = `scale(${scale})`;
          }
          break;

        case 'wobble':
          {
            const wobbleAngle = Math.sin(elapsed * 4 * speed) * 5;
            modelViewer.style.transform = `rotate(${wobbleAngle}deg)`;
          }
          break;

        case 'orbit':
          {
            const orbitAngle = elapsed * 30 * speed;
            const orbitX = Math.cos((orbitAngle * Math.PI) / 180) * 30;
            const orbitZ = Math.sin((orbitAngle * Math.PI) / 180) * 30;
            modelViewer.style.transform = `translate(${orbitX}px, 0) perspective(500px) translateZ(${orbitZ}px)`;
          }
          break;

        case 'flip':
          {
            const flipCycle = (elapsed * speed) % 3;
            if (flipCycle < 1) {
              const flipAngle = flipCycle * 360;
              modelViewer.style.transform = `perspective(500px) rotateX(${flipAngle}deg)`;
            }
          }
          break;

        case 'grow':
          {
            const growScale = Math.min(elapsed * speed * 0.5, 1);
            modelViewer.style.transform = `scale(${growScale})`;
          }
          break;

        case 'shrink':
          {
            const shrinkScale = Math.max(1 - elapsed * speed * 0.2, 0);
            modelViewer.style.transform = `scale(${shrinkScale})`;
          }
          break;

        case 'none':
        default:
          break;
      }

      animationFrameRef.current = requestAnimationFrame(applyAnimation);
    };

    if (animation !== 'none') {
      applyAnimation();
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [experience, isModelViewerLoaded]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-500 border-t-transparent mx-auto mb-4" />
          <p className="text-white">Loading AR experience...</p>
        </div>
      </div>
    );
  }

  if (error || !experience) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Experience Not Found</h1>
          <p className="text-gray-400 mb-6">{error || 'This AR experience could not be loaded.'}</p>
          <a
            href="/"
            className="inline-block px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            Create Your Own
          </a>
        </div>
      </div>
    );
  }

  if (!experience.modelUrl) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Experience Still Processing</h1>
          <p className="text-gray-400 mb-6">This AR experience is still being generated. Please check back in a moment.</p>
          <button
            onClick={() => window.location.reload()}
            className="inline-block px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            Refresh
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-10 p-4 bg-gradient-to-b from-black/50 to-transparent">
        <h1 className="text-white text-lg font-semibold truncate">
          {experience.prompt}
        </h1>
      </header>

      {/* Model Viewer */}
      <div ref={containerRef} className="w-full h-screen">
        {!isModelViewerLoaded && (
          <div className="w-full h-full flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-500 border-t-transparent" />
          </div>
        )}
      </div>

      {/* AR Button Hint */}
      <div className="absolute bottom-8 left-0 right-0 text-center z-10">
        <p className="text-white/80 text-sm mb-2">
          Tap the AR button below to view in your space
        </p>
        <div className="inline-block px-4 py-2 bg-white/10 backdrop-blur rounded-full">
          <span className="text-white text-sm">
            Move your phone to place the object
          </span>
        </div>
      </div>
    </div>
  );
}

'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimationType, AnimationParams } from '../types';

interface ModelPreviewProps {
  modelUrl: string;
  animation: AnimationType;
  animationParams?: AnimationParams;
}

export default function ModelPreview({
  modelUrl,
  animation,
  animationParams = {},
}: ModelPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const modelViewerRef = useRef<HTMLElement | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const animationFrameRef = useRef<number | null>(null);

  // Load model-viewer script and create element
  useEffect(() => {
    const script = document.createElement('script');
    script.type = 'module';
    script.src = 'https://unpkg.com/@google/model-viewer/dist/model-viewer.min.js';
    script.onload = () => {
      if (!containerRef.current) return;

      // Create model-viewer element dynamically
      const modelViewer = document.createElement('model-viewer');
      modelViewer.setAttribute('src', modelUrl);
      modelViewer.setAttribute('alt', '3D model preview');
      modelViewer.setAttribute('shadow-intensity', '1');
      modelViewer.setAttribute('environment-image', 'neutral');
      modelViewer.setAttribute('exposure', '1');
      modelViewer.setAttribute('camera-controls', '');

      if (animation === 'none') {
        modelViewer.setAttribute('auto-rotate', '');
      }

      Object.assign(modelViewer.style, {
        width: '100%',
        height: '100%',
        backgroundColor: 'transparent',
      });

      containerRef.current.appendChild(modelViewer);
      modelViewerRef.current = modelViewer;
      setIsLoaded(true);
    };
    document.head.appendChild(script);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [modelUrl, animation]);

  // Apply custom animations
  useEffect(() => {
    if (!isLoaded || !modelViewerRef.current) return;

    const modelViewer = modelViewerRef.current;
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
  }, [isLoaded, animation, animationParams]);

  return (
    <div ref={containerRef} className="w-full h-full">
      {!isLoaded && (
        <div className="w-full h-full flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-purple-500 border-t-transparent" />
        </div>
      )}
    </div>
  );
}

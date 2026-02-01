'use client';

import { useState } from 'react';
import { ARExperience } from './types';
import ModelPreview from './components/ModelPreview';
import QRCodeDisplay from './components/QRCodeDisplay';

const EXAMPLE_PROMPTS = [
  "A Coke can spinning in circles",
  "A golden trophy floating and bobbing up and down",
  "A cartoon dog doing a backflip",
  "A treasure chest that opens and closes",
  "A pink donut slowly rotating",
  "A basketball bouncing up and down",
  "A crystal skull with glowing eyes pulsing",
];

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [experience, setExperience] = useState<ARExperience | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState('');

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setIsGenerating(true);
    setError(null);
    setExperience(null);
    setStatusMessage('Parsing your prompt...');

    try {
      // Step 1: Parse the prompt with Claude
      const parseResponse = await fetch('/api/parse-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });

      if (!parseResponse.ok) {
        throw new Error('Failed to parse prompt');
      }

      const { parsedPrompt, experienceId } = await parseResponse.json();
      setStatusMessage('Generating your 3D object... This may take 30-90 seconds.');

      // Step 2: Generate the 3D model
      const generateResponse = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          experienceId,
          objectPrompt: parsedPrompt.object_prompt,
        }),
      });

      if (!generateResponse.ok) {
        throw new Error('Failed to start 3D generation');
      }

      const { taskId } = await generateResponse.json();

      // Step 3: Poll for completion
      let completed = false;
      let pollCount = 0;
      const maxPolls = 120; // 2 minutes max with 1 second intervals

      while (!completed && pollCount < maxPolls) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
        pollCount++;

        const statusResponse = await fetch(
          `/api/status?experienceId=${experienceId}&taskId=${taskId}`
        );

        if (!statusResponse.ok) {
          throw new Error('Failed to check generation status');
        }

        const status = await statusResponse.json();

        if (status.status === 'completed') {
          completed = true;
          setExperience(status.experience);
          setStatusMessage('');
        } else if (status.status === 'failed') {
          throw new Error(status.error || 'Generation failed');
        } else {
          setStatusMessage(
            `Generating your 3D object... ${status.progress || 0}% complete`
          );
        }
      }

      if (!completed) {
        throw new Error('Generation timed out. Please try again.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExampleClick = (example: string) => {
    setPrompt(example);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleGenerate();
    }
  };

  const arUrl = experience
    ? `${typeof window !== 'undefined' ? window.location.origin : ''}/ar/${experience.id}`
    : null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        {/* Header */}
        <header className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">
            Text to AR
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Describe a 3D object and an action. We&apos;ll generate it and let you view
            it in augmented reality on your phone.
          </p>
        </header>

        {/* Main Input Section */}
        <div className="bg-gray-800/50 rounded-2xl p-6 md:p-8 mb-8 backdrop-blur-sm border border-gray-700">
          <div className="mb-6">
            <label
              htmlFor="prompt"
              className="block text-sm font-medium text-gray-300 mb-2"
            >
              Describe your 3D object and what it should do:
            </label>
            <textarea
              id="prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="A golden trophy floating and bobbing up and down..."
              className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
              rows={3}
              disabled={isGenerating}
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={isGenerating || !prompt.trim()}
            className="w-full py-4 px-6 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl font-semibold text-lg hover:from-purple-600 hover:to-pink-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:from-purple-500 disabled:hover:to-pink-500"
          >
            {isGenerating ? 'Generating...' : 'Generate AR Experience'}
          </button>

          {/* Example Prompts */}
          <div className="mt-6">
            <p className="text-sm text-gray-400 mb-3">Try an example:</p>
            <div className="flex flex-wrap gap-2">
              {EXAMPLE_PROMPTS.slice(0, 4).map((example, index) => (
                <button
                  key={index}
                  onClick={() => handleExampleClick(example)}
                  disabled={isGenerating}
                  className="px-3 py-1.5 text-sm bg-gray-700/50 hover:bg-gray-600/50 rounded-full border border-gray-600 transition-colors disabled:opacity-50"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Loading State */}
        {isGenerating && (
          <div className="bg-gray-800/50 rounded-2xl p-8 mb-8 backdrop-blur-sm border border-gray-700 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-purple-500 border-t-transparent mb-4"></div>
            <p className="text-gray-300">{statusMessage}</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-900/30 rounded-2xl p-6 mb-8 border border-red-700 text-center">
            <p className="text-red-300">{error}</p>
            <button
              onClick={() => setError(null)}
              className="mt-4 px-4 py-2 bg-red-800/50 hover:bg-red-700/50 rounded-lg transition-colors"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Result Section */}
        {experience && experience.modelUrl && (
          <div className="bg-gray-800/50 rounded-2xl p-6 md:p-8 backdrop-blur-sm border border-gray-700">
            <h2 className="text-2xl font-bold mb-6 text-center">
              Your AR Experience is Ready!
            </h2>

            <div className="grid md:grid-cols-2 gap-8">
              {/* 3D Preview */}
              <div>
                <h3 className="text-lg font-medium mb-3 text-gray-300">
                  3D Preview
                </h3>
                <div className="aspect-square bg-gray-900 rounded-xl overflow-hidden">
                  <ModelPreview
                    modelUrl={experience.modelUrl}
                    animation={experience.parsedPrompt.animation}
                    animationParams={experience.parsedPrompt.animation_params}
                  />
                </div>
                <p className="text-sm text-gray-500 mt-2 text-center">
                  Drag to rotate, scroll to zoom
                </p>
              </div>

              {/* QR Code and Link */}
              <div className="flex flex-col">
                <h3 className="text-lg font-medium mb-3 text-gray-300">
                  View in AR on Your Phone
                </h3>
                <div className="flex-1 flex flex-col items-center justify-center bg-white rounded-xl p-6">
                  {arUrl && <QRCodeDisplay url={arUrl} />}
                </div>
                <div className="mt-4">
                  <p className="text-sm text-gray-400 mb-2">Or copy this link:</p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      readOnly
                      value={arUrl || ''}
                      className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-sm text-gray-300"
                    />
                    <button
                      onClick={() => arUrl && navigator.clipboard.writeText(arUrl)}
                      className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors text-sm"
                    >
                      Copy
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Mobile Direct Link */}
            <div className="mt-8 text-center md:hidden">
              <a
                href={arUrl || '#'}
                className="inline-block px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl font-semibold text-lg hover:from-purple-600 hover:to-pink-600 transition-all"
              >
                Open AR Experience
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

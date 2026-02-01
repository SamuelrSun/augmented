# Text to AR

A web app where you type a prompt describing a 3D object and an action, and the platform generates that 3D object, applies the animation, and produces a live link. Open the link on your phone, grant camera access, and see the 3D object with its animation floating in the real world through your camera.

## Features

- **Simple Prompt Interface**: Type natural language prompts like "A Coke can spinning in circles" or "A golden trophy floating and bobbing up and down"
- **AI-Powered Parsing**: Uses Claude to understand your prompt and extract the object description and desired animation
- **3D Model Generation**: Integrates with Meshy API to generate 3D models from text descriptions
- **Procedural Animations**: Supports spin, bounce, float, pulse, wobble, orbit, flip, grow, shrink animations
- **AR Viewing**: View generated objects in augmented reality on your phone using model-viewer
- **QR Code Sharing**: Easily share AR experiences via QR code

## The Flow

1. **User Opens the Web App** - Simple interface with a text input and example prompts
2. **User Types a Prompt** - Describe what you want (object + action)
3. **Click Generate** - AI parses the prompt and generates a 3D model (30-90 seconds)
4. **View Result** - 3D preview in browser with orbit controls
5. **Open on Phone** - Scan QR code or copy link to view in AR
6. **AR Experience** - Object appears in the real world through your camera

## Supported Animations

| Animation | Description |
|-----------|-------------|
| Spin/Rotate | Continuous rotation around Y-axis |
| Bounce | Object moves up and down in a loop |
| Float/Hover | Gentle bobbing up and down |
| Pulse/Breathe | Object scales larger and smaller |
| Wobble | Object tilts side to side |
| Orbit | Object moves in a circular path |
| Flip | 360-degree rotation on X-axis |
| Grow | Starts small and scales up |
| Shrink | Starts full size and scales down |
| None/Static | No animation |

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Environment Variables

Create a `.env.local` file with:

```bash
# Required for prompt parsing
ANTHROPIC_API_KEY=your_anthropic_api_key

# Required for 3D model generation
MESHY_API_KEY=your_meshy_api_key
```

Get your API keys from:
- Anthropic API: https://console.anthropic.com/
- Meshy API: https://www.meshy.ai/

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser.

### Production Build

```bash
npm run build
npm start
```

## Tech Stack

- **Framework**: Next.js 16 with App Router
- **Styling**: Tailwind CSS
- **3D Rendering**: Google model-viewer
- **AI**: Claude API (Anthropic)
- **3D Generation**: Meshy API
- **QR Codes**: qrcode library

## Demo Mode

If you don't have a Meshy API key configured, the app runs in demo mode and uses a sample 3D model (astronaut) for testing the flow.

## Architecture

```
app/
├── page.tsx              # Main prompt input page
├── types.ts              # TypeScript type definitions
├── lib/
│   └── storage.ts        # In-memory storage for experiences
├── components/
│   ├── ModelPreview.tsx  # 3D model preview with animations
│   └── QRCodeDisplay.tsx # QR code generator
├── api/
│   ├── parse-prompt/     # Claude API for prompt parsing
│   ├── generate/         # Meshy API for 3D generation
│   ├── status/           # Generation status polling
│   └── experience/[id]/  # Get experience data
└── ar/[id]/
    └── page.tsx          # AR viewer page for mobile
```

## License

MIT

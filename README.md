# Consigli Take Home Test

Interactive ceiling grid editor with drag & drop components (Lights, Air Supply, Air Return, Smoke Detectors), grid panning, zoom, and invalid cell visualization. Handles 1000x1000 grids efficiently via PixiJS GPU acceleration.

## Features Implemented

- Components: Add/Drag/Remove Lights, Air Supply, Air Return, Smoke Detectors
- Drag & Drop: Snap to grid cells
- Grid Panning: Drag to pan entire grid
- Zoom: Mouse wheel + buttons (0.1x - 10x)
- Invalid Cells: Gray cells with X marks
- Performance: Handles 1000x1000 grids (PixiJS GPU rendering)

## Tech Stack

- Turborepo
- React 19 + Vite
- TypeScript
- TailwindCSS
- Shadcn
- PixiJS
- Lodash

## Prerequisites

The node and pnpm version used to build this project

```bash
Node v23.11.0
pnpm v9.0.0
```

## Getting Start

Install dependencies:

```bash
pnpm install
```

Run the development server:

```bash
pnpm dev
```

Dev server will run at http://localhost:5173/

## Available Scripts

- pnpm dev - Start development server
- pnpm lint - Run ESLint
- pnpm tsCheck - Run TypeScript type checking

### Future Enhancements

- Ruler for 0.6m scale visualization
- Auto-center viewport on load
- Unit/E2E tests (Vitest/Playwright)
- Enhanced component graphics

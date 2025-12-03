import React, { useCallback, useRef, useState } from "react";
import { Application, extend } from "@pixi/react";
import { Container, Graphics } from "pixi.js";

// Register classes
extend({ Container, Graphics });

interface GridCanvasProps {
  cols: number;
  rows: number;
  cellSize: number;
}

export const GridCanvas: React.FC<GridCanvasProps> = ({
  cols,
  rows,
  cellSize,
}) => {
  const containerRef = useRef<Container>(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const drawGrid = useCallback(
    (g: Graphics) => {
      g.clear();
      g.setStrokeStyle({ width: 1, color: 0xffffff, alpha: 1 });

      for (let x = 0; x <= cols; x++) {
        g.moveTo(x * cellSize, 0);
        g.lineTo(x * cellSize, rows * cellSize);
      }
      for (let y = 0; y <= rows; y++) {
        g.moveTo(0, y * cellSize);
        g.lineTo(cols * cellSize, y * cellSize);
      }

      g.stroke();
    },
    [cols, rows, cellSize]
  );

  // Handle mouse drag
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !containerRef.current) return;

    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;

    containerRef.current.x += dx;
    containerRef.current.y += dy;

    dragStart.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = () => setIsDragging(false);

  return (
    <div
      className="w-screen h-screen overflow-hidden"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      <Application
        autoStart
        width={window.innerWidth}
        height={window.innerHeight}
        backgroundColor={0x1a1a1a}
        resolution={window.devicePixelRatio || 1}
      >
        <pixiContainer ref={containerRef} x={0} y={0}>
          <pixiGraphics draw={drawGrid} />
        </pixiContainer>
      </Application>
    </div>
  );
};

import React, { useCallback, useState, useEffect, useRef } from "react";
import { Application, extend } from "@pixi/react";
import { Container, Graphics } from "pixi.js";

interface GridCanvasProps {
  cols: number;
  rows: number;
  cellSize: number;
}

extend({ Container, Graphics });

export const GridCanvas: React.FC<GridCanvasProps> = ({
  cols,
  rows,
  cellSize,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const containerDivRef = useRef<HTMLDivElement>(null);

  const drawGrid = useCallback(
    (g: Graphics) => {
      g.clear();

      // Draw vertical lines
      for (let x = 0; x <= cols; x++) {
        g.moveTo(x * cellSize, 0);
        g.lineTo(x * cellSize, rows * cellSize);
      }

      // Draw horizontal lines
      for (let y = 0; y <= rows; y++) {
        g.moveTo(0, y * cellSize);
        g.lineTo(cols * cellSize, y * cellSize);
      }

      g.stroke({ width: 0.5, color: 0x888888, alpha: 1 });
    },
    [cols, rows, cellSize]
  );

  // Add wheel event listener with passive: false
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const factor = e.deltaY > 0 ? 0.9 : 1.1;
      const newZoom = Math.max(0.1, Math.min(zoom * factor, 10));
      setZoom(newZoom);
    };

    const div = containerDivRef.current;
    if (div) {
      div.addEventListener("wheel", handleWheel, { passive: false });
    }

    return () => {
      if (div) {
        div.removeEventListener("wheel", handleWheel);
      }
    };
  }, [zoom]);

  // Drag handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;

    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;

    setPosition((prev) => ({
      x: prev.x + dx,
      y: prev.y + dy,
    }));

    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = () => setIsDragging(false);

  const zoomIn = () => {
    const newZoom = Math.min(zoom * 1.1, 10);
    setZoom(newZoom);
  };

  const zoomOut = () => {
    const newZoom = Math.max(zoom * 0.9, 0.1);
    setZoom(newZoom);
  };

  return (
    <div
      ref={containerDivRef}
      className="w-screen h-screen overflow-hidden"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      {/* Zoom Controls */}
      <div className="absolute top-4 left-4 flex flex-col items-center gap-2 z-10">
        <button
          className="bg-gray-800 text-white px-3 py-1 rounded hover:bg-gray-700"
          onClick={zoomIn}
        >
          +
        </button>
        <span className="text-white text-sm">{`${Math.round(zoom * 100)}%`}</span>
        <button
          className="bg-gray-800 text-white px-3 py-1 rounded hover:bg-gray-700"
          onClick={zoomOut}
        >
          -
        </button>
      </div>

      <Application
        width={window.innerWidth}
        height={window.innerHeight}
        backgroundColor={0x1a1a1a}
        resolution={window.devicePixelRatio || 1}
      >
        <pixiContainer
          x={position.x}
          y={position.y}
          scale={{ x: zoom, y: zoom }}
        >
          <pixiGraphics draw={drawGrid} />
        </pixiContainer>
      </Application>
    </div>
  );
};

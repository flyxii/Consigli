import React, { useCallback, useState, useEffect, useRef } from "react";
import { Application, extend } from "@pixi/react";
import { Container, Graphics } from "pixi.js";
import { ComponentType, ComponentItem } from "../types";
import { COMPONENT_CONFIG } from "../utils/const";
import { ComponentCircle } from "./ComponentCircle";
import { Controls } from "./Controls";

extend({ Container, Graphics });

interface GridCanvasProps {
  cols: number;
  rows: number;
  cellSize: number;
  invalidCells?: { x: number; y: number }[];
}

export const GridCanvas: React.FC<GridCanvasProps> = ({
  cols,
  rows,
  cellSize,
  invalidCells = [],
}) => {
  const [components, setComponents] = useState<ComponentItem[]>([]);
  const [zoom, setZoom] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const containerDivRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const isDraggingGrid = useRef(false);

  const draggingCircleRef = useRef<{
    id: string;
    offsetX: number;
    offsetY: number;
    currentX: number;
    currentY: number;
  } | null>(null);

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [clickedId, setClickedId] = useState<string | null>(null);
  const [hoveredCrossId, setHoveredCrossId] = useState<string | null>(null);

  const isCellInvalid = useCallback(
    (x: number, y: number) => {
      return invalidCells.some((cell) => cell.x === x && cell.y === y);
    },
    [invalidCells]
  );

  const drawGrid = useCallback(
    (g: Graphics) => {
      g.clear();

      // Draw invalid cells first
      invalidCells.forEach(({ x, y }) => {
        g.rect(x * cellSize, y * cellSize, cellSize, cellSize).fill({
          color: 0x444444,
          alpha: 0.5,
        });

        // Draw cross in invalid cell
        const centerX = x * cellSize + cellSize / 2;
        const centerY = y * cellSize + cellSize / 2;
        const crossSize = cellSize / 3;

        g.setStrokeStyle({ width: 2, color: 0x666666 });
        g.moveTo(centerX - crossSize, centerY - crossSize);
        g.lineTo(centerX + crossSize, centerY + crossSize);
        g.moveTo(centerX + crossSize, centerY - crossSize);
        g.lineTo(centerX - crossSize, centerY + crossSize);
        g.stroke();
      });

      // Draw grid lines
      g.setStrokeStyle({ width: 0.5, color: 0x888888 });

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
    [invalidCells, cellSize, cols, rows]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (draggingCircleRef.current) return;
    isDraggingGrid.current = true;
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingGrid.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;

    setPosition((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = () => {
    isDraggingGrid.current = false;
  };

  const zoomIn = () => setZoom((prev) => Math.min(prev * 1.1, 10));
  const zoomOut = () => setZoom((prev) => Math.max(prev * 0.9, 0.1));

  useEffect(() => {
    const div = containerDivRef.current;
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const factor = e.deltaY > 0 ? 0.9 : 1.1;
      setZoom((prev) => Math.max(0.1, Math.min(prev * factor, 10)));
    };

    if (div) div.addEventListener("wheel", handleWheel, { passive: false });
    return () => div?.removeEventListener("wheel", handleWheel);
  }, []);

  const addComponent = (type: ComponentType) => {
    let x = 0;
    let y = 0;

    while (true) {
      const exists = components.some((c) => c.x === x && c.y === y);
      const invalid = isCellInvalid(x, y);
      if (!exists && !invalid) break;

      x++;
      if (x >= cols) {
        x = 0;
        y++;
      }

      if (y >= rows) return;
    }
    setComponents((prev) => [
      ...prev,
      { id: Date.now().toString(), x, y, type },
    ]);
  };

  const removeComponentById = (id: string) =>
    setComponents((prev) => prev.filter((c) => c.id !== id));

  return (
    <div
      ref={containerDivRef}
      className="w-screen h-screen overflow-hidden relative bg-gray-900"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      <Controls
        zoom={zoom}
        zoomIn={zoomIn}
        zoomOut={zoomOut}
        addComponent={addComponent}
      />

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

          {components.map((c) => {
            const config = COMPONENT_CONFIG[c.type];
            return (
              <ComponentCircle
                key={c.id}
                c={c}
                cellSize={cellSize}
                config={config}
                draggingCircleRef={draggingCircleRef}
                hoveredId={hoveredId}
                clickedId={clickedId}
                hoveredCrossId={hoveredCrossId}
                setHoveredId={setHoveredId}
                setHoveredCrossId={setHoveredCrossId}
                setClickedId={setClickedId}
                setComponents={setComponents}
                isCellInvalid={isCellInvalid}
                removeComponentById={removeComponentById}
              />
            );
          })}
        </pixiContainer>
      </Application>
    </div>
  );
};

export default GridCanvas;

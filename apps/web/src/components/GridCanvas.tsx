/* eslint-disable tseslint/no-explicit-any */
/* eslint-disable react/no-unknown-property */
import React, { useCallback, useState, useEffect, useRef } from "react";
import { Application, extend } from "@pixi/react";
import { Container, Graphics, Circle } from "pixi.js";

extend({ Container, Graphics });

enum ComponentType {
  LIGHT = "LIGHT",
  AIR_SUPPLY = "AIR_SUPPLY",
  AIR_RETURN = "AIR_RETURN",
  SMOKE_DETECTOR = "SMOKE_DETECTOR",
}

interface ComponentItem {
  id: string;
  x: number;
  y: number;
  type: ComponentType;
}

const COMPONENT_CONFIG = {
  [ComponentType.LIGHT]: {
    color: 0xffff00,
    activeColor: 0xffff99,
    label: "Light",
  },
  [ComponentType.AIR_SUPPLY]: {
    color: 0x00aaff,
    activeColor: 0x66ccff,
    label: "Air Supply",
  },
  [ComponentType.AIR_RETURN]: {
    color: 0xff6600,
    activeColor: 0xff9944,
    label: "Air Return",
  },
  [ComponentType.SMOKE_DETECTOR]: {
    color: 0xff0000,
    activeColor: 0xff6666,
    label: "Smoke Detector",
  },
};

interface Controls {
  zoom: number;
  zoomIn: () => void;
  zoomOut: () => void;
  addComponent: (type: ComponentType) => void;
}

const Controls: React.FC<Controls> = ({
  zoom,
  zoomIn,
  zoomOut,
  addComponent,
}) => (
  <div className="absolute top-4 left-4 z-10 flex flex-col gap-2 bg-gray-800 p-3 rounded-lg shadow-lg">
    <div className="grid grid-cols-2 gap-2">
      <button
        onClick={() => addComponent(ComponentType.LIGHT)}
        className="px-3 py-2 bg-yellow-500 text-black rounded hover:bg-yellow-600 transition text-sm font-medium"
      >
        + Light
      </button>
      <button
        onClick={() => addComponent(ComponentType.AIR_SUPPLY)}
        className="px-3 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition text-sm font-medium"
      >
        + Air Supply
      </button>
      <button
        onClick={() => addComponent(ComponentType.AIR_RETURN)}
        className="px-3 py-2 bg-orange-500 text-white rounded hover:bg-orange-600 transition text-sm font-medium"
      >
        + Air Return
      </button>
      <button
        onClick={() => addComponent(ComponentType.SMOKE_DETECTOR)}
        className="px-3 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition text-sm font-medium"
      >
        + Smoke Det.
      </button>
    </div>

    <div className="border-t border-gray-600 pt-2 mt-1">
      <div className="flex gap-2 items-center">
        <button
          onClick={zoomOut}
          className="px-3 py-1 bg-gray-700 text-white rounded hover:bg-gray-600 transition"
        >
          -
        </button>
        <span className="text-white text-sm w-16 text-center">
          {Math.round(zoom * 100)}%
        </span>
        <button
          onClick={zoomIn}
          className="px-3 py-1 bg-gray-700 text-white rounded hover:bg-gray-600 transition"
        >
          +
        </button>
      </div>
    </div>
  </div>
);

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
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const containerDivRef = useRef<HTMLDivElement>(null);

  // Dragging state stored in refs to avoid re-renders
  const draggingCircleRef = useRef<{
    id: string;
    offsetX: number;
    offsetY: number;
    currentX: number;
    currentY: number;
  } | null>(null);

  const clickedDeleteRef = useRef(false);

  const [components, setComponents] = useState<ComponentItem[]>([]);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [clickedId, setClickedId] = useState<string | null>(null);

  // Helper function to check if a cell is invalid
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
    [cols, rows, cellSize, invalidCells]
  );

  // Grid drag
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (draggingCircleRef.current) return;
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || draggingCircleRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setPosition((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = () => {
    if (!draggingCircleRef.current) setIsDragging(false);
  };

  // Zoom
  const zoomIn = () => setZoom((prev) => Math.min(prev * 1.1, 10));
  const zoomOut = () => setZoom((prev) => Math.max(prev * 0.9, 0.1));

  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const factor = e.deltaY > 0 ? 0.9 : 1.1;
      setZoom((prev) => Math.max(0.1, Math.min(prev * factor, 10)));
    };
    const div = containerDivRef.current;
    if (div) div.addEventListener("wheel", handleWheel, { passive: false });
    return () => div?.removeEventListener("wheel", handleWheel);
  }, []);

  // Add component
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

  // Remove component
  const removeComponentById = (id: string) => {
    setComponents((prev) => prev.filter((c) => c.id !== id));
  };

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
            const r = cellSize / 3;
            const config = COMPONENT_CONFIG[c.type];

            // Use dragging position if this component is being dragged
            let centerX = c.x * cellSize + cellSize / 2;
            let centerY = c.y * cellSize + cellSize / 2;

            if (draggingCircleRef.current?.id === c.id) {
              centerX = draggingCircleRef.current.currentX;
              centerY = draggingCircleRef.current.currentY;
            }

            const isDragging = draggingCircleRef.current?.id === c.id;
            const isHovered = hoveredId === c.id;
            const isClicked = clickedId === c.id;

            return (
              <pixiContainer
                key={c.id}
                x={centerX}
                y={centerY}
                eventMode="static"
                cursor="pointer"
                interactive={true}
                hitArea={new Circle(0, 0, r)}
                onPointerEnter={() => {
                  if (!draggingCircleRef.current) {
                    setHoveredId(c.id);
                  }
                }}
                onPointerLeave={() => {
                  setHoveredId(null);
                }}
                onPointerDown={(e: {
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  data: { getLocalPosition: (arg0: any) => any };
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  currentTarget: { parent: any };
                  stopPropagation: () => void;
                }) => {
                  if (clickedDeleteRef.current) {
                    clickedDeleteRef.current = false;
                    return;
                  }

                  const localPos = e.data.getLocalPosition(
                    e.currentTarget.parent
                  );

                  e.stopPropagation();

                  setClickedId(c.id);
                  setTimeout(() => setClickedId(null), 150);

                  draggingCircleRef.current = {
                    id: c.id,
                    offsetX: centerX - localPos.x,
                    offsetY: centerY - localPos.y,
                    currentX: centerX,
                    currentY: centerY,
                  };
                }}
                onGlobalPointerMove={(e: {
                  data: { getLocalPosition: (arg0: any) => any };
                  currentTarget: { parent: any; x: number; y: number };
                }) => {
                  if (
                    !draggingCircleRef.current ||
                    draggingCircleRef.current.id !== c.id
                  )
                    return;

                  const localPos = e.data.getLocalPosition(
                    e.currentTarget.parent
                  );

                  draggingCircleRef.current.currentX =
                    localPos.x + draggingCircleRef.current.offsetX;
                  draggingCircleRef.current.currentY =
                    localPos.y + draggingCircleRef.current.offsetY;

                  // Force position update
                  e.currentTarget.x = draggingCircleRef.current.currentX;
                  e.currentTarget.y = draggingCircleRef.current.currentY;
                }}
                onPointerUp={(e: { stopPropagation: () => void }) => {
                  if (
                    !draggingCircleRef.current ||
                    draggingCircleRef.current.id !== c.id
                  )
                    return;

                  e.stopPropagation();

                  // Calculate snapped grid position
                  const gridX = Math.round(
                    (draggingCircleRef.current.currentX - cellSize / 2) /
                      cellSize
                  );
                  const gridY = Math.round(
                    (draggingCircleRef.current.currentY - cellSize / 2) /
                      cellSize
                  );

                  // Check if target cell is invalid
                  if (isCellInvalid(gridX, gridY)) {
                    // Snap back to original position if trying to drop on invalid cell
                    setComponents((prev) => [...prev]);
                  } else {
                    // Update component position
                    setComponents((prev) =>
                      prev.map((comp) =>
                        comp.id === c.id
                          ? { ...comp, x: gridX, y: gridY }
                          : comp
                      )
                    );
                  }

                  draggingCircleRef.current = null;
                }}
                onPointerUpOutside={() => {
                  if (
                    !draggingCircleRef.current ||
                    draggingCircleRef.current.id !== c.id
                  )
                    return;

                  // Calculate snapped grid position
                  const gridX = Math.round(
                    (draggingCircleRef.current.currentX - cellSize / 2) /
                      cellSize
                  );
                  const gridY = Math.round(
                    (draggingCircleRef.current.currentY - cellSize / 2) /
                      cellSize
                  );

                  // Check if target cell is invalid
                  if (isCellInvalid(gridX, gridY)) {
                    // Snap back to original position if trying to drop on invalid cell
                    setComponents((prev) => [...prev]);
                  } else {
                    // Update component position
                    setComponents((prev) =>
                      prev.map((comp) =>
                        comp.id === c.id
                          ? { ...comp, x: gridX, y: gridY }
                          : comp
                      )
                    );
                  }

                  draggingCircleRef.current = null;
                }}
              >
                {/* Circle */}
                <pixiGraphics
                  draw={(g) => {
                    g.clear();

                    let fillColor = config.color;
                    let scale = 1;

                    // Priority: clicked > dragging > hovered > default
                    if (isClicked) {
                      scale = 0.9;
                      fillColor = config.activeColor;
                    } else if (isDragging) {
                      fillColor = config.activeColor;
                    } else if (isHovered) {
                      scale = 1.1;
                      fillColor = config.activeColor;
                    }

                    g.circle(0, 0, r * scale).fill({
                      color: fillColor,
                    });

                    // Add glow effect on hover
                    if (isHovered && !isDragging && !isClicked) {
                      g.circle(0, 0, r * 1.2).stroke({
                        width: 2,
                        color: fillColor,
                        alpha: 0.5,
                      });
                    }
                  }}
                />

                {/* Delete button */}
                <pixiContainer
                  x={r - 4}
                  y={-r + 4}
                  eventMode="static"
                  cursor="pointer"
                  interactive={true}
                  onPointerDown={(e: { stopPropagation: () => void }) => {
                    e.stopPropagation();
                    removeComponentById(c.id);
                  }}
                  onPointerUp={(e: { stopPropagation: () => void }) => {
                    e.stopPropagation();
                  }}
                >
                  <pixiGraphics
                    draw={(g) => {
                      g.clear();
                      // Background circle for better hitbox
                      g.circle(0, 0, 6).fill({ color: 0x000000, alpha: 0.5 });
                      // X icon
                      g.setStrokeStyle({ width: 2, color: 0xffffff });
                      const size = 3;
                      g.moveTo(-size, -size);
                      g.lineTo(size, size);
                      g.moveTo(size, -size);
                      g.lineTo(-size, size);
                      g.stroke();
                    }}
                  />
                </pixiContainer>
              </pixiContainer>
            );
          })}
        </pixiContainer>
      </Application>
    </div>
  );
};

export default GridCanvas;

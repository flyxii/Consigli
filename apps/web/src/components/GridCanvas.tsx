import React, { useCallback, useRef } from "react";
import { Application, extend } from "@pixi/react";
import { Container, Graphics } from "pixi.js";
import { find } from "lodash";
import { useGridDrag, useGridZoom, useComponents } from "../hooks";
import { drawGrid } from "../utils/pixi";
import { Position, DraggingCircle } from "../types";
import { COMPONENT_CONFIG } from "../utils/const";
import { ComponentCircle } from "./ComponentCircle";
import { Controls } from "./Controls";

extend({ Container, Graphics });

interface GridCanvasProps {
  cols: number;
  rows: number;
  cellSize: number;
  invalidCells?: Position[];
}

export const GridCanvas: React.FC<GridCanvasProps> = ({
  cols,
  rows,
  cellSize,
  invalidCells = [],
}) => {
  const containerDivRef = useRef<HTMLDivElement>(null);
  const draggingCircleRef = useRef<DraggingCircle | null>(null);

  const isCellInvalid = useCallback(
    (x: number, y: number) => Boolean(find(invalidCells, { x, y })),
    [invalidCells]
  );

  const { position, handlePointerDown, handlePointerMove, handlePointerUp } =
    useGridDrag(draggingCircleRef);
  const { zoom, zoomIn, zoomOut } = useGridZoom(containerDivRef);
  const { components, setComponents, addComponent, removeComponentById } =
    useComponents(cols, rows, isCellInvalid, draggingCircleRef);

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
          <pixiGraphics
            draw={(g) => drawGrid(g, invalidCells, cellSize, cols, rows)}
          />

          {components.map((c) => {
            return (
              <ComponentCircle
                key={c.id}
                component={c}
                cellSize={cellSize}
                colors={COMPONENT_CONFIG[c.type]}
                draggingCircleRef={draggingCircleRef}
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

import React, { useState } from "react";
import { drawCircle, drawCross } from "../utils/pixi";
import { useComponentDrag } from "../hooks";
import type { ComponentItem, ComponentColors, DraggingCircle } from "../types";
import type { FederatedPointerEvent } from "pixi.js";

interface ComponentCircleProps {
  component: ComponentItem;
  cellSize: number;
  colors: ComponentColors;
  draggingCircleRef: React.RefObject<DraggingCircle | null>;
  setComponents: React.Dispatch<React.SetStateAction<ComponentItem[]>>;
  isCellInvalid: (x: number, y: number) => boolean;
  removeComponentById: (id: string) => void;
}

export const ComponentCircle: React.FC<ComponentCircleProps> = ({
  component,
  cellSize,
  colors,
  draggingCircleRef,
  setComponents,
  isCellInvalid,
  removeComponentById,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [clickedId, setClickedId] = useState<string | null>(null);
  const [hoveredCrossId, setHoveredCrossId] = useState<string | null>(null);

  const { pos, id } = component;
  const radius = cellSize / 3;

  const baseX = pos.x * cellSize + cellSize / 2;
  const baseY = pos.y * cellSize + cellSize / 2;

  const drag = draggingCircleRef.current;
  const isDragging = drag?.id === id;
  const isHovered = hoveredId === id;
  const isClicked = clickedId === id;

  const centerX = isDragging ? drag!.current.x : baseX;
  const centerY = isDragging ? drag!.current.y : baseY;

  const { handlePointerDown, handleGlobalPointerMove, handleDrop } =
    useComponentDrag({
      component,
      centerX,
      centerY,
      draggingCircleRef,
      setClickedId,
      setComponents,
      cellSize,
      isCellInvalid,
    });

  return (
    <pixiContainer
      x={centerX}
      y={centerY}
      eventMode="static"
      cursor="pointer"
      onPointerEnter={() => !draggingCircleRef.current && setHoveredId(id)}
      onPointerLeave={() => setHoveredId(null)}
      onPointerDown={handlePointerDown}
      onGlobalPointerMove={handleGlobalPointerMove}
      onPointerUp={handleDrop}
    >
      <pixiGraphics
        draw={(g) =>
          drawCircle(g, radius, colors, isClicked, isDragging, isHovered)
        }
      />

      <pixiContainer
        x={radius - 1}
        y={-radius + 1}
        eventMode="static"
        cursor="pointer"
        onPointerEnter={() => setHoveredCrossId(id)}
        onPointerLeave={() => setHoveredCrossId(null)}
        onPointerDown={(e: FederatedPointerEvent) => {
          e.stopPropagation();
          removeComponentById(id);
        }}
      >
        <pixiGraphics draw={(g) => drawCross(g, hoveredCrossId, id)} />
      </pixiContainer>
    </pixiContainer>
  );
};

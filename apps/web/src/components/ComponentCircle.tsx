import React from "react";
import type { ComponentItem } from "../types";
import type { FederatedPointerEvent } from "pixi.js";

interface ComponentData {
  id: string;
  x: number;
  y: number;
  type: string;
}

interface ComponentConfig {
  color: number;
  activeColor: number;
}

interface DraggingCircle {
  id: string;
  offsetX: number;
  offsetY: number;
  currentX: number;
  currentY: number;
}

interface ComponentCircleProps {
  c: ComponentData;
  cellSize: number;
  config: ComponentConfig;
  draggingCircleRef: React.RefObject<DraggingCircle | null>;
  hoveredId: string | null;
  clickedId: string | null;
  hoveredCrossId: string | null;
  setHoveredId: (id: string | null) => void;
  setHoveredCrossId: (id: string | null) => void;
  setClickedId: (id: string | null) => void;
  setComponents: React.Dispatch<React.SetStateAction<ComponentItem[]>>;
  isCellInvalid: (x: number, y: number) => boolean;
  removeComponentById: (id: string) => void;
}

export const ComponentCircle: React.FC<ComponentCircleProps> = ({
  c,
  cellSize,
  config,
  draggingCircleRef,
  hoveredId,
  clickedId,
  hoveredCrossId,
  setHoveredId,
  setHoveredCrossId,
  setClickedId,
  setComponents,
  isCellInvalid,
  removeComponentById,
}) => {
  const r = cellSize / 3;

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
      x={centerX}
      y={centerY}
      eventMode="static"
      cursor="pointer"
      onPointerEnter={() => !draggingCircleRef.current && setHoveredId(c.id)}
      onPointerLeave={() => setHoveredId(null)}
      onPointerDown={(e: FederatedPointerEvent) => {
        e.stopPropagation();

        if (!e.currentTarget?.parent) return;
        const local = e.data.getLocalPosition(e.currentTarget?.parent);

        setClickedId(c.id);
        setTimeout(() => setClickedId(null), 150);

        draggingCircleRef.current = {
          id: c.id,
          offsetX: centerX - local.x,
          offsetY: centerY - local.y,
          currentX: centerX,
          currentY: centerY,
        };
      }}
      onGlobalPointerMove={(e: FederatedPointerEvent) => {
        if (!draggingCircleRef.current || draggingCircleRef.current.id !== c.id)
          return;

        if (!e.currentTarget?.parent) return;

        const local = e.data.getLocalPosition(e.currentTarget?.parent);

        draggingCircleRef.current.currentX =
          local.x + draggingCircleRef.current.offsetX;
        draggingCircleRef.current.currentY =
          local.y + draggingCircleRef.current.offsetY;
        e.currentTarget.x = draggingCircleRef.current.currentX;
        e.currentTarget.y = draggingCircleRef.current.currentY;
      }}
      onPointerUp={() => {
        if (!draggingCircleRef.current || draggingCircleRef.current.id !== c.id)
          return;

        const gridX = Math.round(
          (draggingCircleRef.current.currentX - cellSize / 2) / cellSize
        );
        const gridY = Math.round(
          (draggingCircleRef.current.currentY - cellSize / 2) / cellSize
        );

        if (!isCellInvalid(gridX, gridY))
          setComponents((prev) =>
            prev.map((comp) =>
              comp.id === c.id ? { ...comp, x: gridX, y: gridY } : comp
            )
          );
        draggingCircleRef.current = null;
      }}
      onPointerUpOutside={() => {
        if (!draggingCircleRef.current || draggingCircleRef.current.id !== c.id)
          return;

        const gridX = Math.round(
          (draggingCircleRef.current.currentX - cellSize / 2) / cellSize
        );
        const gridY = Math.round(
          (draggingCircleRef.current.currentY - cellSize / 2) / cellSize
        );

        if (!isCellInvalid(gridX, gridY))
          setComponents((prev) =>
            prev.map((comp) =>
              comp.id === c.id ? { ...comp, x: gridX, y: gridY } : comp
            )
          );

        draggingCircleRef.current = null;
      }}
    >
      {/* Circle */}
      <pixiGraphics
        draw={(g) => {
          g.clear();

          let fillColor = config.color;
          let scale = 1;

          if (isClicked) {
            scale = 0.9;
            fillColor = config.activeColor;
          } else if (isDragging) {
            fillColor = config.activeColor;
          } else if (isHovered) {
            scale = 1.1;
            fillColor = config.activeColor;
          }

          g.circle(0, 0, r * scale).fill({ color: fillColor });

          if (isHovered && !isDragging && !isClicked)
            g.circle(0, 0, r * 1.2).stroke({
              width: 2,
              color: fillColor,
              alpha: 0.5,
            });
        }}
      />

      {/* Cross */}
      <pixiContainer
        x={r - 1}
        y={-r + 1}
        eventMode="static"
        cursor="pointer"
        onPointerEnter={() => setHoveredCrossId(c.id)}
        onPointerLeave={() => setHoveredCrossId(null)}
        onPointerDown={(e: FederatedPointerEvent) => {
          e.stopPropagation();
          removeComponentById(c.id);
        }}
      >
        <pixiGraphics
          draw={(g) => {
            const isHover = hoveredCrossId === c.id;
            const size = 3;

            g.clear();
            g.circle(0, 0, 6).fill({
              color: isHover ? 0xff4444 : 0x000000,
              alpha: 0.5,
            });
            g.setStrokeStyle({ width: 2, color: 0xffffff });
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
};

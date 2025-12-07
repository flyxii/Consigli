/**
 * Draws delete cross with PIXI.
 *
 * @param g - Pixi Graphics context
 * @param hoveredCrossId - Currently hovered cross ID
 * @param componentId - The component ID
 */
import type { Graphics } from "pixi.js";

export const drawCross = (
  g: Graphics,
  hoveredCrossId: string | null,
  componentId: string
) => {
  const isHover = hoveredCrossId === componentId;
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
};

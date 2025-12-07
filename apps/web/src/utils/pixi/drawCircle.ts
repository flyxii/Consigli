/**
 * Draws interactive circle with hover/click/drag states with PIXI.
 *
 * @param g - Pixi Graphics context
 * @param radius - Circle radius
 * @param colors - `{ defaultColor, activeColor }`
 * @param isClicked - boolean clicked state
 * @param isDragging - boolean dragging state
 * @param isHovered - boolean hovered state
 */
import type { Graphics } from "pixi.js";
import type { ComponentColors } from "../../types";

export const drawCircle = (
  g: Graphics,
  radius: number,
  colors: ComponentColors,
  isClicked: boolean,
  isDragging: boolean,
  isHovered: boolean
) => {
  g.clear();

  let fillColor = colors.defaultColor;
  let scale = 1;

  if (isClicked) {
    scale = 0.9;
    fillColor = colors.activeColor;
  } else if (isDragging) {
    fillColor = colors.activeColor;
  } else if (isHovered) {
    scale = 1.1;
    fillColor = colors.activeColor;
  }

  g.circle(0, 0, radius * scale).fill({ color: fillColor });

  if (isHovered && !isDragging && !isClicked)
    g.circle(0, 0, radius * 1.2).stroke({
      width: 2,
      color: fillColor,
      alpha: 0.5,
    });
};

/**
 * Draws grid with invalid cells with PIXI.
 *
 * @param g - Pixi Graphics context
 * @param invalidCells - the invalid cell with position x, y
 * @param cellSize - Grid cell size
 * @param cols - Column count
 * @param rows - Row count
 */
import type { Graphics } from "pixi.js";

export const drawGrid = (
  g: Graphics,
  invalidCells: { x: number; y: number }[],
  cellSize: number,
  cols: number,
  rows: number
) => {
  g.clear();

  const INVALID_FILL = { color: 0x444444, alpha: 0.5 };
  const CROSS_STROKE = { width: 2, color: 0x666666 };
  const GRID_STROKE = { width: 0.5, color: 0x888888 };

  // Draw invalid cells
  invalidCells.forEach(({ x, y }) => {
    const px = x * cellSize;
    const py = y * cellSize;
    const cx = px + cellSize / 2;
    const cy = py + cellSize / 2;
    const crossSize = cellSize / 3;

    g.rect(px, py, cellSize, cellSize).fill(INVALID_FILL);

    g.setStrokeStyle(CROSS_STROKE);
    g.moveTo(cx - crossSize, cy - crossSize)
      .lineTo(cx + crossSize, cy + crossSize)
      .moveTo(cx + crossSize, cy - crossSize)
      .lineTo(cx - crossSize, cy + crossSize)
      .stroke();
  });

  g.setStrokeStyle(GRID_STROKE);

  for (let x = 0; x <= cols; x++) {
    g.moveTo(x * cellSize, 0).lineTo(x * cellSize, rows * cellSize);
  }

  for (let y = 0; y <= rows; y++) {
    g.moveTo(0, y * cellSize).lineTo(cols * cellSize, y * cellSize);
  }

  g.stroke();
};

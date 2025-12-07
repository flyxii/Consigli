/**
 * Custom React hook for managing component drag-and-drop interactions.
 *
 * @param component - Component data containing `id`, `x`, `y`, `type`
 * @param centerX - Current center X position
 * @param centerY - Current center Y position
 * @param draggingCircleRef - Shared ref for drag state
 * @param setClickedId - Set currently clicked component ID
 * @param setComponents - Set components array
 * @param cellSize - Grid cell size
 * @param isCellInvalid - Boolean to validates if grid position is placeable
 *
 * @returns {handlePointerDown} - Initializes drag session with offset calculation
 * @returns {handleGlobalPointerMove} - Updates drag position
 * @returns {handleDrop} - Finalizes drag with snap to grid
 */

import { useCallback, useMemo } from "react";
import { debounce } from "lodash";
import type { DraggingCircle, ComponentItem } from "../types";
import type { FederatedPointerEvent } from "pixi.js";

interface UseComponentDragProps {
  component: ComponentItem;
  centerX: number;
  centerY: number;
  draggingCircleRef: React.RefObject<DraggingCircle | null>;
  setClickedId: (id: string | null) => void;
  setComponents: React.Dispatch<React.SetStateAction<ComponentItem[]>>;
  cellSize: number;
  isCellInvalid: (x: number, y: number) => boolean;
}

export const useComponentDrag = ({
  component,
  centerX,
  centerY,
  draggingCircleRef,
  setClickedId,
  setComponents,
  cellSize,
  isCellInvalid,
}: UseComponentDragProps) => {
  const { id } = component;
  const debouncedClearClick = useMemo(
    () => debounce(() => setClickedId(null), 150),
    [setClickedId]
  );

  const handlePointerDown = useCallback(
    (e: FederatedPointerEvent) => {
      const parent = e.currentTarget?.parent;
      if (!parent) return;

      const { x, y } = e.getLocalPosition(parent);

      setClickedId(id);
      debouncedClearClick();

      draggingCircleRef.current = {
        id: id,
        offset: {
          x: centerX - x,
          y: centerY - y,
        },
        current: {
          x: centerX,
          y: centerY,
        },
      };
    },
    [id, centerX, centerY, setClickedId, debouncedClearClick, draggingCircleRef]
  );

  const handleGlobalPointerMove = useCallback(
    (e: FederatedPointerEvent) => {
      const drag = draggingCircleRef.current;
      if (!drag || drag.id !== id) return;

      const parent = e.currentTarget?.parent;
      if (!parent) return;

      const { x, y } = e.getLocalPosition(parent);

      drag.current.x = x + drag.offset.x;
      drag.current.y = y + drag.offset.y;
      e.currentTarget.x = drag.current.x;
      e.currentTarget.y = drag.current.y;
    },
    [id, draggingCircleRef]
  );

  const handleDrop = useCallback(() => {
    const drag = draggingCircleRef.current;
    if (!drag) return;

    const gridX = Math.round((drag.current.x - cellSize / 2) / cellSize);
    const gridY = Math.round((drag.current.y - cellSize / 2) / cellSize);

    if (!isCellInvalid(gridX, gridY)) {
      setComponents((prev) =>
        prev.map((comp) =>
          comp.id === drag.id ? { ...comp, pos: { x: gridX, y: gridY } } : comp
        )
      );
    }
    draggingCircleRef.current = null;
  }, [cellSize, draggingCircleRef, isCellInvalid, setComponents]);

  return {
    handlePointerDown,
    handleGlobalPointerMove,
    handleDrop,
  };
};

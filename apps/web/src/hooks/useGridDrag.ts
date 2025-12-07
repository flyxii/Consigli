/**
 * Custom React hook for Grid dragging.
 *
 * @param draggingCircleRef - Shared ref for drag state
 *
 * @returns {position} - Current grid offset `{ x, y }`
 * @returns {handlePointerDown} - Start grid dragging
 * @returns {handlePointerMove} - Update drag offset
 * @returns {handlePointerUp} - End drag session
 */

import { useState, useCallback, useRef, RefObject, PointerEvent } from "react";
import type { Position, DraggingCircle } from "../types";

export const useGridDrag = (
  draggingCircleRef: RefObject<DraggingCircle | null>
) => {
  const dragStartRef = useRef<Position>({ x: 0, y: 0 });
  const isDraggingGrid = useRef(false);

  const [position, setPosition] = useState<Position>({ x: 0, y: 0 });

  const handlePointerDown = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (draggingCircleRef.current) return;

      isDraggingGrid.current = true;
      dragStartRef.current = { x: e.clientX, y: e.clientY };
    },
    [dragStartRef, draggingCircleRef, isDraggingGrid]
  );

  const handlePointerMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (!isDraggingGrid.current) return;

      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;

      setPosition((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
      dragStartRef.current = { x: e.clientX, y: e.clientY };
    },
    [dragStartRef, isDraggingGrid]
  );

  const handlePointerUp = useCallback(() => {
    isDraggingGrid.current = false;
  }, [isDraggingGrid]);

  return { position, handlePointerDown, handlePointerMove, handlePointerUp };
};

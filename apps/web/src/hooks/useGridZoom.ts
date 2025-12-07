/**
 * Custom React hook for Grid zoom.
 *
 * @param containerRef - DOM element for wheel events
 *
 * @returns {zoom} - Current zoom level (0.1-10)
 * @returns {zoomIn} - Increase zoom (×1.1)
 * @returns {zoomOut} - Decrease zoom (÷1.1)
 */

import { useState, useCallback, useMemo, useEffect } from "react";
import { debounce, clamp } from "lodash";
import { ZOOM_MIN, ZOOM_MAX, ZOOM_FACTOR } from "../utils/const";

export const useGridZoom = (
  containerRef: React.RefObject<HTMLDivElement | null>
) => {
  const [zoom, setZoom] = useState(1);

  const zoomIn = useCallback(
    () => setZoom((prev) => clamp(prev * ZOOM_FACTOR, ZOOM_MIN, ZOOM_MAX)),
    [setZoom]
  );

  const zoomOut = useCallback(
    () => setZoom((prev) => clamp(prev / ZOOM_FACTOR, ZOOM_MIN, ZOOM_MAX)),
    [setZoom]
  );

  const debouncedWheelZoom = useMemo(
    () =>
      debounce((deltaY: number) => {
        const factor = deltaY > 0 ? 1 / ZOOM_FACTOR : ZOOM_FACTOR;
        setZoom((prev) => clamp(prev * factor, ZOOM_MIN, ZOOM_MAX));
      }, 16),
    [setZoom]
  );

  useEffect(() => {
    if (!containerRef || !containerRef.current) return;

    const div = containerRef.current;
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      debouncedWheelZoom(e.deltaY);
    };

    div.addEventListener("wheel", handleWheel, { passive: false });

    return () => {
      div.removeEventListener("wheel", handleWheel);
      debouncedWheelZoom.cancel();
    };
  }, [containerRef, debouncedWheelZoom]);

  return { zoom, zoomIn, zoomOut };
};

/**
 * Custom React hook for maintaining component array.
 *
 * @param cols - Grid column
 * @param rows - Grid row
 * @param isCellInvalid - Boolean to validates if grid position is placeable
 * @param draggingCircleRef - Shared ref for drag state
 *
 * @returns {components} - Current components array
 * @returns {setComponents} - React setState to update the component array
 * @returns {addComponent} - Adds component to components array
 * @returns {removeComponentById} - Removes component from components array and clears drag state
 */

import { useState, useCallback, RefObject } from "react";
import { chain, range, findIndex, uniqueId, reject } from "lodash";
import type { ComponentType, ComponentItem, DraggingCircle } from "../types";

export const useComponents = (
  cols: number,
  rows: number,
  isCellInvalid: (x: number, y: number) => boolean,
  draggingCircleRef: RefObject<DraggingCircle | null>
) => {
  const [components, setComponents] = useState<ComponentItem[]>([]);

  const addComponent = useCallback(
    (type: ComponentType) => {
      const emptyPos = chain(range(rows))
        .flatMap((y) => range(cols).map((x) => ({ pos: { x, y } })))
        .find(
          ({ pos }) =>
            !isCellInvalid(pos.x, pos.y) &&
            findIndex(components, { pos }) === -1
        )
        .get("pos")
        .value();

      if (emptyPos) {
        setComponents((prev) => [
          ...prev,
          {
            id: uniqueId("comp_"),
            pos: emptyPos,
            type,
          },
        ]);
      }
    },
    [components, cols, rows, isCellInvalid]
  );

  const removeComponentById = useCallback(
    (id: string) => {
      setComponents((prev) => reject(prev, { id }));
      draggingCircleRef.current = null;
    },
    [draggingCircleRef]
  );

  return { components, setComponents, addComponent, removeComponentById };
};

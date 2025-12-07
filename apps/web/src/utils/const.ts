import { ComponentType, ComponentColors } from "../types";

type ComponentConfig = Record<ComponentType, ComponentColors>;

export const COMPONENT_CONFIG: ComponentConfig = {
  [ComponentType.LIGHT]: { defaultColor: 0xffff00, activeColor: 0xffff99 },
  [ComponentType.AIR_SUPPLY]: { defaultColor: 0x00aaff, activeColor: 0x66ccff },
  [ComponentType.AIR_RETURN]: { defaultColor: 0xff6600, activeColor: 0xff9944 },
  [ComponentType.SMOKE_DETECTOR]: {
    defaultColor: 0xff0000,
    activeColor: 0xff6666,
  },
} as const;

export const ZOOM_MIN = 0.1;
export const ZOOM_MAX = 10;
export const ZOOM_FACTOR = 1.1;

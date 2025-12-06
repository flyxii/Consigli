import { ComponentType } from "../types";

export const COMPONENT_CONFIG = {
  [ComponentType.LIGHT]: { color: 0xffff00, activeColor: 0xffff99 },
  [ComponentType.AIR_SUPPLY]: { color: 0x00aaff, activeColor: 0x66ccff },
  [ComponentType.AIR_RETURN]: { color: 0xff6600, activeColor: 0xff9944 },
  [ComponentType.SMOKE_DETECTOR]: { color: 0xff0000, activeColor: 0xff6666 },
};

export enum ComponentType {
  LIGHT = "LIGHT",
  AIR_SUPPLY = "AIR_SUPPLY",
  AIR_RETURN = "AIR_RETURN",
  SMOKE_DETECTOR = "SMOKE_DETECTOR",
}

export interface ComponentItem {
  id: string;
  x: number;
  y: number;
  type: ComponentType;
}

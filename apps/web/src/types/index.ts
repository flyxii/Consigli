export enum ComponentType {
  LIGHT = "LIGHT",
  AIR_SUPPLY = "AIR_SUPPLY",
  AIR_RETURN = "AIR_RETURN",
  SMOKE_DETECTOR = "SMOKE_DETECTOR",
}

export interface Position {
  x: number;
  y: number;
}

export interface ComponentItem {
  id: string;
  pos: Position;
  type: ComponentType;
}

export interface ComponentColors {
  defaultColor: number;
  activeColor: number;
}

export interface DraggingCircle {
  id: string;
  offset: Position;
  current: Position;
}

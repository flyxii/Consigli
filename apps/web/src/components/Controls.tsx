import { CirclePlus, Plus, Minus } from "lucide-react";
import { Button, Text, Separator } from "@repo/ui";
import { ComponentType } from "../types";

interface ControlsProps {
  zoom: number;
  zoomIn: () => void;
  zoomOut: () => void;
  addComponent: (type: ComponentType) => void;
}

export const Controls: React.FC<ControlsProps> = ({
  zoom,
  zoomIn,
  zoomOut,
  addComponent,
}) => (
  <div className="absolute bottom-4 left-4 z-10 flex flex-col gap-4 bg-gray-600/10 backdrop-blur-sm p-3 rounded-lg border border-neutral-800">
    <div className="flex justify-center">
      <Text variant="body2" className="text-neutral-400">
        Add Components
      </Text>
    </div>
    <div className="grid grid-cols-2 gap-2">
      <Button
        onClick={() => addComponent(ComponentType.LIGHT)}
        className="bg-yellow-500 hover:bg-yellow-600"
      >
        <CirclePlus className="size-3" /> Light
      </Button>
      <Button
        onClick={() => addComponent(ComponentType.AIR_SUPPLY)}
        className="bg-blue-500 hover:bg-blue-600"
      >
        <CirclePlus className="size-3" /> Air Supply
      </Button>
      <Button
        onClick={() => addComponent(ComponentType.AIR_RETURN)}
        className="bg-orange-500 hover:bg-orange-600"
      >
        <CirclePlus className="size-3" /> Air Return
      </Button>
      <Button
        onClick={() => addComponent(ComponentType.SMOKE_DETECTOR)}
        className="bg-red-500 hover:bg-red-600"
      >
        <CirclePlus className="size-3" /> Smoke Det.
      </Button>
    </div>
    <Separator className="my-2 bg-neutral-700" />
    <div className="flex justify-center">
      <Text variant="body2" className="text-neutral-400">
        Zoom
      </Text>
    </div>
    <div className="flex gap-2 items-center justify-center">
      <Button variant="ghost" round size="sm" onClick={zoomOut}>
        <Minus className="size-4" />
      </Button>
      <Text className="w-16 text-center">{Math.round(zoom * 100)}%</Text>
      <Button variant="ghost" round size="sm" onClick={zoomIn}>
        <Plus className="size-4" />
      </Button>
    </div>
  </div>
);

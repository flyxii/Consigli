import { Application, extend } from "@pixi/react";
import { Container, Graphics, Sprite } from "pixi.js";

extend({
  Container,
  Graphics,
  Sprite,
});

function MyComponent() {
  return (
    <Application autoStart sharedTicker>
      <pixiGraphics
        draw={(graphics) => {
          graphics.clear();
          graphics.setFillStyle({ color: "red" });
          graphics.rect(0, 0, 100, 100);
          graphics.fill();
        }}
      />
    </Application>
  );
}

export default MyComponent;

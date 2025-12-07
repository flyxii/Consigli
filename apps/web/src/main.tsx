import { createRoot } from "react-dom/client";
import "./style.css";
import { GridCanvas } from "./components/GridCanvas";

const App = () => (
  <div>
    <GridCanvas
      cols={100}
      rows={100}
      cellSize={40}
      invalidCells={[
        { x: 1, y: 0 },
        { x: 5, y: 5 },
        { x: 6, y: 5 },
        { x: 5, y: 6 },
        { x: 6, y: 6 },
      ]}
    />
  </div>
);

createRoot(document.getElementById("app")!).render(<App />);

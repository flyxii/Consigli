import { createRoot } from "react-dom/client";
import "./style.css";
import { GridCanvas } from "./components/GridCanvas";

const App = () => (
  <div>
    <GridCanvas cols={30} rows={20} cellSize={50} />
  </div>
);

createRoot(document.getElementById("app")!).render(<App />);

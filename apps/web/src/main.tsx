import { createRoot } from "react-dom/client";
import "./style.css";
import MyComponent from "./App";

const App = () => (
  <div>
    <div className="mt-8">
      <MyComponent />
    </div>
  </div>
);

createRoot(document.getElementById("app")!).render(<App />);

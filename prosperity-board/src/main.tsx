import { createRoot } from "react-dom/client";
import "@fontsource/jost/latin-400.css";
import "@fontsource/jost/latin-600.css";
import "@fontsource/jost/latin-700.css";
import "@fontsource-variable/newsreader/standard-italic.css";
import "./styles.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(<App />);

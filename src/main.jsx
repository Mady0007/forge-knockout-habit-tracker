import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles.css";

// Apply any saved theme choice before first paint, so there's no flash of
// the wrong theme on load.
try {
  const saved = localStorage.getItem("atomic:theme");
  if (saved && saved !== "system") {
    document.documentElement.setAttribute("data-theme", saved);
  }
} catch {
  // ignore — falls back to system preference
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

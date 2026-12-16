import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import ContinuumRedesignMockup from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ContinuumRedesignMockup />
  </StrictMode>
);

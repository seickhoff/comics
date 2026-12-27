import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "bootstrap/dist/css/bootstrap.min.css";
import "./styles/app.css";
import "./styles/theme.css";
import "./styles/mobile.css";
import { App } from "./App.tsx";
import { createServices } from "./composition";
import { ServicesContext } from "./shared/adapters/services";

const services = createServices();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ServicesContext.Provider value={services}>
      <App />
    </ServicesContext.Provider>
  </StrictMode>
);

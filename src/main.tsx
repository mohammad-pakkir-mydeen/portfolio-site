import React from "react";
import { flushSync } from "react-dom";
import ReactDOM from "react-dom/client";
import App from "./App";
import { followAddress, loadFirst } from "./pages";
import { SLOW_START_MS } from "./staticHero";
// The browser only downloads the typeface that the environment uses.
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/bitter";
import "@fontsource-variable/quicksand";
import "@fontsource-variable/josefin-sans";
import "@fontsource-variable/outfit";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "./index.css";
import "./environments.css";

async function start() {
  await loadFirst();
  if (performance.now() >= SLOW_START_MS) {
    // The visitor reads the name in the static page: let the browser paint it first, and do not animate it in again.
    document.documentElement.dataset.late = "";
    if (!document.hidden) await new Promise((painted) => requestAnimationFrame(() => setTimeout(painted)));
  }
  const root = ReactDOM.createRoot(document.getElementById("root")!);
  flushSync(() =>
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    )
  );
  followAddress();
}
void start();

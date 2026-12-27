import React from "react";
import { flushSync } from "react-dom";
import ReactDOM from "react-dom/client";
import App from "./App";
import { continueOpening } from "./opening";
import { followAddress, loadFirst } from "./pages";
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
import "./opening.css";

async function start() {
  await loadFirst();
  // Let the browser paint the plain HTML page first.
  if (!document.hidden) await new Promise((painted) => requestAnimationFrame(() => setTimeout(painted)));
  continueOpening();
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

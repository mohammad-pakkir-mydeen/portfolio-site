import { createElement, useState } from "react";
import CursorLight from "./components/CursorLight";
import EnvelopeIntro, { shouldShowIntro } from "./components/EnvelopeIntro";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar/Navbar";
import { NextPage, Pager } from "./components/Pager";
import { ScenesAllowed } from "./components/SceneSlot";
import Desk from "./desk/Desk";
import { loaded, pageStore } from "./pages";
import Hero from "./sections/Hero/Hero";
import World from "./world/World";

loaded.home = Hero;

export default function App() {
  const [showIntro, setShowIntro] = useState(shouldShowIntro);
  const { id: page, opened } = pageStore.use();

  return (
    <div className="relative">
      {showIntro && <EnvelopeIntro onDone={() => setShowIntro(false)} />}
      <World />
      <CursorLight />

      <a
        href="#main-content"
        onClick={(event) => {
          event.preventDefault(); // The address belongs to the pages.
          document.getElementById("main-content")?.focus();
        }}
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-control focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-canvas"
      >
        Skip to content
      </a>

      <Navbar />

      <ScenesAllowed.Provider value={!showIntro}>
        <main id="main-content" tabIndex={-1} className="!outline-none">
          {opened.map((id) => (
            <div key={id} className="page" hidden={id !== page}>
              {createElement(loaded[id])}
              {id !== "home" && <NextPage after={id} />}
            </div>
          ))}
        </main>
      </ScenesAllowed.Provider>
      {page === "contact" && <Footer />}
      <Pager />
      <Desk />
    </div>
  );
}

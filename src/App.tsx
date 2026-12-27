import { createElement, memo, useEffect, useState } from "react";
import CursorLight from "./components/CursorLight";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar/Navbar";
import { NextPage, Pager } from "./components/Pager";
import { ScenesAllowed } from "./components/SceneSlot";
import Desk from "./desk/Desk";
import { isOpening, LAND_MS } from "./opening";
import { followScroll, loaded, pageIds, pageStore } from "./pages";
import Hero from "./sections/Hero/Hero";
import World from "./world/World";

loaded.home = Hero;

/** Changing the page only touches the page that comes and the one that goes. */
const Page = memo(function Page({ id, hidden, single }: { id: string; hidden: boolean; single: boolean }) {
  return (
    <div id={`page-${id}`} className="page" hidden={hidden}>
      {createElement(loaded[id])}
      {single && id !== "home" && <NextPage after={id} />}
    </div>
  );
});

export default function App() {
  const [landComes, setLandComes] = useState(isOpening);
  useEffect(() => {
    const timer = setTimeout(() => setLandComes(false), LAND_MS);
    return () => clearTimeout(timer);
  }, []);
  const { id: page, opened, view } = pageStore.use();
  const single = view === "pages";
  useEffect(() => (single ? undefined : followScroll()), [single, opened]);

  return (
    <div className="relative">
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

      <ScenesAllowed.Provider value={!landComes}>
        <main id="main-content" data-view={view} tabIndex={-1} className="!outline-none">
          {opened.map((id) => (
            <Page key={id} id={id} hidden={single && id !== page} single={single} />
          ))}
        </main>
      </ScenesAllowed.Provider>
      {(single ? page === "contact" : opened.length === pageIds.length) && <Footer />}
      <Pager />
      <Desk />
    </div>
  );
}

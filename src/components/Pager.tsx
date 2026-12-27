import { ArrowLeft, ArrowRight } from "lucide-react";
import { goBy, goTo, loadPage, pageIds, pageLabel, usePage } from "../pages";
import ViewSwitch from "./ViewSwitch";

const preload = (id?: string) => () => void (id && loadPage(id).catch(() => {}));

/** Always at hand at the bottom of the screen: one step back or on, and a dot for every page. */
export function Pager() {
  const page = usePage();
  const at = pageIds.indexOf(page);
  const arrow = "rounded-control p-2.5 text-ink transition-colors hover:bg-accent hover:text-canvas disabled:pointer-events-none disabled:opacity-30";
  return (
    <nav
      aria-label="Pages"
      className="pager fixed bottom-4 left-4 z-40 flex items-center gap-1 rounded-control border border-panel-border bg-panel p-1 shadow-card md:left-5"
    >
      <button className={arrow} disabled={at === 0} onClick={() => goBy(-1)} onPointerEnter={preload(pageIds[at - 1])} aria-label="Page before">
        <ArrowLeft size={16} />
      </button>
      <span className="min-w-[5.5rem] text-center text-xs text-ink md:hidden">
        {pageLabel(page)} <span className="tabular-nums text-ink-faint">{at + 1}/{pageIds.length}</span>
      </span>
      <ol className="hidden items-center md:flex">
        {pageIds.map((id) => (
          <li key={id}>
            <button
              onClick={() => goTo(id)}
              onPointerEnter={preload(id)}
              aria-label={pageLabel(id)}
              aria-current={id === page ? "page" : undefined}
              className="pager-dot"
            >
              <span className="pager-name">{pageLabel(id)}</span>
            </button>
          </li>
        ))}
      </ol>
      <button className={arrow} disabled={at === pageIds.length - 1} onClick={() => goBy(1)} onPointerEnter={preload(pageIds[at + 1])} aria-label="Next page">
        <ArrowRight size={16} />
      </button>
      {/* On phones it is in the menu. */}
      <ViewSwitch className="ml-1 border-l border-panel-border pl-2 max-md:hidden" />
    </nav>
  );
}

/** The end of a page leads to the next one. */
export function NextPage({ after }: { after: string }) {
  const next = pageIds[pageIds.indexOf(after) + 1];
  if (!next) return null;
  return (
    <div className="section-container pb-28 pt-6">
      <button onClick={() => goTo(next)} onPointerEnter={preload(next)} className="next-page group">
        <span className="text-sm text-ink-muted">Next</span>
        <span className="flex items-center gap-4 font-display text-3xl text-ink md:text-5xl">
          {pageLabel(next)}
          <ArrowRight className="text-accent transition-transform duration-300 group-hover:translate-x-2" size={34} />
        </span>
      </button>
    </div>
  );
}

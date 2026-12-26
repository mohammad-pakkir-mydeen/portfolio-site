import { Component, lazy, type ComponentType, type ReactNode } from "react";
import { closeDesk, openDesk, type DeskWindow } from "./store";

const KEY = "portfolio-reopen";
const reopened = sessionStorage.getItem(KEY) as DeskWindow | null;
sessionStorage.removeItem(KEY);

/**
 * Loads the code of a window on first use. After an update of the site, a page that was already open
 * asks for files that are gone. Then this loads the new page once and opens the window there.
 */
export function lazyWindow<Props>(name: DeskWindow, load: () => Promise<{ default: ComponentType<Props> }>) {
  return lazy(() =>
    load().catch((error) => {
      if (reopened === name) throw error; // The new page does not have it either, so stop.
      sessionStorage.setItem(KEY, name);
      location.reload();
      return new Promise<never>(() => {});
    })
  );
}

export function reopenAfterUpdate() {
  if (reopened) openDesk(reopened);
}

/** A window that fails closes itself, and the page stays. */
export class WindowBoundary extends Component<{ name: DeskWindow; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    closeDesk(this.props.name);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

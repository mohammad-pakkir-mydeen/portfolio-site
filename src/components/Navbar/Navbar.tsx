import { lazy, Suspense, useEffect, useState } from "react";
import { FileText, Menu, X } from "lucide-react";
import { nav } from "../../content";
import { openDesk } from "../../desk/store";
import { goTo, loadPage, usePage } from "../../pages";
import ViewSwitch from "../ViewSwitch";
import LookMenu from "./LookMenu";

const ResumeModal = lazy(() => import("./ResumeModal"));

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const active = usePage();

  const resumePdfUrl = `${import.meta.env.BASE_URL}resume.pdf`;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (id: string) => {
    setOpen(false);
    goTo(id);
  };

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50">
        <div className="scroll-progress absolute inset-x-0 top-0 h-0.5 bg-accent" aria-hidden="true" />
        <div
          className={`section-container transition-all duration-300 ${
            scrolled ? "pt-3" : "pt-6"
          }`}
        >
          <nav
            className={`flex items-center justify-between rounded-card px-5 py-3 transition-all duration-300 ${
              scrolled
                ? "border border-panel-border bg-canvas/85 shadow-card backdrop-blur-md"
                : "border border-transparent bg-transparent"
            }`}
            aria-label="Primary"
          >
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                go("home");
              }}
              className="font-display text-sm font-semibold tracking-tight text-ink"
            >
              MPM<span className="text-accent-indigo">.</span>
            </a>

            <ul className="hidden items-center gap-1 xl:flex">
              {nav.map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => go(item.id)}
                    className={`relative rounded-control px-3.5 py-2 text-sm transition-colors ${
                      active === item.id ? "bg-panel-raised text-ink" : "text-ink-muted hover:text-ink"
                    }`}
                    aria-current={active === item.id ? "page" : undefined}
                    onPointerEnter={() => void loadPage(item.id).catch(() => {})}
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-2">
              {/* Resume Button */}
              <button
                onClick={() => setResumeOpen(true)}
                className="flex items-center gap-1.5 rounded-control border border-panel-border bg-panel px-3 py-1.5 text-xs font-medium text-ink transition-all hover:border-accent hover:text-accent sm:px-3.5"
                title="View & Download Resume"
              >
                <FileText size={14} className="text-accent" />
                <span className="max-[400px]:sr-only">Resume</span>
              </button>

              <LookMenu />
              <button
                onClick={() => openDesk("commands")}
                aria-label="Open the command menu"
                className="hidden rounded-control border border-panel-border bg-panel px-2.5 py-2 font-mono text-xs text-ink-muted transition-colors hover:border-accent hover:text-accent sm:block"
              >
                Ctrl K
              </button>
              <button
                className="rounded-control border border-panel-border p-2 text-ink xl:hidden"
                onClick={() => setOpen((v) => !v)}
                aria-label={open ? "Close menu" : "Open menu"}
                aria-expanded={open}
              >
                {open ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          </nav>
        </div>

          {open && (
            <div className="section-container mt-2 animate-pop xl:hidden">
              <div className="flex flex-col gap-1 rounded-card border border-panel-border bg-canvas/95 p-3 shadow-card backdrop-blur-md">
                <ViewSwitch className="mb-1 border-b border-panel-border pb-2" onPick={() => setOpen(false)} />
                {nav.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => go(item.id)}
                    className={`rounded-card px-4 py-3 text-left text-sm ${
                      active === item.id ? "bg-panel-raised text-ink" : "text-ink-muted"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
                <button
                  onClick={() => {
                    setOpen(false);
                    setResumeOpen(true);
                  }}
                  className="mt-1 flex items-center justify-between rounded-card border border-accent/20 bg-accent/5 px-4 py-3 text-left text-sm font-medium text-accent"
                >
                  <span className="flex items-center gap-2">
                    <FileText size={16} />
                    <span>View Resume</span>
                  </span>
                  <span className="text-xs">PDF</span>
                </button>
              </div>
            </div>
          )}
      </header>

       {resumeOpen && (
        <Suspense fallback={null}>
          <ResumeModal onClose={() => setResumeOpen(false)} pdfUrl={resumePdfUrl} />
        </Suspense>
      )}
    </>
  );
}

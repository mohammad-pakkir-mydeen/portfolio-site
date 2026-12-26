import { useEffect, useRef } from "react";
import { Download, ExternalLink, X, FileText } from "lucide-react";

interface ResumeModalProps {
  onClose: () => void;
  pdfUrl: string;
}

export default function ResumeModal({ onClose, pdfUrl }: ResumeModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  // The browser's own dialog keeps the focus inside and closes on Escape.
  useEffect(() => dialog.current?.showModal(), []);

  return (
        <dialog
          ref={dialog}
          aria-label="Resume"
          onClose={onClose}
          onClick={(event) => event.target === dialog.current && onClose()}
          className="m-auto h-[92vh] max-h-none w-[calc(100vw-24px)] max-w-5xl animate-pop overflow-hidden rounded-card border border-panel-border bg-panel p-0 text-ink shadow-window backdrop:bg-black/60"
        >
          <div className="flex h-full flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-panel-border px-4 py-3 sm:px-6">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-card border border-accent/20 bg-accent/10 text-accent">
                  <FileText size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold tracking-tight text-ink sm:text-base">
                    Mohammad's Resume
                  </h3>
                  <p className="hidden text-xs text-ink-muted sm:block">
                    Preview document or download a copy
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Download Button */}
                <a
                  href={pdfUrl}
                  download="Mohammad_Pakkir_Mydeen_Resume.pdf"
                  className="flex items-center gap-1.5 rounded-card border border-accent bg-accent px-3 py-1.5 text-xs font-medium text-canvas transition-all hover:opacity-90 active:scale-95 sm:px-4 sm:py-2 sm:text-sm"
                >
                  <Download size={15} />
                  <span>Download</span>
                </a>

                {/* Open in new tab (helpful for mobile or fallback) */}
                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden items-center gap-1.5 rounded-card border border-panel-border bg-panel-raised px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:text-accent sm:flex sm:py-2 sm:text-sm"
                  title="Open in new tab"
                >
                  <ExternalLink size={15} />
                  <span className="hidden md:inline">Open Tab</span>
                </a>

                {/* Close Button */}
                <button
                  onClick={onClose}
                  className="rounded-card border border-panel-border p-1.5 text-ink-muted transition-colors hover:bg-panel-raised hover:text-ink sm:p-2"
                  aria-label="Close modal"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Modal Body / PDF Viewer */}
            <div className="relative flex-1 bg-neutral-900/5">
              <iframe
                src={`${pdfUrl}#toolbar=0`}
                title="Resume Preview"
                className="h-full w-full border-none"
              />
            </div>
          </div>
        </dialog>
  );
}

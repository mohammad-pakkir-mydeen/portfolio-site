import { GalleryHorizontal, GalleryVertical } from "lucide-react";
import { changeView, useView, type View } from "../pages";

export const views: { id: View; label: string; icon: typeof GalleryVertical }[] = [
  { id: "pages", label: "Pages", icon: GalleryHorizontal },
  { id: "scroll", label: "One scroll", icon: GalleryVertical },
];

/** One page at a time, or all of them below each other. */
export default function ViewSwitch({ className = "", onPick }: { className?: string; onPick?: () => void }) {
  const view = useView();
  return (
    <div role="group" aria-label="How to read the site" className={`flex gap-1 ${className}`}>
      {views.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          aria-pressed={id === view}
          onClick={() => {
            onPick?.();
            void changeView(id);
          }}
          className={`flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-control px-2.5 py-2 text-xs transition-colors hover:text-ink ${
            id === view ? "bg-panel-raised text-ink" : "text-ink-muted"
          }`}
        >
          <Icon size={14} />
          {label}
        </button>
      ))}
    </div>
  );
}

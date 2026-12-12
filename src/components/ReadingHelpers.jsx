import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";

/**
 * Slim reading progress bar fixed at the top of the viewport while scrolling.
 */
export function ReadingProgressBar({ visible }) {
  const [pct, setPct] = useState(0);

  useEffect(() => {
    if (!visible) return undefined;
    const onScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      if (docHeight <= 0) {
        setPct(0);
        return;
      }
      setPct(Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-15 left-0 right-0 z-30 h-[2.5px] bg-transparent pointer-events-none"
    >
      <div
        className="h-full transition-[width] duration-75"
        style={{
          width: `${pct}%`,
          backgroundColor: "var(--t-accent, currentColor)",
        }}
      />
    </div>
  );
}

/**
 * Floating scroll-to-top button that appears after scrolling down.
 */
export function ScrollToTopButton() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 420);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!show) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Scroll back to top"
      title="Back to top"
      className="fixed bottom-6 right-6 z-30 p-2.5 rounded-full border border-black/20 dark:border-white/25 bg-white dark:bg-black text-black dark:text-white shadow-lg hover:scale-105 transition-transform cursor-pointer"
    >
      <ArrowUp className="w-4 h-4" />
    </button>
  );
}

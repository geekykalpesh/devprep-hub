import { BrainCircuit, Maximize2, Menu, Minimize2, Search, Terminal } from "lucide-react";
import { ThemePicker } from "./ThemePicker";

const FONT_SIZE_ORDER = ["sm", "md", "lg"];

export function Navbar({
  onOpenMenu,
  onGoHome,
  onOpenSearch,
  onOpenPractice,
  theme,
  onSelectTheme,
  fontSize = "md",
  onChangeFontSize,
  zenMode = false,
  onToggleZenMode,
}) {
  const cycleFontSize = (delta) => {
    if (!onChangeFontSize) return;
    const idx = FONT_SIZE_ORDER.indexOf(fontSize);
    const nextIdx = Math.max(0, Math.min(FONT_SIZE_ORDER.length - 1, idx + delta));
    onChangeFontSize(FONT_SIZE_ORDER[nextIdx]);
  };
  return (
    <header className="sticky top-0 z-40 h-15 border-b border-black/15 dark:border-white/20 bg-white/95 dark:bg-black/95 backdrop-blur-md text-black dark:text-white">
      <div className="h-full px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open navigation menu"
            className="lg:hidden p-2 rounded-lg border border-black/15 dark:border-white/20 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={onGoHome}
            className="flex items-center gap-2.5 text-left cursor-pointer group"
          >
            <span className="w-8 h-8 rounded-lg bg-black dark:bg-white text-white dark:text-black grid place-items-center group-hover:scale-105 transition-transform">
              <Terminal className="w-4 h-4" />
            </span>
            <span className="font-bold tracking-tight text-base text-black dark:text-white">DevPrep Hub</span>
            <span className="hidden sm:inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full bg-black/5 dark:bg-white/10 text-black dark:text-white border border-black/15 dark:border-white/20">
              React + Vite
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenSearch}
          className="flex-1 min-w-0 max-w-md flex items-center gap-2.5 px-3.5 py-2 rounded-xl border border-black/15 dark:border-white/20 bg-white dark:bg-black text-black/70 dark:text-white/75 hover:border-black dark:hover:border-white transition-colors text-sm cursor-pointer"
        >
          <Search className="w-4 h-4 shrink-0" />
          <span className="flex-1 text-left truncate">
            Search topics, analogies, pitches, questions...
          </span>
          <kbd className="hidden md:inline-block text-[11px] px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/10 border border-black/15 dark:border-white/20 text-black dark:text-white shrink-0">
            Ctrl K
          </kbd>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <div
            className="hidden xl:flex items-center rounded-xl border border-black/15 dark:border-white/20 overflow-hidden"
            role="group"
            aria-label="Reading font size"
          >
            <button
              type="button"
              onClick={() => cycleFontSize(-1)}
              disabled={fontSize === "sm"}
              title="Decrease font size"
              className="px-2 py-2 text-[11px] font-bold hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-35 cursor-pointer disabled:cursor-default transition-colors"
            >
              A-
            </button>
            <span className="h-4 w-px bg-black/15 dark:bg-white/20" aria-hidden="true" />
            <button
              type="button"
              onClick={() => cycleFontSize(1)}
              disabled={fontSize === "lg"}
              title="Increase font size"
              className="px-2 py-2 text-[12px] font-bold hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-35 cursor-pointer disabled:cursor-default transition-colors"
            >
              A+
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleZenMode}
            title={zenMode ? "Exit Focus / Zen mode (show sidebar)" : "Focus / Zen reading mode (hide sidebar)"}
            aria-label={zenMode ? "Exit focus mode" : "Enter focus mode"}
            className="hidden lg:inline-flex p-2 rounded-xl border border-black/15 dark:border-white/20 bg-white dark:bg-black text-black dark:text-white hover:border-black dark:hover:border-white cursor-pointer transition-colors"
          >
            {zenMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onOpenPractice}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium bg-black dark:bg-white text-white dark:text-black hover:opacity-85 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
          >
            <BrainCircuit className="w-4 h-4 shrink-0" />
            <span className="hidden lg:inline">Practice Mode</span>
          </button>

          <ThemePicker theme={theme} onSelectTheme={onSelectTheme} />
        </div>
      </div>
    </header>
  );
}

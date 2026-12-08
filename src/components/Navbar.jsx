import { BrainCircuit, Menu, Moon, Search, Sun, Terminal } from "lucide-react";

export function Navbar({
  onOpenMenu,
  onGoHome,
  onOpenSearch,
  onOpenPractice,
  theme,
  onToggleTheme,
}) {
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
          className="flex-1 max-w-md flex items-center gap-2.5 px-3.5 py-2 rounded-xl border border-black/15 dark:border-white/20 bg-white dark:bg-black text-black/70 dark:text-white/75 hover:border-black dark:hover:border-white transition-colors text-sm cursor-pointer"
        >
          <Search className="w-4 h-4 shrink-0" />
          <span className="flex-1 text-left truncate">
            Search topics, analogies, pitches, questions...
          </span>
          <kbd className="hidden sm:inline-block text-[11px] px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/10 border border-black/15 dark:border-white/20 text-black dark:text-white">
            Ctrl K
          </kbd>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenPractice}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium bg-black dark:bg-white text-white dark:text-black hover:opacity-85 transition-opacity cursor-pointer"
          >
            <BrainCircuit className="w-4 h-4" />
            <span className="hidden sm:inline">Practice Mode</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle color theme"
            className="p-2 rounded-xl border border-black/15 dark:border-white/20 bg-white dark:bg-black text-black dark:text-white hover:border-black dark:hover:border-white cursor-pointer transition-colors"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4 text-white" />
            ) : (
              <Moon className="w-4 h-4 text-black" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

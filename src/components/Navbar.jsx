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
    <header className="sticky top-0 z-40 h-15 border-b border-slate-200 dark:border-slate-800/80 bg-white/85 dark:bg-[#0B0F19]/85 backdrop-blur-md">
      <div className="h-full px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open navigation menu"
            className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={onGoHome}
            className="flex items-center gap-2.5 text-left cursor-pointer group"
          >
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-sky-400 text-white grid place-items-center shadow-sm group-hover:scale-105 transition-transform">
              <Terminal className="w-4 h-4" />
            </span>
            <span className="font-bold tracking-tight text-base">DevPrep Hub</span>
            <span className="hidden sm:inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/25">
              React + Vite
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenSearch}
          className="flex-1 max-w-md flex items-center gap-2.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-[#151C2B] text-slate-500 dark:text-slate-400 hover:border-indigo-500/60 transition-colors text-sm cursor-pointer"
        >
          <Search className="w-4 h-4 shrink-0" />
          <span className="flex-1 text-left truncate">
            Search topics, analogies, pitches, questions...
          </span>
          <kbd className="hidden sm:inline-block text-[11px] px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            Ctrl K
          </kbd>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenPractice}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20 transition-colors cursor-pointer"
          >
            <BrainCircuit className="w-4 h-4" />
            <span className="hidden sm:inline">Practice Mode</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle color theme"
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C2B] hover:border-slate-300 dark:hover:border-slate-700 cursor-pointer transition-colors"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-700" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

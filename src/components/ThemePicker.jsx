import { Check, Moon, Palette, Sun } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { getThemeById, THEME_CATEGORIES, THEMES } from "../data/themes";

function ThemeSwatch({ swatches, isDark }) {
  return (
    <span
      className="relative w-10 h-7 rounded-md shrink-0 overflow-hidden flex flex-col justify-between p-1"
      style={{
        backgroundColor: swatches.bg,
        border: `1px solid ${swatches.border}`,
      }}
      aria-hidden="true"
    >
      <span className="flex items-center justify-between gap-1">
        <span
          className="h-1 w-4 rounded-full"
          style={{ backgroundColor: swatches.fg, opacity: 0.85 }}
        />
        <span
          className="h-1.5 w-1.5 rounded-full shrink-0"
          style={{ backgroundColor: swatches.accent }}
        />
      </span>
      <span
        className="h-2.5 w-full rounded-[3px] flex items-center gap-1 px-1"
        style={{
          backgroundColor: swatches.surface,
          border: `1px solid ${swatches.border}`,
        }}
      >
        <span
          className="h-1 w-2.5 rounded-full"
          style={{ backgroundColor: swatches.accent }}
        />
        <span
          className="h-1 w-3 rounded-full"
          style={{ backgroundColor: swatches.fg, opacity: 0.35 }}
        />
      </span>
      <span
        className="sr-only"
      >
        {isDark ? "Dark theme" : "Light theme"}
      </span>
    </span>
  );
}

export function ThemePicker({ theme, onSelectTheme }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const activeTheme = getThemeById(theme);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Choose color theme"
        aria-haspopup="listbox"
        aria-expanded={open}
        title={`Theme: ${activeTheme.name}`}
        className="inline-flex items-center gap-2 px-2.5 py-2 rounded-xl border border-black/15 dark:border-white/20 bg-white dark:bg-black text-black dark:text-white hover:border-black dark:hover:border-white cursor-pointer transition-colors"
      >
        <span
          className="w-3.5 h-3.5 rounded-full shrink-0"
          style={{
            background: `linear-gradient(135deg, ${activeTheme.swatches.bg} 0%, ${activeTheme.swatches.bg} 48%, ${activeTheme.swatches.accent} 52%, ${activeTheme.swatches.accent} 100%)`,
            border: `1px solid ${activeTheme.swatches.border}`,
          }}
          aria-hidden="true"
        />
        <Palette className="w-4 h-4 shrink-0" />
        <span className="hidden md:inline text-xs font-medium max-w-28 truncate">
          {activeTheme.name}
        </span>
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Available themes"
          className="theme-popover absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-black/20 dark:border-white/25 bg-white dark:bg-black text-black dark:text-white shadow-2xl overflow-hidden z-50 animate-fade-in-up"
        >
          <div className="px-3.5 py-2.5 border-b border-black/15 dark:border-white/20 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-black/65 dark:text-white/65">
              Choose Theme
            </span>
            <span className="text-[11px] text-black/50 dark:text-white/50">
              {THEMES.length} themes
            </span>
          </div>

          <div className="max-h-[70vh] overflow-y-auto p-2 space-y-3">
            {THEME_CATEGORIES.map((category) => {
              const items = THEMES.filter((t) => t.category === category.id);
              if (items.length === 0) return null;

              return (
                <div key={category.id} className="space-y-1">
                  <div className="px-2 pt-0.5 text-[10px] font-bold uppercase tracking-wider text-black/50 dark:text-white/50">
                    {category.label}
                  </div>

                  <div className="grid grid-cols-1 gap-1">
                    {items.map((item) => {
                      const isActive = item.id === activeTheme.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="option"
                          aria-selected={isActive}
                          onClick={() => {
                            onSelectTheme(item.id);
                            setOpen(false);
                          }}
                          className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                            isActive
                              ? "bg-black/5 dark:bg-white/10 ring-1 ring-black/25 dark:ring-white/30"
                              : "hover:bg-black/5 dark:hover:bg-white/10"
                          }`}
                        >
                          <ThemeSwatch swatches={item.swatches} isDark={item.isDark} />

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm font-semibold truncate">
                                {item.name}
                              </span>
                              {item.isDark ? (
                                <Moon className="w-3 h-3 opacity-50 shrink-0" />
                              ) : (
                                <Sun className="w-3 h-3 opacity-50 shrink-0" />
                              )}
                            </div>
                            <div className="text-[11px] text-black/60 dark:text-white/60 truncate">
                              {item.subtitle}
                            </div>
                          </div>

                          {isActive && (
                            <span
                              className="w-5 h-5 rounded-full grid place-items-center shrink-0"
                              style={{
                                backgroundColor: item.swatches.accent,
                                color:
                                  [
                                    "#ffffff",
                                    "#a6e22e",
                                    "#f4bf75",
                                    "#bd93f9",
                                    "#7aa2f7",
                                    "#58a6ff",
                                    "#88c0d0",
                                  ].includes(item.swatches.accent)
                                    ? "#111111"
                                    : "#ffffff",
                              }}
                            >
                              <Check className="w-3 h-3" strokeWidth={3} />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

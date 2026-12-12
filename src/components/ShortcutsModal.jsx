import { Keyboard, X } from "lucide-react";

const SHORTCUT_GROUPS = [
  {
    title: "Global",
    items: [
      { keys: ["Ctrl", "K"], desc: "Open topic search" },
      { keys: ["?"], desc: "Open keyboard shortcuts" },
      { keys: ["Esc"], desc: "Close open modal or popover" },
    ],
  },
  {
    title: "Code Editor",
    items: [
      { keys: ["Ctrl", "Enter"], desc: "Run JavaScript or SQL code" },
      { keys: ["Tab"], desc: "Insert 2 spaces while editing" },
    ],
  },
  {
    title: "Practice Mode",
    items: [
      { keys: ["Space"], desc: "Reveal / hide flashcard answer" },
      { keys: ["←", "→"], desc: "Previous / next flashcard" },
      { keys: ["1"], desc: "Mark as Got It & advance" },
      { keys: ["2"], desc: "Mark as Need Review & advance" },
    ],
  },
];

export function ShortcutsModal({ onClose }) {
  return (
    <div
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center px-4"
    >
      <div className="w-full max-w-lg rounded-2xl border border-black/20 dark:border-white/25 bg-white dark:bg-black text-black dark:text-white shadow-2xl overflow-hidden animate-fade-in-up">
        <div className="px-5 py-3.5 border-b border-black/15 dark:border-white/20 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-sm">
            <Keyboard className="w-4 h-4" />
            <span>Keyboard Shortcuts</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close keyboard shortcuts"
            className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 max-h-[70vh] overflow-y-auto">
          {SHORTCUT_GROUPS.map((group) => (
            <div key={group.title} className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-black/55 dark:text-white/55">
                {group.title}
              </div>
              <div className="space-y-1.5">
                {group.items.map((item) => (
                  <div
                    key={item.desc}
                    className="flex items-center justify-between gap-3 py-1.5 px-2.5 rounded-lg bg-black/5 dark:bg-white/5 text-sm"
                  >
                    <span className="text-black/85 dark:text-white/85">{item.desc}</span>
                    <span className="flex items-center gap-1 shrink-0">
                      {item.keys.map((k) => (
                        <kbd
                          key={k}
                          className="px-2 py-0.5 text-[11px] font-semibold rounded border border-black/20 dark:border-white/25 bg-white dark:bg-black"
                        >
                          {k}
                        </kbd>
                      ))}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

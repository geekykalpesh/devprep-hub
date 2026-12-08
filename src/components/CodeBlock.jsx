import { Check, Copy, Terminal } from "lucide-react";
import { useState } from "react";

export function CodeBlock({ title, language = "javascript", code }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div className="rounded-xl overflow-hidden border border-black/20 dark:border-white/25 bg-black text-white">
      <div className="flex items-center justify-between px-4 py-2.5 bg-black border-b border-white/20 text-xs">
        <div className="flex items-center gap-2 text-white font-medium">
          <Terminal className="w-3.5 h-3.5 text-white" />
          <span>{title || language}</span>
          <span className="px-2 py-0.5 rounded border border-white/25 text-white/80 uppercase text-[10px]">
            {language}
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-white/25 bg-black hover:bg-white hover:text-black text-white transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-[13.5px] leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}

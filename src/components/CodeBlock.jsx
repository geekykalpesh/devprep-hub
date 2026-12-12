import {
  Check,
  CheckCircle2,
  Copy,
  FileCode2,
  Pencil,
  Play,
  RotateCcw,
  Square,
  Terminal,
  Trash2,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { highlightCode } from "../utils/highlightCode";
import { getSandboxHint, runJavaScriptInSandbox } from "../utils/runCode";
import { runSqlQuery } from "../utils/runSql";

export function CodeBlock({ title, language = "javascript", code }) {
  const normalizedLang = (language || "javascript").toLowerCase();
  const isRunnableJS = normalizedLang === "javascript" || normalizedLang === "js";
  const isSQL =
    normalizedLang === "sql" ||
    normalizedLang === "postgresql" ||
    normalizedLang === "postgres";
  const isJSON = normalizedLang === "json";
  const canEdit = isRunnableJS || isSQL || isJSON;

  const [copied, setCopied] = useState(false);
  const [copiedMd, setCopiedMd] = useState(false);
  const [editing, setEditing] = useState(false);
  const [prevCode, setPrevCode] = useState(code);
  const [source, setSource] = useState(code);
  const [showOutput, setShowOutput] = useState(false);
  const [logs, setLogs] = useState([]);
  const [sqlTables, setSqlTables] = useState([]);
  const [runState, setRunState] = useState("idle"); // "idle" | "running" | "done" | "error" | "timeout" | "stopped"
  const [elapsedMs, setElapsedMs] = useState(null);
  const [hint, setHint] = useState(null);

  const stopRef = useRef(null);
  const textareaRef = useRef(null);
  const highlightRef = useRef(null);

  // Reset local buffer cleanly when parent passes a different snippet
  if (code !== prevCode) {
    setPrevCode(code);
    setSource(code);
    setEditing(false);
    setShowOutput(false);
    setLogs([]);
    setSqlTables([]);
    setRunState("idle");
    setElapsedMs(null);
    setHint(null);
  }

  // Clean up running sandbox iframe on unmount
  useEffect(() => {
    return () => {
      stopRef.current?.();
    };
  }, []);

  // Auto-focus editor when switching to Edit mode
  useEffect(() => {
    if (editing) {
      textareaRef.current?.focus();
    }
  }, [editing]);

  const lines = useMemo(() => highlightCode(source, language), [source, language]);
  const showLineNumbers = lines.length >= 2 && normalizedLang !== "text";
  const isModified = source !== code;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(source);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleCopyMarkdown = async () => {
    try {
      const fenced = `\`\`\`${normalizedLang}\n${source}\n\`\`\``;
      await navigator.clipboard.writeText(fenced);
      setCopiedMd(true);
      setTimeout(() => setCopiedMd(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleRun = async () => {
    stopRef.current?.();
    setShowOutput(true);
    setLogs([]);
    setSqlTables([]);
    setElapsedMs(null);
    setHint(null);

    if (isJSON) {
      try {
        const parsed = JSON.parse(source);
        const formatted = JSON.stringify(parsed, null, 2);
        setSource(formatted);
        setLogs([{ level: "info", text: "Valid JSON — formatted successfully." }]);
        setRunState("done");
      } catch (err) {
        setLogs([{ level: "error", text: err.message }]);
        setRunState("error");
      }
      return;
    }

    if (isSQL) {
      setHint(
        "In-browser SQLite + PostgreSQL compat • Tables: departments, employees, customers, users, orders, invoices, payouts"
      );
      setRunState("running");
      try {
        const res = await runSqlQuery(source);
        setElapsedMs(res.elapsedMs);
        const noteLogs = (res.notes || []).map((n) => ({ level: "warn", text: n }));
        if (!res.ok) {
          setLogs([{ level: "error", text: res.error }]);
          setRunState("error");
        } else if (res.results.length > 0) {
          setSqlTables(res.results);
          if (noteLogs.length > 0) setLogs(noteLogs);
          setRunState("done");
        } else {
          setLogs([
            ...noteLogs,
            {
              level: "info",
              text: `Query executed successfully (${res.rowsModified} row(s) affected).`,
            },
          ]);
          setRunState("done");
        }
      } catch (err) {
        setLogs([{ level: "error", text: err?.message || "Failed to load SQL engine." }]);
        setRunState("error");
      }
      return;
    }

    const sandboxHint = getSandboxHint(source);
    if (sandboxHint) {
      setHint(sandboxHint);
    }

    setRunState("running");
    let hasError = false;

    stopRef.current = runJavaScriptInSandbox(source, {
      onLog: (entry) => {
        if (entry.level === "error") hasError = true;
        setLogs((prev) => [...prev, entry]);
      },
      onDone: ({ status, elapsedMs: ms }) => {
        setElapsedMs(ms);
        setRunState(status === "done" && hasError ? "error" : status);
        stopRef.current = null;
      },
    });
  };

  const handleStop = () => {
    stopRef.current?.();
    stopRef.current = null;
  };

  const handleReset = () => {
    stopRef.current?.();
    setSource(code);
    setLogs([]);
    setSqlTables([]);
    setHint(null);
    setElapsedMs(null);
    setRunState("idle");
    setShowOutput(false);
  };

  const handleEditorKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      handleRun();
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      const el = e.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const next = `${source.slice(0, start)}  ${source.slice(end)}`;
      setSource(next);
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + 2;
      });
    }
  };

  const handleEditorScroll = (e) => {
    if (!highlightRef.current) return;
    highlightRef.current.scrollTop = e.currentTarget.scrollTop;
    highlightRef.current.scrollLeft = e.currentTarget.scrollLeft;
  };

  return (
    <div className="code-block rounded-xl overflow-hidden border border-black/20 dark:border-white/25 bg-black text-white shadow-sm">
      <div className="code-block-header flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-black border-b border-white/20 text-xs">
        <div className="flex items-center gap-2.5 text-white font-medium min-w-0">
          <div className="hidden sm:flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]/90" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]/90" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]/90" />
          </div>
          <Terminal className="w-3.5 h-3.5 text-white shrink-0" />
          <span className="truncate">{title || language}</span>
          <span className="code-block-lang px-2 py-0.5 rounded border border-white/25 text-white/80 uppercase text-[10px] shrink-0">
            {language}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {canEdit && (
            <button
              type="button"
              onClick={() => setEditing((prev) => !prev)}
              title={editing ? "Preview highlighted code" : "Edit code"}
              className={`code-block-btn inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-white/25 bg-black text-white transition-colors cursor-pointer ${
                editing ? "is-active" : ""
              }`}
            >
              {editing ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Done</span>
                </>
              ) : (
                <>
                  <Pencil className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Edit</span>
                </>
              )}
            </button>
          )}

          {isModified && (
            <button
              type="button"
              onClick={handleReset}
              title="Reset to original code"
              className="code-block-btn inline-flex items-center gap-1 px-2 py-1 rounded-md border border-white/25 bg-black text-white transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}

          {(isRunnableJS || isSQL || isJSON) && (
            runState === "running" ? (
              <button
                type="button"
                onClick={handleStop}
                className="code-block-run inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-semibold transition-opacity cursor-pointer"
              >
                <Square className="w-3 h-3 fill-current" />
                <span>Stop</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleRun}
                title={
                  isJSON
                    ? "Validate & format JSON"
                    : isSQL
                      ? "Run SQL in browser SQLite (Ctrl+Enter)"
                      : "Run code (Ctrl+Enter)"
                }
                className="code-block-run inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-semibold transition-opacity cursor-pointer"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>{isJSON ? "Format" : "Run"}</span>
              </button>
            )
          )}

          <button
            type="button"
            onClick={handleCopyMarkdown}
            title="Copy as Markdown fenced code block"
            className="code-block-btn hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-md border border-white/25 bg-black hover:bg-white hover:text-black text-white transition-colors cursor-pointer"
          >
            {copiedMd ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <FileCode2 className="w-3.5 h-3.5" />
            )}
            <span className="hidden md:inline">{copiedMd ? "MD Copied" : "MD"}</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="code-block-btn inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-white/25 bg-black hover:bg-white hover:text-black text-white transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {editing ? (
        <div className="relative">
          <div className="code-editor-wrap relative overflow-hidden">
            {/* Live syntax-highlighted layer behind the transparent textarea */}
            <pre
              ref={highlightRef}
              aria-hidden="true"
              className="code-editor-highlight pointer-events-none select-none py-4 overflow-hidden text-[14.5px] sm:text-[15px] leading-[1.75] m-0"
            >
              <code className="block min-w-fit">
                {lines.map((tokens, lineIdx) => (
                  <div
                    key={lineIdx}
                    className="code-line flex px-4 sm:px-5"
                  >
                    {showLineNumbers && (
                      <span
                        aria-hidden="true"
                        className="code-line-num select-none w-8 pr-4 text-right shrink-0 text-[13px] leading-[1.95]"
                      >
                        {lineIdx + 1}
                      </span>
                    )}
                    <span className="flex-1 whitespace-pre">
                      {tokens.length === 0 ? (
                        "\u200B"
                      ) : (
                        tokens.map((tok, tokIdx) =>
                          tok.type === "plain" ? (
                            tok.value
                          ) : (
                            <span key={tokIdx} className={`tok-${tok.type}`}>
                              {tok.value}
                            </span>
                          )
                        )
                      )}
                    </span>
                  </div>
                ))}
              </code>
            </pre>

            {/* Transparent interactive textarea aligned pixel-for-pixel above */}
            <textarea
              ref={textareaRef}
              value={source}
              onChange={(e) => setSource(e.target.value)}
              onKeyDown={handleEditorKeyDown}
              onScroll={handleEditorScroll}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              wrap="off"
              className={`code-editor absolute inset-0 w-full h-full py-4 pr-4 sm:pr-5 ${
                showLineNumbers ? "pl-12 sm:pl-13" : "pl-4 sm:pl-5"
              } text-[14.5px] sm:text-[15px] leading-[1.75] bg-transparent outline-none resize-none font-mono whitespace-pre overflow-auto`}
              aria-label="Editable code input"
            />
          </div>
          <div className="code-editor-hint px-4 py-1.5 text-[11px] flex items-center justify-between border-t border-white/10">
            <span>Editing mode — live syntax colors · Tab inserts 2 spaces</span>
            <span>
              {isRunnableJS || isSQL ? "Ctrl+Enter to Run" : "Click Format to validate"}
            </span>
          </div>
        </div>
      ) : (
        <pre className="py-4 overflow-x-auto text-[14.5px] sm:text-[15px] leading-[1.75]">
          <code className="block min-w-fit">
            {lines.map((tokens, lineIdx) => (
              <div
                key={lineIdx}
                className="code-line flex px-4 sm:px-5 transition-colors duration-100"
              >
                {showLineNumbers && (
                  <span
                    aria-hidden="true"
                    className="code-line-num select-none w-8 pr-4 text-right shrink-0 text-[13px] leading-[1.95]"
                  >
                    {lineIdx + 1}
                  </span>
                )}
                <span className="flex-1 whitespace-pre">
                  {tokens.length === 0 ? (
                    "\u200B"
                  ) : (
                    tokens.map((tok, tokIdx) =>
                      tok.type === "plain" ? (
                        tok.value
                      ) : (
                        <span key={tokIdx} className={`tok-${tok.type}`}>
                          {tok.value}
                        </span>
                      )
                    )
                  )}
                </span>
              </div>
            ))}
          </code>
        </pre>
      )}

      {showOutput && (
        <div className="code-output border-t">
          <div className="code-output-header flex items-center justify-between px-4 py-2 text-[11px] font-semibold uppercase tracking-wider">
            <div className="flex items-center gap-2">
              <span>Output</span>
              {runState === "running" && (
                <span className="code-status-running px-1.5 py-0.5 rounded text-[10px] normal-case">
                  Running…
                </span>
              )}
              {runState === "done" && (
                <span className="code-status-ok px-1.5 py-0.5 rounded text-[10px] normal-case">
                  Done{elapsedMs ? ` · ${elapsedMs}ms` : ""}
                </span>
              )}
              {runState === "error" && (
                <span className="code-status-err px-1.5 py-0.5 rounded text-[10px] normal-case">
                  Error{elapsedMs ? ` · ${elapsedMs}ms` : ""}
                </span>
              )}
              {runState === "timeout" && (
                <span className="code-status-warn px-1.5 py-0.5 rounded text-[10px] normal-case">
                  Timed out
                </span>
              )}
              {runState === "stopped" && (
                <span className="code-status-warn px-1.5 py-0.5 rounded text-[10px] normal-case">
                  Stopped
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setLogs([]);
                setHint(null);
                setShowOutput(false);
              }}
              className="inline-flex items-center gap-1 opacity-75 hover:opacity-100 cursor-pointer normal-case font-medium"
              aria-label="Clear output"
            >
              <Trash2 className="w-3 h-3" />
              <span>Clear</span>
            </button>
          </div>

          <div className="px-4 py-3 text-[13.5px] leading-relaxed font-mono space-y-1.5 max-h-64 overflow-y-auto">
            {hint && (
              <div className="code-log-warn text-xs pb-1.5 mb-1 border-b border-current/20">
                ℹ {hint}
              </div>
            )}

            {logs.length === 0 && sqlTables.length === 0 ? (
              <div className="opacity-55 text-xs italic">
                {runState === "running"
                  ? isSQL
                    ? "Running SQL query…"
                    : "Executing code…"
                  : isSQL
                    ? "No rows returned."
                    : "No console output. Use console.log(...) to print values."}
              </div>
            ) : (
              <>
                {sqlTables.map((tbl, tIdx) => (
                  <div key={tIdx} className="overflow-x-auto rounded-lg border border-white/15">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-white/10">
                          {tbl.columns.map((col) => (
                            <th
                              key={col}
                              className="px-3 py-1.5 font-semibold border-b border-white/15 whitespace-nowrap"
                            >
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {tbl.values.map((row, rIdx) => (
                          <tr key={rIdx} className="border-t border-white/10 hover:bg-white/5">
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className="px-3 py-1.5 whitespace-nowrap opacity-90"
                              >
                                {cell === null ? (
                                  <span className="italic opacity-50">NULL</span>
                                ) : (
                                  String(cell)
                                )}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ))}

                {logs.map((entry, idx) => (
                  <div
                    key={idx}
                    className={`flex items-start gap-2 whitespace-pre-wrap break-words code-log-${entry.level}`}
                  >
                    <span className="select-none opacity-65 shrink-0">
                      {entry.level === "error"
                        ? "✕"
                        : entry.level === "warn"
                          ? "⚠"
                          : "›"}
                    </span>
                    <span className="flex-1">{entry.text}</span>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

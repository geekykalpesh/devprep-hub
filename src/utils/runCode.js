/**
 * Executes JavaScript inside an isolated sandboxed iframe (no same-origin access)
 * and streams console logs/errors back to the parent via postMessage.
 */
export function runJavaScriptInSandbox(code, { onLog, onDone, timeoutMs = 2500 } = {}) {
  const runId = `run_${Date.now()}_${Math.random().toString(36).slice(2)}`;
  const startTime = performance.now();
  let finished = false;
  let idleTimer = null;

  const iframe = document.createElement("iframe");
  iframe.setAttribute("sandbox", "allow-scripts");
  iframe.setAttribute("aria-hidden", "true");
  iframe.style.cssText =
    "position:fixed;width:0;height:0;border:0;opacity:0;pointer-events:none;";

  const cleanup = () => {
    window.removeEventListener("message", handleMessage);
    clearTimeout(hardTimer);
    clearTimeout(idleTimer);
    if (iframe.parentNode) {
      iframe.parentNode.removeChild(iframe);
    }
  };

  const finish = (status = "done") => {
    if (finished) return;
    finished = true;
    const elapsedMs = Math.max(1, Math.round(performance.now() - startTime));
    cleanup();
    onDone?.({ status, elapsedMs });
  };

  const scheduleIdleFinish = (delayMs = 180) => {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => finish("done"), delayMs);
  };

  const handleMessage = (event) => {
    if (event.source !== iframe.contentWindow) return;
    const data = event.data;
    if (!data || data.runId !== runId) return;

    if (data.type === "log") {
      onLog?.({ level: data.level || "log", text: data.text });
      scheduleIdleFinish(220);
    } else if (data.type === "error") {
      onLog?.({ level: "error", text: data.text });
      scheduleIdleFinish(180);
    } else if (data.type === "complete") {
      // Allow immediate microtasks / setTimeout(..., 0) to flush logs before closing
      scheduleIdleFinish(200);
    }
  };

  window.addEventListener("message", handleMessage);

  const hardTimer = setTimeout(() => {
    finish("timeout");
  }, timeoutMs);

  const escapedCode = JSON.stringify(String(code));

  const srcdoc = `<!doctype html>
<html>
<head><meta charset="utf-8"></head>
<body>
<script>
(function() {
  var runId = ${JSON.stringify(runId)};
  function post(type, payload) {
    try {
      parent.postMessage(Object.assign({ runId: runId, type: type }, payload), "*");
    } catch (e) {}
  }

  function formatValue(val, depth) {
    if (depth === undefined) depth = 0;
    if (val === undefined) return "undefined";
    if (val === null) return "null";
    if (typeof val === "string") return depth > 0 ? JSON.stringify(val) : val;
    if (typeof val === "number" || typeof val === "boolean" || typeof val === "bigint") {
      return String(val);
    }
    if (typeof val === "symbol") return val.toString();
    if (typeof val === "function") {
      return "[Function: " + (val.name || "anonymous") + "]";
    }
    if (val instanceof Error) {
      return val.name + ": " + val.message;
    }
    if (depth >= 2) return Array.isArray(val) ? "[Array]" : "[Object]";
    try {
      var seen = new WeakSet();
      return JSON.stringify(val, function(key, value) {
        if (typeof value === "object" && value !== null) {
          if (seen.has(value)) return "[Circular]";
          seen.add(value);
        }
        if (typeof value === "bigint") return value.toString() + "n";
        if (value === undefined) return "__UNDEFINED__";
        if (typeof value === "function") return "[Function: " + (value.name || "anonymous") + "]";
        return value;
      }, 2).replace(/"__UNDEFINED__"/g, "undefined");
    } catch (e) {
      return Object.prototype.toString.call(val);
    }
  }

  ["log", "info", "warn", "error", "table"].forEach(function(level) {
    var orig = console[level];
    console[level] = function() {
      var parts = Array.prototype.slice.call(arguments).map(function(arg) {
        return formatValue(arg, 0);
      });
      post("log", {
        level: level === "table" ? "log" : level,
        text: parts.join(" ")
      });
      if (orig) orig.apply(console, arguments);
    };
  });

  window.addEventListener("error", function(event) {
    post("error", {
      text: event.message || "Runtime error"
    });
  });

  window.addEventListener("unhandledrejection", function(event) {
    var reason = event.reason;
    post("error", {
      text: "Unhandled Promise Rejection: " + formatValue(reason, 0)
    });
  });

  try {
    var userCode = ${escapedCode};
    var result = (0, eval)(userCode);
    if (result && typeof result.then === "function") {
      result.then(
        function() { post("complete", {}); },
        function(err) {
          post("error", { text: formatValue(err, 0) });
          post("complete", {});
        }
      );
    } else {
      post("complete", {});
    }
  } catch (err) {
    post("error", {
      text: (err && err.name ? err.name + ": " : "") + (err && err.message ? err.message : String(err))
    });
    post("complete", {});
  }
})();
</script>
</body>
</html>`;

  iframe.srcdoc = srcdoc;
  document.body.appendChild(iframe);

  return () => finish("stopped");
}

/**
 * Checks whether a JS snippet relies on module imports or Node-only globals
 * that cannot execute natively inside a browser sandbox.
 */
export function getSandboxHint(code = "") {
  if (/^\s*(import|export)\s/m.test(code)) {
    return "Note: ES module import/export syntax across multiple files requires a bundler or Node.js. Try editing this snippet into standalone JS to run it here.";
  }
  if (/\brequire\s*\(/.test(code)) {
    return "Note: require() / Node.js modules are not available in the browser sandbox.";
  }
  return null;
}

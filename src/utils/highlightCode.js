const JS_KEYWORDS = new Set([
  "async", "await", "break", "case", "catch", "class", "const", "continue",
  "debugger", "default", "delete", "do", "else", "enum", "export", "extends",
  "finally", "for", "from", "function", "if", "import", "in", "instanceof",
  "let", "new", "of", "return", "static", "super", "switch", "this", "throw",
  "try", "typeof", "var", "void", "while", "with", "yield", "as",
]);

const JS_LITERALS = new Set(["true", "false", "null", "undefined", "NaN", "Infinity"]);

const JS_TYPES = new Set([
  "Array", "Object", "String", "Number", "Boolean", "Symbol", "BigInt",
  "Promise", "Map", "Set", "WeakMap", "WeakSet", "Date", "RegExp", "Error",
  "TypeError", "ReferenceError", "SyntaxError", "JSON", "Math", "console",
  "window", "document", "process", "module", "exports", "require", "React",
  "useState", "useEffect", "useRef", "useMemo", "useCallback", "useContext",
  "useReducer", "fetch", "setTimeout", "setInterval", "clearTimeout", "clearInterval",
]);

const SQL_KEYWORDS = new Set([
  "SELECT", "FROM", "WHERE", "JOIN", "INNER", "LEFT", "RIGHT", "FULL", "OUTER",
  "CROSS", "ON", "AND", "OR", "NOT", "IN", "IS", "NULL", "AS", "ORDER", "BY",
  "ASC", "DESC", "GROUP", "HAVING", "LIMIT", "OFFSET", "DISTINCT", "UNION",
  "ALL", "INSERT", "INTO", "VALUES", "UPDATE", "SET", "DELETE", "CREATE",
  "ALTER", "DROP", "TABLE", "INDEX", "VIEW", "DATABASE", "SCHEMA", "PRIMARY",
  "KEY", "FOREIGN", "REFERENCES", "UNIQUE", "CHECK", "DEFAULT", "CONSTRAINT",
  "CASCADE", "BEGIN", "COMMIT", "ROLLBACK", "TRANSACTION", "WITH", "RECURSIVE",
  "CASE", "WHEN", "THEN", "ELSE", "END", "EXISTS", "BETWEEN", "LIKE", "ILIKE",
  "OVER", "PARTITION", "ROW_NUMBER", "RANK", "DENSE_RANK", "LAG", "LEAD",
  "COUNT", "SUM", "AVG", "MIN", "MAX", "COALESCE", "CAST", "RETURNING",
  "EXPLAIN", "ANALYZE", "TRUNCATE", "GRANT", "REVOKE", "TRIGGER", "FUNCTION",
]);

const SQL_TYPES = new Set([
  "INT", "INTEGER", "BIGINT", "SMALLINT", "SERIAL", "BIGSERIAL", "VARCHAR",
  "CHAR", "TEXT", "BOOLEAN", "BOOL", "DATE", "TIME", "TIMESTAMP", "TIMESTAMPTZ",
  "NUMERIC", "DECIMAL", "FLOAT", "DOUBLE", "REAL", "JSON", "JSONB", "UUID",
  "BYTEA", "ARRAY",
]);

function readString(code, start, quote) {
  let i = start + 1;
  while (i < code.length) {
    if (code[i] === "\\") {
      i += 2;
      continue;
    }
    if (code[i] === quote) {
      return i + 1;
    }
    if (quote !== "`" && code[i] === "\n") {
      return i;
    }
    i += 1;
  }
  return code.length;
}

function tokenizeLineJS(line, inBlockComment) {
  const tokens = [];
  let i = 0;

  while (i < line.length) {
    if (inBlockComment) {
      const endIdx = line.indexOf("*/", i);
      if (endIdx === -1) {
        tokens.push({ type: "comment", value: line.slice(i) });
        return { tokens, inBlockComment: true };
      }
      tokens.push({ type: "comment", value: line.slice(i, endIdx + 2) });
      i = endIdx + 2;
      inBlockComment = false;
      continue;
    }

    const ch = line[i];
    const next = line[i + 1];

    // Single-line comment
    if (ch === "/" && next === "/") {
      tokens.push({ type: "comment", value: line.slice(i) });
      break;
    }

    // Block comment
    if (ch === "/" && next === "*") {
      const endIdx = line.indexOf("*/", i + 2);
      if (endIdx === -1) {
        tokens.push({ type: "comment", value: line.slice(i) });
        return { tokens, inBlockComment: true };
      }
      tokens.push({ type: "comment", value: line.slice(i, endIdx + 2) });
      i = endIdx + 2;
      continue;
    }

    // Strings
    if (ch === '"' || ch === "'" || ch === "`") {
      const end = readString(line, i, ch);
      tokens.push({ type: "string", value: line.slice(i, end) });
      i = end;
      continue;
    }

    // JSX tag opening/closing like <Component or </div
    if (ch === "<" && (next === "/" || /[A-Za-z]/.test(next || ""))) {
      const tagMatch = line.slice(i).match(/^<\/?[A-Za-z][A-Za-z0-9._-]*/);
      if (tagMatch) {
        const raw = tagMatch[0];
        const prefixLen = raw.startsWith("</") ? 2 : 1;
        tokens.push({ type: "punctuation", value: raw.slice(0, prefixLen) });
        tokens.push({ type: "tag", value: raw.slice(prefixLen) });
        i += raw.length;
        continue;
      }
    }

    // Numbers
    if (/[0-9]/.test(ch) && (i === 0 || !/[A-Za-z0-9_$]/.test(line[i - 1]))) {
      const numMatch = line.slice(i).match(/^(?:0x[0-9a-fA-F]+|0b[01]+|[0-9]+(?:\.[0-9]+)?(?:e[+-]?[0-9]+)?)/);
      if (numMatch) {
        tokens.push({ type: "number", value: numMatch[0] });
        i += numMatch[0].length;
        continue;
      }
    }

    // Identifiers, keywords, functions, types
    if (/[A-Za-z_$]/.test(ch)) {
      let end = i + 1;
      while (end < line.length && /[A-Za-z0-9_$]/.test(line[end])) end += 1;
      const word = line.slice(i, end);

      let afterWs = end;
      while (afterWs < line.length && line[afterWs] === " ") afterWs += 1;
      const isCall = line[afterWs] === "(";
      const isProp = i > 0 && line[i - 1] === ".";

      let type = "plain";
      if (JS_KEYWORDS.has(word)) {
        type = "keyword";
      } else if (JS_LITERALS.has(word)) {
        type = "number";
      } else if (JS_TYPES.has(word)) {
        type = isCall ? "function" : "type";
      } else if (isCall) {
        type = "function";
      } else if (isProp) {
        type = "property";
      } else if (/^[A-Z][A-Za-z0-9]*$/.test(word) && word.length > 1) {
        type = "type";
      }

      tokens.push({ type, value: word });
      i = end;
      continue;
    }

    // Operators
    const opMatch = line.slice(i).match(/^(?:===|!==|=>|<=|>=|==|!=|&&|\|\||\?\?|\.\.\.|[=+\-*/%<>!&|?:]+)/);
    if (opMatch) {
      tokens.push({ type: "operator", value: opMatch[0] });
      i += opMatch[0].length;
      continue;
    }

    // Plain / whitespace / punctuation
    tokens.push({ type: "plain", value: ch });
    i += 1;
  }

  return { tokens, inBlockComment };
}

function tokenizeLineJSON(line) {
  const tokens = [];
  let i = 0;

  while (i < line.length) {
    const ch = line[i];

    if (ch === '"') {
      const end = readString(line, i, '"');
      const value = line.slice(i, end);
      let afterWs = end;
      while (afterWs < line.length && line[afterWs] === " ") afterWs += 1;
      const isKey = line[afterWs] === ":";
      tokens.push({ type: isKey ? "property" : "string", value });
      i = end;
      continue;
    }

    if (/[0-9-]/.test(ch)) {
      const numMatch = line.slice(i).match(/^-?[0-9]+(?:\.[0-9]+)?(?:e[+-]?[0-9]+)?/);
      if (numMatch) {
        tokens.push({ type: "number", value: numMatch[0] });
        i += numMatch[0].length;
        continue;
      }
    }

    if (/[a-z]/.test(ch)) {
      const litMatch = line.slice(i).match(/^(?:true|false|null)\b/);
      if (litMatch) {
        tokens.push({ type: "number", value: litMatch[0] });
        i += litMatch[0].length;
        continue;
      }
    }

    if (ch === "/" && line[i + 1] === "/") {
      tokens.push({ type: "comment", value: line.slice(i) });
      break;
    }

    tokens.push({ type: "plain", value: ch });
    i += 1;
  }

  return tokens;
}

function tokenizeLineSQL(line, inBlockComment) {
  const tokens = [];
  let i = 0;

  while (i < line.length) {
    if (inBlockComment) {
      const endIdx = line.indexOf("*/", i);
      if (endIdx === -1) {
        tokens.push({ type: "comment", value: line.slice(i) });
        return { tokens, inBlockComment: true };
      }
      tokens.push({ type: "comment", value: line.slice(i, endIdx + 2) });
      i = endIdx + 2;
      inBlockComment = false;
      continue;
    }

    const ch = line[i];
    const next = line[i + 1];

    if (ch === "-" && next === "-") {
      tokens.push({ type: "comment", value: line.slice(i) });
      break;
    }

    if (ch === "/" && next === "*") {
      const endIdx = line.indexOf("*/", i + 2);
      if (endIdx === -1) {
        tokens.push({ type: "comment", value: line.slice(i) });
        return { tokens, inBlockComment: true };
      }
      tokens.push({ type: "comment", value: line.slice(i, endIdx + 2) });
      i = endIdx + 2;
      continue;
    }

    if (ch === "'" || ch === '"') {
      const end = readString(line, i, ch);
      tokens.push({ type: "string", value: line.slice(i, end) });
      i = end;
      continue;
    }

    if (/[0-9]/.test(ch)) {
      const numMatch = line.slice(i).match(/^[0-9]+(?:\.[0-9]+)?/);
      if (numMatch) {
        tokens.push({ type: "number", value: numMatch[0] });
        i += numMatch[0].length;
        continue;
      }
    }

    if (/[A-Za-z_]/.test(ch)) {
      let end = i + 1;
      while (end < line.length && /[A-Za-z0-9_]/.test(line[end])) end += 1;
      const word = line.slice(i, end);
      const upper = word.toUpperCase();

      let afterWs = end;
      while (afterWs < line.length && line[afterWs] === " ") afterWs += 1;
      const isCall = line[afterWs] === "(";

      let type = "plain";
      if (SQL_KEYWORDS.has(upper)) {
        type = isCall && ["COUNT", "SUM", "AVG", "MIN", "MAX", "COALESCE", "ROW_NUMBER", "RANK", "DENSE_RANK", "LAG", "LEAD", "CAST"].includes(upper)
          ? "function"
          : "keyword";
      } else if (SQL_TYPES.has(upper)) {
        type = "type";
      } else if (upper === "TRUE" || upper === "FALSE") {
        type = "number";
      } else if (isCall) {
        type = "function";
      }

      tokens.push({ type, value: word });
      i = end;
      continue;
    }

    if (/[=<>!+\-*/%,;()]/.test(ch)) {
      tokens.push({ type: /[=<>!+\-*/%]/.test(ch) ? "operator" : "plain", value: ch });
      i += 1;
      continue;
    }

    tokens.push({ type: "plain", value: ch });
    i += 1;
  }

  return { tokens, inBlockComment };
}

/**
 * Tokenizes source code into per-line syntax token arrays for colorful rendering.
 * Supports JavaScript, JSX, JSON, SQL, and plain text.
 */
export function highlightCode(code = "", language = "javascript") {
  const normalized = (language || "text").toLowerCase();
  const lines = String(code).split("\n");

  if (normalized === "text" || normalized === "plain") {
    return lines.map((line) => [{ type: "plain", value: line }]);
  }

  let inBlockComment = false;

  return lines.map((line) => {
    if (normalized === "json") {
      return tokenizeLineJSON(line);
    }
    if (normalized === "sql" || normalized === "postgresql" || normalized === "postgres") {
      const res = tokenizeLineSQL(line, inBlockComment);
      inBlockComment = res.inBlockComment;
      return res.tokens;
    }
    const res = tokenizeLineJS(line, inBlockComment);
    inBlockComment = res.inBlockComment;
    return res.tokens;
  });
}

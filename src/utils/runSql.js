let sqlModulePromise = null;

async function getSqlModule() {
  if (!sqlModulePromise) {
    sqlModulePromise = (async () => {
      const mod = await import("sql.js");
      const initSqlJs = mod.default || mod;
      const base = import.meta.env.BASE_URL || "/";
      return initSqlJs({
        locateFile: () => `${base}sql-wasm.wasm`,
      });
    })();
  }
  return sqlModulePromise;
}

const SEED_TABLES = {
  departments: {
    schema: "departments(dept_id, name, dept_name, location)",
    sql: `
      CREATE TABLE departments (
        dept_id INTEGER PRIMARY KEY,
        id INTEGER,
        name TEXT NOT NULL,
        dept_name TEXT NOT NULL,
        location TEXT NOT NULL
      );
      INSERT INTO departments (dept_id, id, name, dept_name, location) VALUES
        (1, 1, 'Engineering', 'Engineering', 'Bengaluru'),
        (2, 2, 'Product', 'Product', 'Mumbai'),
        (3, 3, 'Design', 'Design', 'Pune'),
        (4, 4, 'Legal', 'Legal', 'Delhi');
    `,
  },
  employees: {
    schema: "employees(id, name, full_name, dept_id, role, salary, manager_id)",
    sql: `
      CREATE TABLE employees (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        full_name TEXT NOT NULL,
        dept_id INTEGER,
        department_id INTEGER,
        role TEXT NOT NULL,
        salary INTEGER NOT NULL,
        manager_id INTEGER
      );
      INSERT INTO employees (id, name, full_name, dept_id, department_id, role, salary, manager_id) VALUES
        (1, 'Aarav Mehta', 'Aarav Mehta', 1, 1, 'VP Engineering', 180000, NULL),
        (2, 'Priya Nair', 'Priya Nair', 2, 2, 'Product Manager', 120000, 1),
        (3, 'Rohan Verma', 'Rohan Verma', 1, 1, 'Backend Engineer', 95000, 1),
        (4, 'Sneha Iyer', 'Sneha Iyer', 1, 1, 'Senior Engineer', 135000, 1),
        (5, 'Kabir Shah', 'Kabir Shah', 3, 3, 'UI/UX Designer', 88000, 2),
        (6, 'Ananya Das', 'Ananya Das', 1, 1, 'Frontend Engineer', 102000, 4);
    `,
  },
  customers: {
    schema: "customers(customer_id, full_name, email, city)",
    sql: `
      CREATE TABLE customers (
        customer_id INTEGER PRIMARY KEY,
        id INTEGER,
        full_name TEXT NOT NULL,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        city TEXT NOT NULL
      );
      INSERT INTO customers (customer_id, id, full_name, name, email, city) VALUES
        (1, 1, 'Aarav Mehta', 'Aarav Mehta', 'aarav@devprep.io', 'Bengaluru'),
        (2, 2, 'Priya Nair', 'Priya Nair', 'priya@devprep.io', 'Mumbai'),
        (3, 3, 'Rohan Verma', 'Rohan Verma', 'rohan@devprep.io', 'Pune'),
        (4, 4, 'Meera Joshi', 'Meera Joshi', 'meera@devprep.io', 'Delhi');
    `,
  },
  users: {
    schema: "users(id, name, email, city, active)",
    sql: `
      CREATE TABLE users (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        city TEXT NOT NULL,
        active INTEGER DEFAULT 1
      );
      INSERT INTO users (id, name, email, city, active) VALUES
        (1, 'Kalpesh', 'kalpesh@devprep.io', 'Pune', 1),
        (2, 'Kartik', 'kartik@devprep.io', 'Mumbai', 1),
        (3, 'Meera', 'meera@devprep.io', 'Bengaluru', 1),
        (4, 'Dev', 'dev@devprep.io', 'Delhi', 0);
    `,
  },
  orders: {
    schema: "orders(order_id, customer_id, product, total_amount, status, created_at)",
    sql: `
      CREATE TABLE orders (
        order_id INTEGER PRIMARY KEY,
        id INTEGER,
        customer_id INTEGER NOT NULL,
        user_id INTEGER,
        product TEXT NOT NULL,
        total_amount REAL NOT NULL,
        amount REAL NOT NULL,
        status TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
      INSERT INTO orders (order_id, id, customer_id, user_id, product, total_amount, amount, status, created_at) VALUES
        (101, 101, 1, 1, 'Pro Course', 450.00, 450.00, 'completed', '2026-01-10'),
        (102, 102, 2, 2, 'SQL Guide', 220.00, 220.00, 'completed', '2026-02-14'),
        (103, 103, 1, 1, 'React Kit', 80.00, 80.00, 'pending', '2026-03-02'),
        (104, 104, 3, 3, 'System Design', 310.00, 310.00, 'completed', '2026-03-15');
    `,
  },
  invoices: {
    schema: "invoices(invoice_id, amount)",
    sql: `
      CREATE TABLE invoices (
        invoice_id INTEGER PRIMARY KEY,
        amount REAL NOT NULL
      );
      INSERT INTO invoices (invoice_id, amount) VALUES
        (1001, 500.00),
        (1002, 320.00),
        (1004, 250.00);
    `,
  },
  payouts: {
    schema: "payouts(invoice_id, amount)",
    sql: `
      CREATE TABLE payouts (
        invoice_id INTEGER PRIMARY KEY,
        amount REAL NOT NULL
      );
      INSERT INTO payouts (invoice_id, amount) VALUES
        (1001, 500.00),
        (1002, 320.00),
        (1009, 120.00);
    `,
  },
};

export const SAMPLE_TABLE_NAMES = Object.keys(SEED_TABLES);

export const SAMPLE_TABLE_SCHEMAS = Object.entries(SEED_TABLES).map(([name, def]) => ({
  name,
  schema: def.schema,
}));

function genRandomUuid() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function registerPostgresFunctions(db) {
  db.create_function("current_database", () => "devprep_db");
  db.create_function("current_schema", () => "public");
  db.create_function("current_user", () => "postgres");
  db.create_function("version", () => "PostgreSQL 16 (simulated in SQLite WASM)");
  db.create_function("now", () => new Date().toISOString());
  db.create_function("gen_random_uuid", () => genRandomUuid());
  db.create_function("concat", (...args) =>
    args.map((a) => (a === null || a === undefined ? "" : String(a))).join("")
  );
  db.create_function("left", (s, n) => String(s ?? "").slice(0, Math.max(0, Number(n) || 0)));
  db.create_function("right", (s, n) => {
    const str = String(s ?? "");
    const count = Math.max(0, Number(n) || 0);
    return count === 0 ? "" : str.slice(-count);
  });
}

function findUserCreatedTables(sql) {
  const created = new Set();
  const re = /\bCREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:"?[\w]+"?\.)?"?([\w]+)"?/gi;
  let m = re.exec(sql);
  while (m) {
    created.add(m[1].toLowerCase());
    m = re.exec(sql);
  }
  return created;
}

function normalizePostgresSyntax(rawSql) {
  const skippedNotes = [];
  let sql = String(rawSql || "");

  // Gracefully skip server/admin statements that don't exist in in-memory SQLite
  sql = sql.replace(
    /^\s*(CREATE\s+DATABASE|DROP\s+DATABASE|GRANT|REVOKE|ALTER\s+DATABASE|COMMENT\s+ON|ANALYZE|VACUUM)[^;]*;?/gim,
    (match) => {
      const cmd = match.trim().split(/\s+/).slice(0, 2).join(" ");
      skippedNotes.push(`Skipped server-only command: ${cmd}`);
      return "";
    }
  );

  // Common PostgreSQL DDL & expression compatibility rewrites
  sql = sql
    .replace(/\bILIKE\b/gi, "LIKE")
    .replace(/\bSERIAL\s+PRIMARY\s+KEY\b/gi, "INTEGER PRIMARY KEY AUTOINCREMENT")
    .replace(/\bBIGSERIAL\s+PRIMARY\s+KEY\b/gi, "INTEGER PRIMARY KEY AUTOINCREMENT")
    .replace(
      /\b(?:BIGINT|INT|INTEGER)\s+GENERATED\s+(?:ALWAYS|BY\s+DEFAULT)\s+AS\s+IDENTITY\s+PRIMARY\s+KEY\b/gi,
      "INTEGER PRIMARY KEY AUTOINCREMENT"
    )
    .replace(/\bDEFAULT\s+gen_random_uuid\s*\(\s*\)/gi, "")
    .replace(/\bDEFAULT\s+NOW\s*\(\s*\)/gi, "DEFAULT CURRENT_TIMESTAMP")
    .replace(/\b(?:TEXT|INT|INTEGER|VARCHAR)\s*\[\s*\]/gi, "TEXT")
    .replace(/\bTIMESTAMPTZ\b/gi, "TEXT")
    .replace(/\bJSONB\b/gi, "TEXT")
    .replace(/\bUUID\b/gi, "TEXT")
    .replace(
      /::\s*(?:TEXT|VARCHAR|INT|INTEGER|BIGINT|NUMERIC|FLOAT|BOOLEAN|DATE|TIMESTAMP|TIMESTAMPTZ|JSONB|UUID)\b/gi,
      ""
    );

  return { sql: sql.trim(), skippedNotes };
}

function attachInformationSchema(db, userCreatedTables) {
  const tableNames = new Set([
    ...SAMPLE_TABLE_NAMES.filter((t) => !userCreatedTables.has(t)),
    ...userCreatedTables,
  ]);
  const valuesSql = [...tableNames]
    .map((t) => `('public', '${t.replace(/'/g, "''")}', 'BASE TABLE')`)
    .join(",\n");

  db.run(`
    ATTACH DATABASE ':memory:' AS information_schema;
    CREATE TABLE information_schema.tables (
      table_schema TEXT NOT NULL,
      table_name TEXT NOT NULL,
      table_type TEXT NOT NULL
    );
    ${valuesSql ? `INSERT INTO information_schema.tables VALUES ${valuesSql};` : ""}
  `);
}

/**
 * Runs SQL statements inside an isolated in-memory SQLite (sql.js WASM) database
 * with smart sample table seeding and PostgreSQL compatibility normalization.
 */
export async function runSqlQuery(query) {
  const start = performance.now();
  const SQL = await getSqlModule();
  const db = new SQL.Database();

  try {
    registerPostgresFunctions(db);
    const { sql: preparedQuery, skippedNotes } = normalizePostgresSyntax(query);
    const userCreatedTables = findUserCreatedTables(preparedQuery);

    // Seed sample tables EXCEPT any table the user's own script is creating
    for (const [name, def] of Object.entries(SEED_TABLES)) {
      if (!userCreatedTables.has(name)) {
        db.run(def.sql);
      }
    }

    attachInformationSchema(db, userCreatedTables);

    if (!preparedQuery) {
      const elapsedMs = Math.max(1, Math.round(performance.now() - start));
      return {
        ok: true,
        results: [],
        elapsedMs,
        rowsModified: 0,
        notes: skippedNotes,
      };
    }

    const results = db.exec(preparedQuery);
    const elapsedMs = Math.max(1, Math.round(performance.now() - start));
    return {
      ok: true,
      results,
      elapsedMs,
      rowsModified: db.getRowsModified(),
      notes: skippedNotes,
    };
  } catch (err) {
    const elapsedMs = Math.max(1, Math.round(performance.now() - start));
    return {
      ok: false,
      error: err?.message || "SQL execution error",
      elapsedMs,
    };
  } finally {
    db.close();
  }
}

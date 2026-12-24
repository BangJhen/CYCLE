const store = globalThis.__anindyaTxStore || { seq: 0, logs: [] };
globalThis.__anindyaTxStore = store;

export function formatSqlPreview(sql, params = []) {
  let text = String(sql).trim();
  if (!params || params.length === 0) return text;
  params.forEach((value, idx) => {
    const token = `$${idx + 1}`;
    let literal;
    if (value === null || value === undefined) literal = "NULL";
    else if (typeof value === "boolean") literal = value ? "TRUE" : "FALSE";
    else if (typeof value === "number") literal = String(value);
    else {
      const str = String(value);
      const masked = str.startsWith("scrypt:") ? "scrypt:<MASKED>" : str;
      literal = `'${masked.replace(/'/g, "''")}'`;
    }
    text = text.replace(new RegExp(`\\${token}(?!\\d)`, "g"), literal);
  });
  return text;
}

export function recordTransaction({ label, method, path, status, statements, error }) {
  store.seq += 1;
  store.logs.unshift({
    id: store.seq,
    at: new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }),
    label,
    method: method || "POST",
    path: path || "",
    status,
    statements: statements || [],
    error: error || null,
    count: (statements || []).length,
  });
  if (store.logs.length > 60) {
    store.logs.length = 60;
  }
}

export function getTransactionLogs() {
  return store.logs;
}

export function clearTransactionLogs() {
  store.logs.length = 0;
}

import { useState } from "react";

const SECTIONS = ["Roadmap", "Cheat Sheet", "Query Anatomy", "JOINs Visual", "ERD Guide", "Common Mistakes", "Resources"];

// ── color tokens ──────────────────────────────────────────────
const C = {
  bg: "#0b0f1e", card: "#111827", border: "#1e2d45",
  blue: "#3b82f6", teal: "#14b8a6", amber: "#f59e0b",
  green: "#22c55e", red: "#ef4444", purple: "#a855f7",
  coral: "#f97316", muted: "#4a7fa5", text: "#cbd5e1", bright: "#e2e8f0",
};

// ── shared styles ─────────────────────────────────────────────
const pill = (color) => ({
  display: "inline-block", padding: "2px 10px", borderRadius: 20,
  fontSize: 10, fontWeight: 700, letterSpacing: 0.8, textTransform: "uppercase",
  background: color + "22", color, border: `1px solid ${color}44`,
});

const card = (extra = {}) => ({
  background: C.card, border: `1px solid ${C.border}`, borderRadius: 12,
  padding: 18, ...extra,
});

const mono = { fontFamily: "'Fira Code','Courier New',monospace" };

function Code({ children, color = C.teal }) {
  return (
    <code style={{ ...mono, background: "#0d1a2e", color, padding: "2px 8px", borderRadius: 4, fontSize: 12 }}>
      {children}
    </code>
  );
}

function SectionTitle({ label, color = C.blue }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
      <div style={{ width: 3, height: 24, background: color, borderRadius: 2 }} />
      <h2 style={{ margin: 0, fontSize: 18, color: C.bright, fontWeight: 700 }}>{label}</h2>
    </div>
  );
}

// ── ROADMAP ───────────────────────────────────────────────────
const ROADMAP = [
  {
    phase: "Phase 1", label: "Foundations", weeks: "Week 1–2", color: C.teal,
    icon: "🌱",
    topics: [
      { name: "What is a database?", desc: "Tables, rows, columns, primary/foreign keys" },
      { name: "SELECT & FROM", desc: "Your first query — retrieve all data" },
      { name: "Column aliases", desc: "SELECT name AS full_name" },
      { name: "LIMIT & DISTINCT", desc: "Control how many rows & remove duplicates" },
      { name: "Basic data types", desc: "TEXT, INTEGER, REAL, DATE, NULL" },
    ]
  },
  {
    phase: "Phase 2", label: "Filtering & Sorting", weeks: "Week 3–4", color: C.blue,
    icon: "🔍",
    topics: [
      { name: "WHERE clause", desc: "Filter rows by conditions" },
      { name: "Comparison operators", desc: "=, !=, >, <, >=, <=" },
      { name: "LIKE & wildcards", desc: "Pattern matching with % and _" },
      { name: "IN, BETWEEN, IS NULL", desc: "Shorthand filters" },
      { name: "AND, OR, NOT", desc: "Combine multiple conditions" },
      { name: "ORDER BY", desc: "Sort ASC or DESC" },
    ]
  },
  {
    phase: "Phase 3", label: "Aggregation & Groups", weeks: "Week 5–6", color: C.amber,
    icon: "📊",
    topics: [
      { name: "COUNT, SUM, AVG, MIN, MAX", desc: "Aggregate functions" },
      { name: "GROUP BY", desc: "Summarize data by category" },
      { name: "HAVING", desc: "Filter aggregated groups" },
      { name: "ROUND(), CAST()", desc: "Number formatting" },
    ]
  },
  {
    phase: "Phase 4", label: "Joining Tables", weeks: "Week 7–8", color: C.purple,
    icon: "🔗",
    topics: [
      { name: "INNER JOIN", desc: "Rows that match in both tables" },
      { name: "LEFT JOIN", desc: "All from left, matched from right" },
      { name: "RIGHT JOIN", desc: "All from right, matched from left" },
      { name: "Table aliases", desc: "Short names: FROM Customer c" },
      { name: "Joining 3+ tables", desc: "Chain multiple JOINs" },
    ]
  },
  {
    phase: "Phase 5", label: "Functions & CASE", weeks: "Week 9–10", color: C.coral,
    icon: "⚙️",
    topics: [
      { name: "String functions", desc: "UPPER, LOWER, LENGTH, SUBSTR" },
      { name: "Date functions", desc: "strftime, DATE(), JULIANDAY" },
      { name: "CASE WHEN", desc: "IF-THEN logic inside queries" },
      { name: "COALESCE / NULLIF", desc: "Handle NULL values gracefully" },
    ]
  },
  {
    phase: "Phase 6", label: "Subqueries & Views", weeks: "Week 11–12", color: C.green,
    icon: "🏗️",
    topics: [
      { name: "Subqueries in SELECT", desc: "Inline calculated values" },
      { name: "Subqueries in WHERE", desc: "Filter using another query" },
      { name: "IN clause subquery", desc: "WHERE id IN (SELECT ...)" },
      { name: "CREATE VIEW", desc: "Save a query as a virtual table" },
      { name: "CTEs (WITH clause)", desc: "Named temporary result sets" },
    ]
  },
];

function Roadmap() {
  const [open, setOpen] = useState(null);
  return (
    <div>
      <SectionTitle label="Learning Roadmap — SQL from Zero to Job-Ready" color={C.teal} />
      <p style={{ color: C.muted, fontSize: 13, marginBottom: 20, lineHeight: 1.7 }}>
        A structured 12-week path used across top SQL courses (LinkedIn Learning, DataCamp, roadmap.sh).
        Click any phase to expand topics. Complete them in order — each phase builds on the last.
      </p>
      {ROADMAP.map((r, i) => (
        <div key={i} style={{ marginBottom: 10 }}>
          <button onClick={() => setOpen(open === i ? null : i)} style={{
            width: "100%", display: "flex", alignItems: "center", gap: 14,
            background: open === i ? r.color + "18" : C.card,
            border: `1px solid ${open === i ? r.color + "66" : C.border}`,
            borderRadius: open === i ? "10px 10px 0 0" : 10,
            padding: "14px 18px", cursor: "pointer", textAlign: "left",
            transition: "all 0.2s",
          }}>
            <span style={{ fontSize: 20 }}>{r.icon}</span>
            <div style={{ flex: 1 }}>
              <span style={{ ...pill(r.color), marginRight: 8 }}>{r.phase}</span>
              <span style={{ color: C.bright, fontWeight: 700, fontSize: 15 }}>{r.label}</span>
            </div>
            <span style={{ color: C.muted, fontSize: 12 }}>{r.weeks}</span>
            <span style={{ color: r.color, fontSize: 14 }}>{open === i ? "▲" : "▼"}</span>
          </button>
          {open === i && (
            <div style={{
              background: r.color + "08", border: `1px solid ${r.color}33`,
              borderTop: "none", borderRadius: "0 0 10px 10px", padding: "14px 18px",
            }}>
              {r.topics.map((t, j) => (
                <div key={j} style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "6px 0", borderBottom: j < r.topics.length-1 ? `1px solid ${C.border}` : "none" }}>
                  <span style={{ color: r.color, fontSize: 14, marginTop: 1 }}>✓</span>
                  <div>
                    <span style={{ color: C.bright, fontSize: 13, fontWeight: 600 }}>{t.name}</span>
                    <span style={{ color: C.muted, fontSize: 12, marginLeft: 8 }}>{t.desc}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ── CHEAT SHEET ───────────────────────────────────────────────
const CHEAT = [
  {
    label: "Basic SELECT", color: C.teal,
    items: [
      { code: "SELECT * FROM Customer", note: "All columns" },
      { code: "SELECT FirstName, Email FROM Customer", note: "Specific columns" },
      { code: "SELECT DISTINCT Country FROM Customer", note: "Unique values only" },
      { code: "SELECT * FROM Customer LIMIT 10", note: "First 10 rows" },
      { code: "SELECT Name AS TrackTitle FROM Track", note: "Rename column" },
    ]
  },
  {
    label: "Filtering (WHERE)", color: C.blue,
    items: [
      { code: "WHERE Country = 'Germany'", note: "Exact match" },
      { code: "WHERE Total > 5 AND Total < 20", note: "Range" },
      { code: "WHERE Country IN ('USA','UK','France')", note: "List" },
      { code: "WHERE Total BETWEEN 5 AND 20", note: "Inclusive range" },
      { code: "WHERE Email LIKE '%@gmail.com'", note: "Pattern match" },
      { code: "WHERE Company IS NULL", note: "Missing value" },
      { code: "WHERE Name NOT LIKE 'A%'", note: "Negation" },
    ]
  },
  {
    label: "Sorting & Limiting", color: C.amber,
    items: [
      { code: "ORDER BY LastName ASC", note: "A → Z" },
      { code: "ORDER BY Total DESC", note: "Highest first" },
      { code: "ORDER BY Country, LastName", note: "Multiple columns" },
      { code: "LIMIT 5", note: "Only 5 rows" },
      { code: "LIMIT 10 OFFSET 20", note: "Pagination — rows 21-30" },
    ]
  },
  {
    label: "Aggregate Functions", color: C.purple,
    items: [
      { code: "SELECT COUNT(*) FROM Customer", note: "Total rows" },
      { code: "SELECT COUNT(Company) FROM Customer", note: "Non-NULL count" },
      { code: "SELECT SUM(Total) FROM Invoice", note: "Total revenue" },
      { code: "SELECT AVG(Total) FROM Invoice", note: "Average invoice" },
      { code: "SELECT MAX(Total), MIN(Total) FROM Invoice", note: "Extremes" },
      { code: "GROUP BY Country", note: "Group rows" },
      { code: "HAVING COUNT(*) > 5", note: "Filter groups" },
    ]
  },
  {
    label: "JOINs", color: C.coral,
    items: [
      { code: "INNER JOIN Invoice ON c.CustomerId = i.CustomerId", note: "Matching rows only" },
      { code: "LEFT JOIN Invoice ON c.CustomerId = i.CustomerId", note: "All customers + invoices if any" },
      { code: "FROM Customer c  -- alias", note: "Table alias shorthand" },
    ]
  },
  {
    label: "String Functions", color: C.green,
    items: [
      { code: "UPPER(FirstName)", note: "ALICE" },
      { code: "LOWER(Email)", note: "alice@mail.com" },
      { code: "LENGTH(FirstName)", note: "Character count" },
      { code: "SUBSTR(Name, 1, 3)", note: "First 3 chars" },
      { code: "FirstName || ' ' || LastName", note: "Concatenate" },
      { code: "REPLACE(Phone, '-', '')", note: "String replace" },
    ]
  },
  {
    label: "CASE & Conditionals", color: C.blue,
    items: [
      { code: "CASE WHEN Total > 10 THEN 'High'\n     WHEN Total > 5 THEN 'Medium'\n     ELSE 'Low' END", note: "Classify values" },
      { code: "COALESCE(Company, 'No Company')", note: "NULL fallback" },
      { code: "NULLIF(Country, 'Unknown')", note: "Convert to NULL" },
    ]
  },
  {
    label: "Subqueries", color: C.amber,
    items: [
      { code: "WHERE CustomerId IN (SELECT CustomerId FROM Invoice WHERE Total > 10)", note: "IN subquery" },
      { code: "SELECT *, (SELECT COUNT(*) FROM Invoice i WHERE i.CustomerId = c.CustomerId) AS InvCount FROM Customer c", note: "Correlated" },
    ]
  },
];

function CheatSheet() {
  return (
    <div>
      <SectionTitle label="SQL Cheat Sheet — Quick Reference" color={C.blue} />
      <p style={{ color: C.muted, fontSize: 13, marginBottom: 20, lineHeight: 1.7 }}>
        Every essential SQL pattern in one place. All examples use the Chinook database.
        Copy — paste — run in DB Browser.
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px,1fr))", gap: 14 }}>
        {CHEAT.map((section, i) => (
          <div key={i} style={{ ...card(), borderTop: `3px solid ${section.color}` }}>
            <div style={{ ...pill(section.color), marginBottom: 12 }}>{section.label}</div>
            {section.items.map((item, j) => (
              <div key={j} style={{ marginBottom: 8, padding: "6px 0", borderBottom: j < section.items.length-1 ? `1px solid ${C.border}` : "none" }}>
                <pre style={{ ...mono, background: "#0d1a2e", color: section.color, padding: "6px 10px", borderRadius: 6, fontSize: 11, margin: "0 0 4px", overflowX: "auto", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{item.code}</pre>
                <span style={{ color: C.muted, fontSize: 11 }}>→ {item.note}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── QUERY ANATOMY ─────────────────────────────────────────────
function QueryAnatomy() {
  const [highlighted, setHighlighted] = useState(null);
  const PARTS = [
    { id: "select", keyword: "SELECT", color: C.teal, desc: "Choose which columns to show", detail: "Use * for all columns, or list column names separated by commas. You can apply functions here like COUNT(), SUM(), UPPER()." },
    { id: "cols", keyword: "  c.FirstName, c.LastName,\n  COUNT(i.InvoiceId) AS InvoiceCount,\n  SUM(i.Total) AS TotalSpent", color: C.bright, desc: "Column list with aliases", detail: "Table aliases (c. and i.) tell SQL which table each column comes from — essential when joining tables that share column names." },
    { id: "from", keyword: "FROM", color: C.blue, desc: "Which table is the starting point", detail: "FROM tells SQL where to look for data. You can add an alias after the table name: FROM Customer c" },
    { id: "join", keyword: "  INNER JOIN Invoice i\n    ON c.CustomerId = i.CustomerId", color: C.purple, desc: "Link another table", detail: "INNER JOIN returns only rows where the ON condition matches in both tables. The ON clause specifies which columns connect the tables." },
    { id: "where", keyword: "WHERE c.Country = 'USA'", color: C.amber, desc: "Filter individual rows before grouping", detail: "WHERE runs before GROUP BY. Use it to filter raw rows. Cannot use aggregate functions here — use HAVING instead." },
    { id: "group", keyword: "GROUP BY c.CustomerId, c.FirstName, c.LastName", color: C.coral, desc: "Collapse rows into groups", detail: "Every column in SELECT that is NOT inside an aggregate function MUST appear in GROUP BY. SQLite is lenient about this, but other databases will error." },
    { id: "having", keyword: "HAVING SUM(i.Total) > 40", color: C.red, desc: "Filter groups after aggregation", detail: "HAVING runs after GROUP BY and can use aggregate functions. Think of it as WHERE for groups." },
    { id: "order", keyword: "ORDER BY TotalSpent DESC", color: C.green, desc: "Sort the final results", detail: "You can ORDER BY a column alias like TotalSpent, or a column not in the SELECT list. DESC = highest first, ASC = lowest first (default)." },
    { id: "limit", keyword: "LIMIT 10;", color: C.muted, desc: "Return only N rows", detail: "LIMIT runs last. Great for previewing large datasets. Combine with OFFSET for pagination: LIMIT 10 OFFSET 20 gives rows 21–30." },
  ];

  return (
    <div>
      <SectionTitle label="Anatomy of a SQL Query" color={C.teal} />
      <p style={{ color: C.muted, fontSize: 13, marginBottom: 20, lineHeight: 1.7 }}>
        Every clause in a SELECT statement has a specific purpose and execution order.
        Click any clause to learn what it does and when to use it.
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, alignItems: "start" }}>
        {/* Query block */}
        <div style={{ ...card(), ...mono, fontSize: 12, lineHeight: 1.9 }}>
          <div style={{ fontSize: 10, color: C.muted, marginBottom: 10, letterSpacing: 1 }}>FULL QUERY EXAMPLE</div>
          {PARTS.map(p => (
            <pre key={p.id}
              onClick={() => setHighlighted(highlighted === p.id ? null : p.id)}
              style={{
                margin: 0, padding: "3px 8px", borderRadius: 4, cursor: "pointer",
                background: highlighted === p.id ? p.color + "28" : "transparent",
                color: p.id === "cols" ? C.muted : p.color,
                borderLeft: highlighted === p.id ? `3px solid ${p.color}` : "3px solid transparent",
                whiteSpace: "pre-wrap", wordBreak: "break-word", transition: "all 0.15s",
              }}
            >{p.keyword}</pre>
          ))}
        </div>
        {/* Explanation panel */}
        <div>
          {highlighted ? (
            (() => {
              const p = PARTS.find(x => x.id === highlighted);
              return (
                <div style={{ ...card(), border: `1px solid ${p.color}44` }}>
                  <div style={{ ...pill(p.color), marginBottom: 10 }}>{p.id.toUpperCase()}</div>
                  <p style={{ color: C.bright, fontSize: 14, fontWeight: 700, margin: "0 0 8px" }}>{p.desc}</p>
                  <p style={{ color: C.muted, fontSize: 13, lineHeight: 1.7, margin: 0 }}>{p.detail}</p>
                </div>
              );
            })()
          ) : (
            <div style={{ ...card(), textAlign: "center", padding: 40 }}>
              <div style={{ fontSize: 32, marginBottom: 10 }}>👆</div>
              <p style={{ color: C.muted, fontSize: 13 }}>Click any clause in the query to see an explanation</p>
            </div>
          )}

          {/* Execution order */}
          <div style={{ ...card({ marginTop: 12 }), background: "#0d1a2e" }}>
            <div style={{ fontSize: 10, color: C.muted, marginBottom: 10, letterSpacing: 1 }}>SQL EXECUTION ORDER (not write order!)</div>
            {[
              ["1", "FROM + JOINs", C.blue],
              ["2", "WHERE", C.amber],
              ["3", "GROUP BY", C.coral],
              ["4", "HAVING", C.red],
              ["5", "SELECT", C.teal],
              ["6", "ORDER BY", C.green],
              ["7", "LIMIT", C.muted],
            ].map(([n, label, c]) => (
              <div key={n} style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 0" }}>
                <span style={{ width: 18, height: 18, borderRadius: "50%", background: c + "33", color: c, fontSize: 10, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, flexShrink: 0 }}>{n}</span>
                <span style={{ color: c, fontSize: 12, ...mono }}>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── JOINs VISUAL ─────────────────────────────────────────────
const JOIN_TYPES = [
  {
    name: "INNER JOIN", color: C.purple, icon: "∩",
    desc: "Returns rows where a match exists in BOTH tables. Unmatched rows are excluded.",
    sql: `SELECT c.FirstName, i.Total
FROM Customer c
INNER JOIN Invoice i
  ON c.CustomerId = i.CustomerId`,
    result: "Only customers WHO HAVE invoices",
    useCase: "When you only want complete records — e.g. customers with at least one order"
  },
  {
    name: "LEFT JOIN", color: C.teal, icon: "⊃",
    desc: "Returns ALL rows from the LEFT table, with matched rows from the right. Unmatched right side = NULL.",
    sql: `SELECT c.FirstName, i.Total
FROM Customer c
LEFT JOIN Invoice i
  ON c.CustomerId = i.CustomerId`,
    result: "All customers, NULL for those without invoices",
    useCase: "Find customers who have NOT placed an order (WHERE i.InvoiceId IS NULL)"
  },
  {
    name: "RIGHT JOIN", color: C.coral, icon: "⊂",
    desc: "Returns ALL rows from the RIGHT table, with matched rows from the left. Less common — can usually be rewritten as a LEFT JOIN.",
    sql: `SELECT c.FirstName, i.Total
FROM Customer c
RIGHT JOIN Invoice i
  ON c.CustomerId = i.CustomerId`,
    result: "All invoices, even if customer was deleted",
    useCase: "When the right table is your primary focus (e.g. audit all invoices)"
  },
];

function JoinsVisual() {
  const [active, setActive] = useState(0);
  const jt = JOIN_TYPES[active];

  return (
    <div>
      <SectionTitle label="SQL JOINs — Visual Guide" color={C.purple} />
      <p style={{ color: C.muted, fontSize: 13, marginBottom: 20, lineHeight: 1.7 }}>
        JOINs let you combine data from multiple tables. The type of join determines which rows appear in the result.
        The Chinook database connects Customers ↔ Invoices ↔ Tracks ↔ Albums ↔ Artists.
      </p>
      <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
        {JOIN_TYPES.map((j, i) => (
          <button key={i} onClick={() => setActive(i)} style={{
            flex: 1, padding: "10px 14px", borderRadius: 8, border: `1px solid ${active === i ? j.color : C.border}`,
            background: active === i ? j.color + "18" : "transparent",
            color: active === i ? j.color : C.muted, fontWeight: 700, fontSize: 13, cursor: "pointer",
            transition: "all 0.2s",
          }}>{j.name}</button>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {/* Venn diagram */}
        <div style={{ ...card(), display: "flex", flexDirection: "column", alignItems: "center", padding: 24 }}>
          <svg width="220" height="140" viewBox="0 0 220 140">
            {/* Left circle (Customer) */}
            <circle cx="80" cy="70" r="55"
              fill={active === 1 ? jt.color + "40" : "transparent"}
              stroke={jt.color} strokeWidth="2" opacity="0.8" />
            {/* Right circle (Invoice) */}
            <circle cx="140" cy="70" r="55"
              fill={active === 2 ? jt.color + "40" : "transparent"}
              stroke={jt.color} strokeWidth="2" opacity="0.8" />
            {/* Intersection highlight */}
            {active === 0 && (
              <clipPath id="cl"><circle cx="80" cy="70" r="55" /></clipPath>
            )}
            {active === 0 && (
              <circle cx="140" cy="70" r="55" fill={jt.color + "55"} clipPath="url(#cl)" />
            )}
            <text x="58" y="70" textAnchor="middle" fill={C.text} fontSize="11" fontFamily="sans-serif">Customer</text>
            <text x="162" y="70" textAnchor="middle" fill={C.text} fontSize="11" fontFamily="sans-serif">Invoice</text>
            <text x="110" y="58" textAnchor="middle" fill={jt.color} fontSize="18" fontWeight="700">{jt.icon}</text>
          </svg>
          <div style={{ textAlign: "center" }}>
            <p style={{ color: C.bright, fontWeight: 700, fontSize: 14, margin: "0 0 4px" }}>{jt.result}</p>
            <p style={{ color: C.muted, fontSize: 12, margin: 0 }}>{jt.desc}</p>
          </div>
        </div>

        {/* SQL + use case */}
        <div>
          <pre style={{ ...mono, background: "#0d1a2e", border: `1px solid ${jt.color}33`, color: jt.color, padding: 14, borderRadius: 8, fontSize: 12, overflowX: "auto", marginBottom: 12, whiteSpace: "pre-wrap" }}>{jt.sql}</pre>
          <div style={{ ...card(), borderLeft: `3px solid ${jt.color}` }}>
            <div style={{ fontSize: 10, color: C.muted, letterSpacing: 1, marginBottom: 6 }}>WHEN TO USE</div>
            <p style={{ color: C.text, fontSize: 13, margin: 0, lineHeight: 1.7 }}>{jt.useCase}</p>
          </div>
        </div>
      </div>

      {/* Chinook relationship map */}
      <div style={{ ...card({ marginTop: 16 }), background: "#0d1a2e" }}>
        <div style={{ fontSize: 10, color: C.muted, letterSpacing: 1, marginBottom: 12 }}>CHINOOK TABLE RELATIONSHIPS</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", justifyContent: "center", fontSize: 12 }}>
          {[
            ["Artist", "ArtistId", C.teal], ["→", null, C.muted],
            ["Album", "AlbumId", C.blue], ["→", null, C.muted],
            ["Track", "TrackId", C.purple], ["→", null, C.muted],
            ["InvoiceLine", "InvoiceLineId", C.coral], ["→", null, C.muted],
            ["Invoice", "InvoiceId", C.amber], ["→", null, C.muted],
            ["Customer", "CustomerId", C.green],
          ].map(([name, key, color], i) =>
            name === "→" ? <span key={i} style={{ color: C.border, fontSize: 18 }}>→</span> : (
              <div key={i} style={{ background: color + "18", border: `1px solid ${color}44`, borderRadius: 8, padding: "6px 12px", textAlign: "center" }}>
                <div style={{ color, fontWeight: 700, fontSize: 12 }}>{name}</div>
                <div style={{ color: C.muted, fontSize: 10 }}>{key}</div>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}

// ── ERD GUIDE ─────────────────────────────────────────────────
const TABLES_DEF = [
  { name: "Customer", color: C.green, pk: "CustomerId", cols: ["FirstName", "LastName", "Company", "City", "Country", "Email", "SupportRepId →Employee"] },
  { name: "Invoice", color: C.amber, pk: "InvoiceId", cols: ["CustomerId →Customer", "InvoiceDate", "BillingCity", "BillingCountry", "Total"] },
  { name: "InvoiceLine", color: C.coral, pk: "InvoiceLineId", cols: ["InvoiceId →Invoice", "TrackId →Track", "UnitPrice", "Quantity"] },
  { name: "Track", color: C.purple, pk: "TrackId", cols: ["Name", "AlbumId →Album", "GenreId →Genre", "Composer", "Milliseconds", "UnitPrice"] },
  { name: "Album", color: C.blue, pk: "AlbumId", cols: ["Title", "ArtistId →Artist"] },
  { name: "Artist", color: C.teal, pk: "ArtistId", cols: ["Name"] },
  { name: "Genre", color: C.red, pk: "GenreId", cols: ["Name"] },
  { name: "Employee", color: C.muted, pk: "EmployeeId", cols: ["FirstName", "LastName", "Title", "ReportsTo →Employee", "HireDate"] },
];

function ERDGuide() {
  const [selected, setSelected] = useState(null);
  const tbl = selected ? TABLES_DEF.find(t => t.name === selected) : null;
  return (
    <div>
      <SectionTitle label="Entity Relationship Diagram (ERD) — Chinook Database" color={C.amber} />
      <p style={{ color: C.muted, fontSize: 13, marginBottom: 20, lineHeight: 1.7 }}>
        An ERD shows all tables, their columns, and how they connect. The <strong style={{ color: C.bright }}>→</strong> symbol means a foreign key pointing to another table's primary key.
        Click any table to see its columns.
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px,1fr))", gap: 10, marginBottom: 16 }}>
        {TABLES_DEF.map(t => (
          <div key={t.name} onClick={() => setSelected(selected === t.name ? null : t.name)} style={{
            ...card(), cursor: "pointer", borderTop: `3px solid ${t.color}`,
            border: selected === t.name ? `2px solid ${t.color}` : `1px solid ${C.border}`,
            background: selected === t.name ? t.color + "18" : C.card,
            transition: "all 0.15s",
          }}>
            <div style={{ color: t.color, fontWeight: 700, fontSize: 13, marginBottom: 6 }}>{t.name}</div>
            <div style={{ ...pill(t.color) }}>PK: {t.pk}</div>
            <div style={{ color: C.muted, fontSize: 11, marginTop: 6 }}>{t.cols.length} columns</div>
          </div>
        ))}
      </div>
      {tbl && (
        <div style={{ ...card(), borderLeft: `3px solid ${tbl.color}` }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <span style={{ color: tbl.color, fontWeight: 700, fontSize: 16 }}>{tbl.name}</span>
            <span style={{ ...pill(tbl.color) }}>Table</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px,1fr))", gap: 6 }}>
            <div style={{ padding: "8px 12px", background: tbl.color + "28", borderRadius: 6 }}>
              <div style={{ fontSize: 10, color: tbl.color, letterSpacing: 1, marginBottom: 2 }}>PRIMARY KEY</div>
              <div style={{ color: C.bright, fontWeight: 700, fontSize: 13, ...mono }}>{tbl.pk}</div>
            </div>
            {tbl.cols.map((c, i) => {
              const isFK = c.includes("→");
              const [col, ref] = c.split(" →");
              return (
                <div key={i} style={{ padding: "8px 12px", background: isFK ? tbl.color + "12" : "#0d1a2e", borderRadius: 6, border: isFK ? `1px solid ${tbl.color}33` : "none" }}>
                  {isFK && <div style={{ fontSize: 10, color: tbl.color, letterSpacing: 1, marginBottom: 2 }}>FK → {ref}</div>}
                  <div style={{ color: isFK ? tbl.color : C.text, fontSize: 12, ...mono }}>{col}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* How to read an ERD */}
      <div style={{ ...card({ marginTop: 16 }), background: "#0d1a2e" }}>
        <div style={{ fontSize: 10, color: C.muted, letterSpacing: 1, marginBottom: 12 }}>HOW TO READ AN ERD</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px,1fr))", gap: 10 }}>
          {[
            { sym: "PK", color: C.amber, label: "Primary Key", desc: "Unique identifier for each row. Never null, always unique." },
            { sym: "FK →", color: C.coral, label: "Foreign Key", desc: "Points to a primary key in another table. Creates the relationship." },
            { sym: "1 → N", color: C.blue, label: "One-to-Many", desc: "One Artist has many Albums. One Customer has many Invoices." },
            { sym: "NULL?", color: C.muted, label: "Optional column", desc: "Columns without NOT NULL can be empty. Handle with IS NULL / COALESCE." },
          ].map((item, i) => (
            <div key={i} style={{ padding: "10px 12px", background: item.color + "0f", borderRadius: 8, border: `1px solid ${item.color}22` }}>
              <code style={{ ...mono, color: item.color, fontSize: 13, fontWeight: 700 }}>{item.sym}</code>
              <div style={{ color: C.bright, fontSize: 12, fontWeight: 700, marginTop: 4 }}>{item.label}</div>
              <div style={{ color: C.muted, fontSize: 11, lineHeight: 1.5, marginTop: 2 }}>{item.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── COMMON MISTAKES ───────────────────────────────────────────
const MISTAKES = [
  {
    title: "Forgetting GROUP BY columns",
    color: C.red,
    wrong: "SELECT Country, COUNT(*) FROM Customer",
    right: "SELECT Country, COUNT(*) FROM Customer GROUP BY Country",
    explain: "Every column in SELECT that isn't inside an aggregate MUST be in GROUP BY. Otherwise SQL doesn't know which row's value to use for the group.",
  },
  {
    title: "Using WHERE for aggregate filters",
    color: C.coral,
    wrong: "SELECT Country, COUNT(*) AS c FROM Customer\nWHERE COUNT(*) > 3\nGROUP BY Country",
    right: "SELECT Country, COUNT(*) AS c FROM Customer\nGROUP BY Country\nHAVING COUNT(*) > 3",
    explain: "WHERE runs before groups are formed, so aggregate functions don't exist yet. Use HAVING to filter groups after GROUP BY.",
  },
  {
    title: "Confusing = with LIKE",
    color: C.amber,
    wrong: "WHERE Email = '%gmail%'",
    right: "WHERE Email LIKE '%gmail%'",
    explain: "= does exact matching. % wildcards only work with LIKE. WHERE Email = '%gmail%' will find zero rows.",
  },
  {
    title: "Missing table alias on JOIN",
    color: C.purple,
    wrong: "SELECT FirstName, Total FROM Customer\nJOIN Invoice ON CustomerId = CustomerId",
    right: "SELECT c.FirstName, i.Total FROM Customer c\nJOIN Invoice i ON c.CustomerId = i.CustomerId",
    explain: "When two tables share a column name, SQL needs table.column notation. Without it, you get 'ambiguous column' errors.",
  },
  {
    title: "NULL comparisons",
    color: C.blue,
    wrong: "WHERE Company = NULL",
    right: "WHERE Company IS NULL",
    explain: "NULL is not a value — it means 'unknown'. You cannot use = to compare with NULL. Always use IS NULL or IS NOT NULL.",
  },
  {
    title: "ORDER BY before LIMIT",
    color: C.teal,
    wrong: "SELECT * FROM Invoice LIMIT 5 ORDER BY Total DESC",
    right: "SELECT * FROM Invoice ORDER BY Total DESC LIMIT 5",
    explain: "SQL clause order is fixed: SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT. Any other order causes a syntax error.",
  },
  {
    title: "Counting NULL values",
    color: C.green,
    wrong: "SELECT COUNT(Company) FROM Customer  -- misses NULLs",
    right: "SELECT COUNT(*) FROM Customer  -- counts all rows\nSELECT COUNT(Company) FROM Customer  -- counts non-NULL only",
    explain: "COUNT(*) counts all rows. COUNT(column) skips NULL values in that column. Know which you need!",
  },
  {
    title: "Case-sensitivity in string comparisons",
    color: C.muted,
    wrong: "WHERE Country = 'germany'  -- may miss 'Germany'",
    right: "WHERE LOWER(Country) = 'germany'  -- safe\n-- or: WHERE Country = 'Germany'  -- exact match",
    explain: "SQLite string comparisons are case-insensitive by default, but PostgreSQL and MySQL are not. Use LOWER() for portable code.",
  },
];

function CommonMistakes() {
  const [open, setOpen] = useState(null);
  return (
    <div>
      <SectionTitle label="Common SQL Mistakes & How to Fix Them" color={C.red} />
      <p style={{ color: C.muted, fontSize: 13, marginBottom: 20, lineHeight: 1.7 }}>
        These are the 8 most frequent errors beginners make. Click each one to see the wrong vs correct approach.
      </p>
      {MISTAKES.map((m, i) => (
        <div key={i} style={{ marginBottom: 10 }}>
          <button onClick={() => setOpen(open === i ? null : i)} style={{
            width: "100%", display: "flex", alignItems: "center", gap: 12,
            background: open === i ? m.color + "14" : C.card,
            border: `1px solid ${open === i ? m.color + "66" : C.border}`,
            borderRadius: open === i ? "10px 10px 0 0" : 10,
            padding: "12px 16px", cursor: "pointer", textAlign: "left",
          }}>
            <span style={{ color: C.red, fontSize: 16 }}>⚠</span>
            <span style={{ flex: 1, color: C.bright, fontWeight: 600, fontSize: 13 }}>{m.title}</span>
            <span style={{ color: m.color }}>{open === i ? "▲" : "▼"}</span>
          </button>
          {open === i && (
            <div style={{
              background: "#0b0f1e", border: `1px solid ${m.color}33`,
              borderTop: "none", borderRadius: "0 0 10px 10px", padding: 16,
            }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
                <div>
                  <div style={{ ...pill(C.red), marginBottom: 6 }}>✗ Wrong</div>
                  <pre style={{ ...mono, background: "#1a0d0d", color: C.red, padding: 12, borderRadius: 6, fontSize: 11, margin: 0, overflowX: "auto", whiteSpace: "pre-wrap" }}>{m.wrong}</pre>
                </div>
                <div>
                  <div style={{ ...pill(C.green), marginBottom: 6 }}>✓ Correct</div>
                  <pre style={{ ...mono, background: "#0d1a0d", color: C.green, padding: 12, borderRadius: 6, fontSize: 11, margin: 0, overflowX: "auto", whiteSpace: "pre-wrap" }}>{m.right}</pre>
                </div>
              </div>
              <div style={{ padding: "10px 14px", background: m.color + "10", borderRadius: 6, borderLeft: `3px solid ${m.color}` }}>
                <p style={{ color: C.text, fontSize: 13, margin: 0, lineHeight: 1.7 }}>💡 {m.explain}</p>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ── RESOURCES ─────────────────────────────────────────────────
const RESOURCES = [
  {
    category: "Practice Platforms", color: C.teal,
    items: [
      { name: "SQLiteOnline", url: "https://sqliteonline.com", desc: "Run SQLite queries in your browser — no install needed. Upload your own .db file." },
      { name: "DataLemur", url: "https://datalemur.com", desc: "60+ real SQL interview questions from Facebook, Google, Amazon. Free with hints." },
      { name: "SQLZoo", url: "https://sqlzoo.net", desc: "Interactive tutorials with in-browser execution. Great for JOIN practice." },
      { name: "LeetCode SQL", url: "https://leetcode.com/problemset/database/", desc: "Interview-style questions. Filter by Easy/Medium/Hard." },
    ]
  },
  {
    category: "Tools", color: C.blue,
    items: [
      { name: "DB Browser for SQLite", url: "https://sqlitebrowser.org/dl/", desc: "Free desktop app. Windows/Mac/Linux. Download Chinook.db and start querying. ★★★★★" },
      { name: "DBeaver (free)", url: "https://dbeaver.io", desc: "Universal database IDE. Works with SQLite, MySQL, PostgreSQL, and more." },
      { name: "TablePlus", url: "https://tableplus.com", desc: "Beautiful, fast GUI for multiple databases. Free tier available." },
    ]
  },
  {
    category: "Reference & Docs", color: C.amber,
    items: [
      { name: "SQLite Docs", url: "https://sqlite.org/lang.html", desc: "Official SQLite language reference. Use Ctrl+F to search for any function." },
      { name: "W3Schools SQL", url: "https://w3schools.com/sql", desc: "Friendly reference with examples and a Try-it editor. Good for quick lookups." },
      { name: "Mode SQL Tutorial", url: "https://mode.com/sql-tutorial/", desc: "Excellent free tutorial with real datasets. Covers basics through window functions." },
    ]
  },
  {
    category: "Datasets to Practice With", color: C.purple,
    items: [
      { name: "Chinook Database", url: "https://github.com/lerocha/chinook-database", desc: "The one used in this course. Music store — customers, albums, tracks, invoices." },
      { name: "Northwind Database", url: "https://github.com/jpwhite3/northwind-SQLite3", desc: "Classic Microsoft sample. Orders, products, employees, suppliers." },
      { name: "Kaggle Datasets", url: "https://kaggle.com/datasets", desc: "Thousands of real-world datasets. Search for 'SQLite' to find ready-to-use files." },
    ]
  },
  {
    category: "Video Courses", color: C.green,
    items: [
      { name: "LinkedIn Learning (this course)", url: "https://linkedin.com/learning", desc: "SQL Essential Training by Walter Shields. The course you're in right now!" },
      { name: "Alex Freberg (YouTube)", url: "https://www.youtube.com/@AlexTheAnalyst", desc: "Free SQL Basics, Intermediate, and Advanced playlists. Highly recommended." },
      { name: "Danny Ma — 8 Week SQL Challenge", url: "https://8weeksqlchallenge.com", desc: "8 open-ended real-world SQL case studies. Takes ~3 days if you focus." },
    ]
  },
];

function Resources() {
  return (
    <div>
      <SectionTitle label="Resources, Tools & Further Learning" color={C.green} />
      <p style={{ color: C.muted, fontSize: 13, marginBottom: 20, lineHeight: 1.7 }}>
        Curated resources researched from top SQL learning communities (DataCamp, roadmap.sh, datalemur.com).
        Everything here is free or has a free tier.
      </p>
      {RESOURCES.map((section, i) => (
        <div key={i} style={{ marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <div style={{ width: 2, height: 18, background: section.color, borderRadius: 1 }} />
            <h3 style={{ margin: 0, color: section.color, fontSize: 14, fontWeight: 700, letterSpacing: 0.5 }}>{section.category}</h3>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px,1fr))", gap: 10 }}>
            {section.items.map((item, j) => (
              <div key={j} style={{ ...card(), borderLeft: `3px solid ${section.color}44`, transition: "all 0.15s" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                  <span style={{ color: section.color, fontWeight: 700, fontSize: 13 }}>{item.name}</span>
                  <a href={item.url} target="_blank" rel="noopener noreferrer" style={{
                    ...pill(section.color), textDecoration: "none", cursor: "pointer", flexShrink: 0,
                  }}>Open →</a>
                </div>
                <p style={{ color: C.muted, fontSize: 12, margin: 0, lineHeight: 1.6 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Quick install guide */}
      <div style={{ ...card({ marginTop: 10 }), background: "#0d1a2e", borderTop: `3px solid ${C.blue}` }}>
        <div style={{ fontSize: 10, color: C.blue, letterSpacing: 1, marginBottom: 12 }}>QUICK START — DB BROWSER ON WINDOWS</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px,1fr))", gap: 10 }}>
          {[
            ["1", "Download", "Go to sqlitebrowser.org/dl → Download 'DB Browser for SQLite' (.exe)", C.teal],
            ["2", "Install", "Run the installer → Accept defaults → Launch", C.blue],
            ["3", "Get Chinook", "Download Chinook_Sqlite.sqlite from github.com/lerocha/chinook-database", C.purple],
            ["4", "Open DB", "File → Open Database → select Chinook_Sqlite.sqlite", C.amber],
            ["5", "Write SQL", "Click 'Execute SQL' tab → type query → press Ctrl+Return", C.green],
            ["6", "Export", "File → Export → to CSV/JSON for further analysis", C.coral],
          ].map(([n, title, desc, color]) => (
            <div key={n} style={{ padding: "10px 12px", background: color + "0f", borderRadius: 8 }}>
              <div style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 4 }}>
                <span style={{ width: 20, height: 20, borderRadius: "50%", background: color + "33", color, fontSize: 10, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, flexShrink: 0 }}>{n}</span>
                <span style={{ color, fontSize: 12, fontWeight: 700 }}>{title}</span>
              </div>
              <p style={{ color: C.muted, fontSize: 11, margin: 0, lineHeight: 1.5 }}>{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── MAIN APP ──────────────────────────────────────────────────
export default function SQLLearningHub() {
  const [section, setSection] = useState(0);

  const CONTENT = [<Roadmap/>, <CheatSheet/>, <QueryAnatomy/>, <JoinsVisual/>, <ERDGuide/>, <CommonMistakes/>, <Resources/>];
  const ICONS = ["🗺️", "📋", "🔬", "🔗", "🗄️", "⚠️", "📚"];
  const COLORS = [C.teal, C.blue, C.teal, C.purple, C.amber, C.red, C.green];

  return (
    <div style={{ background: C.bg, minHeight: "100vh", fontFamily: "'Segoe UI','Inter',system-ui,sans-serif", color: C.text }}>
      {/* Header */}
      <div style={{ background: "#080c18", borderBottom: `1px solid ${C.border}`, padding: "14px 24px", position: "sticky", top: 0, zIndex: 10 }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: `linear-gradient(135deg,${C.teal},${C.blue})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>📖</div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: C.bright }}>SQL Learning Hub</div>
              <div style={{ fontSize: 10, color: C.muted }}>Complete Student Reference — Chinook Database</div>
            </div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
            {SECTIONS.map((s, i) => (
              <button key={i} onClick={() => setSection(i)} style={{
                padding: "5px 12px", borderRadius: 6, border: "none", cursor: "pointer",
                background: section === i ? COLORS[i] + "22" : "transparent",
                color: section === i ? COLORS[i] : C.muted,
                fontSize: 11, fontWeight: section === i ? 700 : 400,
                borderBottom: section === i ? `2px solid ${COLORS[i]}` : "2px solid transparent",
                transition: "all 0.15s",
              }}>{ICONS[i]} {s}</button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "28px 20px" }}>
        {CONTENT[section]}
      </div>
    </div>
  );
}

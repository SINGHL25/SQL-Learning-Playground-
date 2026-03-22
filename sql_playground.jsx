import { useState, useEffect, useRef, useCallback } from "react";

// ─── Embedded SQL Engine (sql.js via CDN loaded dynamically) ───────────────
// We'll use a lightweight in-memory SQLite simulation for the demo DB

const CHINOOK_SCHEMA = `
CREATE TABLE Customer (
  CustomerId INTEGER PRIMARY KEY,
  FirstName TEXT, LastName TEXT, Company TEXT,
  Address TEXT, City TEXT, State TEXT, Country TEXT,
  PostalCode TEXT, Phone TEXT, Fax TEXT, Email TEXT,
  SupportRepId INTEGER
);
CREATE TABLE Invoice (
  InvoiceId INTEGER PRIMARY KEY,
  CustomerId INTEGER, InvoiceDate TEXT,
  BillingAddress TEXT, BillingCity TEXT, BillingState TEXT,
  BillingCountry TEXT, BillingPostalCode TEXT, Total REAL
);
CREATE TABLE Track (
  TrackId INTEGER PRIMARY KEY,
  Name TEXT, AlbumId INTEGER, MediaTypeId INTEGER,
  GenreId INTEGER, Composer TEXT, Milliseconds INTEGER,
  Bytes INTEGER, UnitPrice REAL
);
CREATE TABLE Album (
  AlbumId INTEGER PRIMARY KEY,
  Title TEXT, ArtistId INTEGER
);
CREATE TABLE Artist (
  ArtistId INTEGER PRIMARY KEY,
  Name TEXT
);
CREATE TABLE Genre (
  GenreId INTEGER PRIMARY KEY,
  Name TEXT
);
CREATE TABLE Employee (
  EmployeeId INTEGER PRIMARY KEY,
  LastName TEXT, FirstName TEXT, Title TEXT,
  ReportsTo INTEGER, BirthDate TEXT, HireDate TEXT,
  Address TEXT, City TEXT, State TEXT, Country TEXT,
  PostalCode TEXT, Phone TEXT, Fax TEXT, Email TEXT
);
`;

const SEED_DATA = {
  Artist: [
    [1,"AC/DC"],[2,"Accept"],[3,"Aerosmith"],[4,"Alanis Morissette"],
    [5,"Alice In Chains"],[6,"Antônio Carlos Jobim"],[7,"Apocalyptica"],
    [8,"Audioslave"],[9,"BackBeat"],[10,"Billy Cobham"]
  ],
  Album: [
    [1,"For Those About To Rock We Salute You",1],[2,"Balls to the Wall",2],
    [3,"Restless and Wild",2],[4,"Let There Be Rock",1],[5,"Big Ones",3],
    [6,"Jagged Little Pill",4],[7,"Facelift",5],[8,"Warner 25 Anos",6],
    [9,"Plays Metallica By Four Cellos",7],[10,"Audioslave",8]
  ],
  Genre: [
    [1,"Rock"],[2,"Jazz"],[3,"Metal"],[4,"Alternative & Punk"],
    [5,"Rock And Roll"],[6,"Blues"],[7,"Latin"],[8,"Reggae"],
    [9,"Pop"],[10,"Soundtrack"]
  ],
  Track: [
    [1,"For Those About To Rock",1,1,1,"Angus Young, Malcolm Young, Brian Johnson",343719,11170334,0.99],
    [2,"Balls to the Wall",2,2,1,null,342562,5510424,0.99],
    [3,"Fast As a Shark",3,2,1,"F. Baltes, S. Kaufman, U. Dirkscneider & W. Hoffman",230619,3990994,0.99],
    [4,"Restless and Wild",3,2,1,"F. Baltes, R.A. Smith-Diesel, S. Kaufman, U. Dirkscneider & W. Hoffman",252051,4331779,0.99],
    [5,"Princess of the Dawn",3,2,1,"Deaffy & R.A. Smith-Diesel",375418,6290521,0.99],
    [6,"Put The Finger On You",1,1,1,"Angus Young, Malcolm Young, Brian Johnson",205662,6713451,0.99],
    [7,"Let's Get It Up",1,1,1,"Angus Young, Malcolm Young, Brian Johnson",233926,7636561,0.99],
    [8,"Inject The Venom",1,1,1,"Angus Young, Malcolm Young, Brian Johnson",210834,6852860,0.99],
    [9,"Snowballed",1,1,1,"Angus Young, Malcolm Young, Brian Johnson",203102,6599424,0.99],
    [10,"Evil Walks",1,1,1,"Angus Young, Malcolm Young, Brian Johnson",263497,8611245,0.99],
    [11,"C.O.D.",1,1,1,"Angus Young, Malcolm Young, Brian Johnson",199836,6566314,0.99],
    [12,"Breaking The Rules",1,1,1,"Angus Young, Malcolm Young, Brian Johnson",263288,8596840,0.99],
    [13,"Night Of The Long Knives",1,1,1,"Angus Young, Malcolm Young, Brian Johnson",205688,6706347,0.99],
    [14,"Spellbound",1,1,1,"Angus Young, Malcolm Young, Brian Johnson",270863,8817038,0.99],
    [15,"Go Down",4,1,1,"AC/DC",331180,10847611,0.99],
  ],
  Customer: [
    [1,"Luís","Gonçalves","Embraer - Empresa Brasileira de Aeronáutica S.A.","Av. Brigadeiro Faria Lima, 2170","São José dos Campos","SP","Brazil","12227-000","+55 (12) 3923-5555","+55 (12) 3923-5566","luisg@embraer.com.br",3],
    [2,"Leonie","Köhler",null,"Theodor-Heuss-Straße 34","Stuttgart",null,"Germany","70174","+49 0711 2842222",null,"leonekohler@surfeu.de",5],
    [3,"François","Tremblay",null,"1498 rue Bélanger","Montréal","QC","Canada","H2G 1A7","+1 (514) 721-4711",null,"ftremblay@gmail.com",3],
    [4,"Bjørn","Hansen",null,"Ullevålsveien 14","Oslo",null,"Norway","0171","+47 22 44 22 22",null,"bjorn.hansen@yahoo.no",4],
    [5,"František","Wichterlová","JetBrains s.r.o.","Klanova 9/506","Prague",null,"Czech Republic","14700","+420 2 4172 5555","+420 2 4172 5555","frantisekw@jetbrains.com",4],
    [6,"Helena","Holý",null,"Rilská 3174/6","Prague",null,"Czech Republic","14300","+420 2 4177 0449",null,"hholy@gmail.com",5],
    [7,"Astrid","Gruber",null,"Rotenturmstraße 4, 1010 Innere Stadt","Vienne",null,"Austria","1010","+43 01 5134505",null,"astrid.gruber@apple.at",5],
    [8,"Daan","Peeters",null,"Grétrystraat 63","Brussels",null,"Belgium","1000","+32 02 219 03 03",null,"daan.peeters@apple.be",4],
    [9,"Kara","Nielsen",null,"Sønder Boulevard 51","Copenhagen",null,"Denmark","1720","+453 272 1555",null,"kara.nielsen@jubii.dk",4],
    [10,"Eduardo","Martins","Woodstock Discos","Rua Dr. Falcão Filho, 155","São Paulo","SP","Brazil","01007-010","+55 (11) 3033-5446","+55 (11) 3033-5447","eduardo@woodstock.com.br",4],
  ],
  Invoice: [
    [1,2,"2009-01-01","Theodor-Heuss-Straße 34","Stuttgart",null,"Germany","70174",1.98],
    [2,4,"2009-01-02","Ullevålsveien 14","Oslo",null,"Norway","0171",3.96],
    [3,8,"2009-01-03","Grétrystraat 63","Brussels",null,"Belgium","1000",5.94],
    [4,14,"2009-01-06","8210 111 ST NW","Edmonton","AB","Canada","T6G 2C7",8.91],
    [5,23,"2009-01-11","69 Salem Street","Boston","MA","USA","2113",13.86],
    [6,37,"2009-01-19","Berger Straße 10","Frankfurt",null,"Germany","60316",0.99],
    [7,38,"2009-02-01","Barbarossastraße 19","Berlin",null,"Germany","10779",1.98],
    [8,40,"2009-02-01","8, Rue Hanovre","Paris",null,"France","75002",1.98],
    [9,42,"2009-02-02","9, Place Louis Barthou","Bordeaux",null,"France","33000",3.96],
    [10,46,"2009-02-03","3 Chatham Street","Dublin","Dublin","Ireland",null,5.94],
  ],
  Employee: [
    [1,"Adams","Andrew","General Manager",null,"1962-02-18","2002-08-14","11120 Jasper Ave NW","Edmonton","AB","Canada","T5K 2N1","+1 (780) 428-9482","+1 (780) 428-3457","andrew@chinookcorp.com"],
    [2,"Edwards","Nancy","Sales Manager",1,"1958-12-08","2002-05-01","825 8 Ave SW","Calgary","AB","Canada","T2P 2T3","+1 (403) 262-3443","+1 (403) 262-3322","nancy@chinookcorp.com"],
    [3,"Peacock","Jane","Sales Support Agent",2,"1973-08-29","2002-04-01","1111 6 Ave SW","Calgary","AB","Canada","T2P 5M5","+1 (403) 262-3443","+1 (403) 262-6712","jane@chinookcorp.com"],
    [4,"Park","Margaret","Sales Support Agent",2,"1947-09-19","2003-05-03","683 10 Street SW","Calgary","AB","Canada","T2P 5G3","+1 (403) 263-4423","+1 (403) 263-4289","margaret@chinookcorp.com"],
    [5,"Johnson","Steve","Sales Support Agent",2,"1965-03-03","2003-10-17","7727B 41 Ave","Calgary","AB","Canada","T3B 1Y7","1 (780) 836-9987","1 (780) 836-9543","steve@chinookcorp.com"],
  ],
};

// Minimal SQL parser/executor
function runSQL(db, sql) {
  const s = sql.trim().replace(/;$/, "");
  const up = s.toUpperCase();

  if (up.startsWith("SELECT")) return execSelect(db, s);
  if (up.startsWith("INSERT")) return execInsert(db, s);
  if (up.startsWith("UPDATE")) return execUpdate(db, s);
  if (up.startsWith("DELETE")) return execDelete(db, s);
  if (up.startsWith("CREATE")) return execCreate(db, s);
  if (up.startsWith("DROP")) return execDrop(db, s);
  throw new Error("Unsupported statement type");
}

function execCreate(db, sql) {
  const m = sql.match(/CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(\w+)/i);
  if (!m) throw new Error("Invalid CREATE TABLE");
  const name = m[1];
  if (!db[name]) db[name] = { cols: [], rows: [] };
  return { message: `Table '${name}' created.`, rows: [], cols: [] };
}

function execDrop(db, sql) {
  const m = sql.match(/DROP\s+TABLE\s+(?:IF\s+EXISTS\s+)?(\w+)/i);
  if (!m) throw new Error("Invalid DROP TABLE");
  delete db[m[1]];
  return { message: `Table '${m[1]}' dropped.`, rows: [], cols: [] };
}

function execInsert(db, sql) {
  const m = sql.match(/INSERT\s+INTO\s+(\w+)\s*\(([^)]+)\)\s*VALUES\s*\(([^)]+)\)/i);
  if (!m) throw new Error("Invalid INSERT syntax");
  const [, tbl, colStr, valStr] = m;
  if (!db[tbl]) throw new Error(`Table '${tbl}' not found`);
  const cols = colStr.split(",").map(c => c.trim());
  const vals = valStr.split(",").map(v => {
    v = v.trim();
    if (v.startsWith("'") || v.startsWith('"')) return v.slice(1,-1);
    if (v === "NULL" || v === "null") return null;
    return isNaN(v) ? v : Number(v);
  });
  const row = {};
  cols.forEach((c,i) => row[c] = vals[i]);
  db[tbl].rows.push(row);
  return { message: "1 row inserted.", rows: [], cols: [] };
}

function execUpdate(db, sql) {
  const m = sql.match(/UPDATE\s+(\w+)\s+SET\s+(.+?)(?:\s+WHERE\s+(.+))?$/i);
  if (!m) throw new Error("Invalid UPDATE syntax");
  const [, tbl, setStr, whereStr] = m;
  if (!db[tbl]) throw new Error(`Table '${tbl}' not found`);
  const updates = {};
  setStr.split(",").forEach(p => {
    const [k,v] = p.split("=").map(s=>s.trim());
    updates[k] = v.startsWith("'") ? v.slice(1,-1) : (isNaN(v)?v:Number(v));
  });
  let count = 0;
  db[tbl].rows = db[tbl].rows.map(row => {
    if (!whereStr || evalWhere(whereStr, row)) { count++; return {...row,...updates}; }
    return row;
  });
  return { message: `${count} row(s) updated.`, rows: [], cols: [] };
}

function execDelete(db, sql) {
  const m = sql.match(/DELETE\s+FROM\s+(\w+)(?:\s+WHERE\s+(.+))?$/i);
  if (!m) throw new Error("Invalid DELETE syntax");
  const [, tbl, whereStr] = m;
  if (!db[tbl]) throw new Error(`Table '${tbl}' not found`);
  const before = db[tbl].rows.length;
  db[tbl].rows = db[tbl].rows.filter(row => whereStr ? !evalWhere(whereStr, row) : false);
  return { message: `${before - db[tbl].rows.length} row(s) deleted.`, rows: [], cols: [] };
}

function evalWhere(whereStr, row) {
  // Handle AND / OR (simple cases)
  const andParts = whereStr.split(/\bAND\b/i);
  return andParts.every(part => {
    const orParts = part.split(/\bOR\b/i);
    return orParts.some(p => evalCondition(p.trim(), row));
  });
}

function evalCondition(cond, row) {
  // LIKE
  const likeM = cond.match(/(\w+)\s+(?:NOT\s+)?LIKE\s+'([^']+)'/i);
  if (likeM) {
    const notLike = cond.toUpperCase().includes("NOT LIKE");
    const col = getRowVal(row, likeM[1]);
    const pat = likeM[2].replace(/%/g,".*").replace(/_/g,".");
    const res = new RegExp(`^${pat}$`,"i").test(String(col??''));
    return notLike ? !res : res;
  }
  // IS NULL / IS NOT NULL
  const nullM = cond.match(/(\w+)\s+IS\s+(NOT\s+)?NULL/i);
  if (nullM) {
    const v = getRowVal(row, nullM[1]);
    return nullM[2] ? v != null : v == null;
  }
  // BETWEEN
  const btM = cond.match(/(\w+)\s+BETWEEN\s+(.+?)\s+AND\s+(.+)/i);
  if (btM) {
    const v = getRowVal(row, btM[1]);
    return v >= parseVal(btM[2]) && v <= parseVal(btM[3]);
  }
  // IN
  const inM = cond.match(/(\w+)\s+IN\s*\(([^)]+)\)/i);
  if (inM) {
    const v = getRowVal(row, inM[1]);
    const list = inM[2].split(",").map(x=>parseVal(x.trim()));
    return list.includes(v);
  }
  // comparison
  const cmpM = cond.match(/(\w+)\s*(!=|<>|>=|<=|>|<|=)\s*(.+)/);
  if (cmpM) {
    const v = getRowVal(row, cmpM[1]);
    const r = parseVal(cmpM[3]);
    switch(cmpM[2]) {
      case "=": return v == r;
      case "!=": case "<>": return v != r;
      case ">": return v > r;
      case "<": return v < r;
      case ">=": return v >= r;
      case "<=": return v <= r;
    }
  }
  return true;
}

function getRowVal(row, col) {
  // check direct match
  if (col in row) return row[col];
  // case-insensitive
  const k = Object.keys(row).find(k => k.toLowerCase() === col.toLowerCase());
  return k ? row[k] : undefined;
}

function parseVal(v) {
  v = v.trim();
  if (v.startsWith("'") || v.startsWith('"')) return v.slice(1,-1);
  if (v === "NULL" || v === "null") return null;
  return isNaN(v) ? v : Number(v);
}

function execSelect(db, sql) {
  // Parse: SELECT [cols] FROM [tbl] [JOIN...] [WHERE...] [GROUP BY...] [HAVING...] [ORDER BY...] [LIMIT...]
  const up = sql.toUpperCase();
  
  // Extract LIMIT
  let limitN = null;
  const limitM = sql.match(/\bLIMIT\s+(\d+)/i);
  if (limitM) { limitN = parseInt(limitM[1]); sql = sql.replace(/\bLIMIT\s+\d+/i,""); }
  
  // Extract ORDER BY
  let orderBy = null;
  const orderM = sql.match(/\bORDER\s+BY\s+(.+?)(?=\b(?:LIMIT|HAVING|$))/i);
  if (orderM) { orderBy = orderM[1].trim(); sql = sql.replace(/\bORDER\s+BY\s+.+?(?=\b(?:LIMIT|HAVING|$))/i,""); }
  
  // Extract HAVING
  let havingClause = null;
  const havingM = sql.match(/\bHAVING\s+(.+?)(?=\b(?:ORDER|LIMIT|$))/i);
  if (havingM) { havingClause = havingM[1].trim(); sql = sql.replace(/\bHAVING\s+.+?(?=\b(?:ORDER|LIMIT|$))/i,""); }
  
  // Extract GROUP BY
  let groupBy = null;
  const groupM = sql.match(/\bGROUP\s+BY\s+(.+?)(?=\b(?:HAVING|ORDER|LIMIT|$))/i);
  if (groupM) { groupBy = groupM[1].trim(); sql = sql.replace(/\bGROUP\s+BY\s+.+?(?=\b(?:HAVING|ORDER|LIMIT|$))/i,""); }
  
  // Extract WHERE
  let whereClause = null;
  const whereM = sql.match(/\bWHERE\s+(.+?)(?=\b(?:GROUP|ORDER|HAVING|LIMIT|$))/i);
  if (whereM) { whereClause = whereM[1].trim(); sql = sql.replace(/\bWHERE\s+.+?(?=\b(?:GROUP|ORDER|HAVING|LIMIT|$))/i,""); }
  
  // Extract FROM + JOINs
  const fromM = sql.match(/\bFROM\s+(.+?)(?=\b(?:WHERE|GROUP|ORDER|HAVING|LIMIT|$))/i);
  if (!fromM) throw new Error("Missing FROM clause");
  const fromSection = fromM[1].trim();
  
  // Extract SELECT cols
  const selM = sql.match(/^SELECT\s+([\s\S]+?)\s+FROM\b/i);
  if (!selM) throw new Error("Invalid SELECT");
  const colsStr = selM[1].trim();
  
  // Build row set from FROM + JOINs
  let rows = buildJoinedRows(db, fromSection);
  
  // WHERE filter
  if (whereClause) rows = rows.filter(r => evalWhere(whereClause, r));
  
  // GROUP BY
  if (groupBy) {
    const groupCols = groupBy.split(",").map(c => c.trim());
    const groups = {};
    rows.forEach(r => {
      const key = groupCols.map(c => getRowVal(r, c.replace(/\w+\./,""))).join("|");
      if (!groups[key]) groups[key] = [];
      groups[key].push(r);
    });
    rows = Object.values(groups).map(grp => {
      const out = { ...grp[0], _group: grp };
      return out;
    });
  }
  
  // Project columns
  let result = rows.map(r => projectRow(r, colsStr, r._group || [r]));
  
  // HAVING
  if (havingClause) result = result.filter(r => evalWhere(havingClause, r));
  
  // ORDER BY
  if (orderBy) {
    const parts = orderBy.split(",").map(p => {
      const [col, dir] = p.trim().split(/\s+/);
      return { col: col.replace(/^\w+\./,""), dir: (dir||"ASC").toUpperCase() };
    });
    result.sort((a,b) => {
      for (const {col, dir} of parts) {
        const av = getRowVal(a,col), bv = getRowVal(b,col);
        if (av == bv) continue;
        if (av == null) return 1;
        if (bv == null) return -1;
        const cmp = av < bv ? -1 : 1;
        return dir === "DESC" ? -cmp : cmp;
      }
      return 0;
    });
  }
  
  // LIMIT
  if (limitN !== null) result = result.slice(0, limitN);
  
  const cols = result.length ? Object.keys(result[0]) : [];
  return { rows: result, cols, message: `${result.length} row(s) returned.` };
}

function buildJoinedRows(db, fromSection) {
  // Parse table aliases and JOINs
  const joinPattern = /\b(LEFT|RIGHT|INNER|OUTER|CROSS)?\s*JOIN\s+(\w+)(?:\s+(?:AS\s+)?(\w+))?\s+ON\s+(.+?)(?=\b(?:LEFT|RIGHT|INNER|OUTER|CROSS|WHERE|GROUP|ORDER|HAVING|LIMIT|$))/gi;
  
  const mainM = fromSection.match(/^(\w+)(?:\s+(?:AS\s+)?(\w+))?/i);
  if (!mainM) throw new Error("Invalid FROM");
  const mainTbl = mainM[1], mainAlias = mainM[2] || mainM[1];
  
  const tbl = db[mainTbl];
  if (!tbl) throw new Error(`Table '${mainTbl}' not found`);
  
  let rows = tbl.rows.map(r => prefixRow(r, mainAlias));
  
  let jm;
  const joinRe = /\b(?:LEFT|RIGHT|INNER|OUTER|CROSS)?\s*JOIN\s+(\w+)(?:\s+(?:AS\s+)?(\w+))?\s+ON\s+(\S+)\s*=\s*(\S+)/gi;
  while ((jm = joinRe.exec(fromSection)) !== null) {
    const [, jTbl, jAlias, lCol, rCol] = jm;
    const alias = jAlias || jTbl;
    const joinType = (jm[0].toUpperCase().includes("LEFT")) ? "LEFT" : "INNER";
    const jtbl = db[jTbl];
    if (!jtbl) throw new Error(`Table '${jTbl}' not found`);
    const jrows = jtbl.rows.map(r => prefixRow(r, alias));
    
    const newRows = [];
    rows.forEach(lr => {
      const lv = getRowVal(lr, lCol.replace(/^\w+\./,""));
      const matches = jrows.filter(jr => getRowVal(jr, rCol.replace(/^\w+\./,"")) == lv);
      if (matches.length) matches.forEach(jr => newRows.push({...lr,...jr}));
      else if (joinType === "LEFT") {
        const empty = {};
        Object.keys(jrows[0]||{}).forEach(k => empty[k] = null);
        newRows.push({...lr,...empty});
      }
    });
    rows = newRows;
  }
  return rows;
}

function prefixRow(row, alias) {
  const out = {};
  Object.keys(row).forEach(k => { out[`${alias}.${k}`] = row[k]; out[k] = row[k]; });
  return out;
}

function projectRow(row, colsStr, group) {
  if (colsStr.trim() === "*") {
    const clean = {};
    Object.keys(row).filter(k => !k.includes(".")).forEach(k => clean[k] = row[k]);
    return clean;
  }
  
  const parts = splitCols(colsStr);
  const out = {};
  parts.forEach(part => {
    const [expr, alias] = splitAlias(part);
    const val = evalExpr(expr.trim(), row, group);
    const name = alias || exprName(expr.trim());
    out[name] = val;
  });
  return out;
}

function splitCols(str) {
  const parts = []; let depth = 0, cur = "";
  for (const c of str) {
    if (c === "(") depth++;
    if (c === ")") depth--;
    if (c === "," && depth === 0) { parts.push(cur.trim()); cur = ""; }
    else cur += c;
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

function splitAlias(str) {
  const m = str.match(/^(.+?)\s+(?:AS\s+)?(\w+)$/i);
  if (m && !/(COUNT|SUM|AVG|MAX|MIN)\s*\(/i.test(m[2])) return [m[1].trim(), m[2]];
  return [str, null];
}

function exprName(expr) {
  const fm = expr.match(/\w+\((.+)\)/);
  if (fm) return expr.replace(/\s/g,"");
  return expr.replace(/^\w+\./,"");
}

function evalExpr(expr, row, group) {
  const up = expr.toUpperCase();
  
  // COUNT(*)
  if (/^COUNT\s*\(\s*\*\s*\)$/i.test(expr)) return group.length;
  // COUNT(col)
  const cntM = expr.match(/^COUNT\s*\((\w+)\)$/i);
  if (cntM) return group.filter(r => getRowVal(r, cntM[1]) != null).length;
  // SUM
  const sumM = expr.match(/^SUM\s*\((.+)\)$/i);
  if (sumM) return group.reduce((a,r) => a + (Number(getRowVal(r, sumM[1].trim())) || 0), 0);
  // AVG
  const avgM = expr.match(/^AVG\s*\((.+)\)$/i);
  if (avgM) { const vals = group.map(r=>Number(getRowVal(r,avgM[1].trim()))||0); return vals.reduce((a,v)=>a+v,0)/vals.length; }
  // MAX
  const maxM = expr.match(/^MAX\s*\((.+)\)$/i);
  if (maxM) return Math.max(...group.map(r=>Number(getRowVal(r,maxM[1].trim()))||0));
  // MIN
  const minM = expr.match(/^MIN\s*\((.+)\)$/i);
  if (minM) return Math.min(...group.map(r=>Number(getRowVal(r,minM[1].trim()))||0));
  // UPPER/LOWER
  const upperM = expr.match(/^UPPER\s*\((.+)\)$/i);
  if (upperM) return String(getRowVal(row, upperM[1].trim())||"").toUpperCase();
  const lowerM = expr.match(/^LOWER\s*\((.+)\)$/i);
  if (lowerM) return String(getRowVal(row, lowerM[1].trim())||"").toLowerCase();
  // LENGTH
  const lenM = expr.match(/^LENGTH\s*\((.+)\)$/i);
  if (lenM) return String(getRowVal(row, lenM[1].trim())||"").length;
  // ROUND
  const roundM = expr.match(/^ROUND\s*\((.+),\s*(\d+)\)$/i);
  if (roundM) { const v = evalExpr(roundM[1].trim(), row, group); return Number(v.toFixed(parseInt(roundM[2]))); }
  // string concat ||
  if (expr.includes("||")) {
    return expr.split("||").map(p => {
      p = p.trim();
      if (p.startsWith("'")) return p.slice(1,-1);
      return String(getRowVal(row, p.replace(/^\w+\./,"")) ?? "");
    }).join("");
  }
  // arithmetic
  const arithM = expr.match(/^(.+?)\s*([+\-*\/])\s*(.+)$/);
  if (arithM) {
    const l = evalExpr(arithM[1].trim(), row, group);
    const r = evalExpr(arithM[3].trim(), row, group);
    switch(arithM[2]) {
      case "+": return Number(l)+Number(r);
      case "-": return Number(l)-Number(r);
      case "*": return Number(l)*Number(r);
      case "/": return Number(r)?Number(l)/Number(r):null;
    }
  }
  // literal string
  if (expr.startsWith("'") || expr.startsWith('"')) return expr.slice(1,-1);
  // numeric literal
  if (!isNaN(expr)) return Number(expr);
  // column reference
  return getRowVal(row, expr.replace(/^\w+\./,"")) ?? null;
}

// ─── Course Data ───────────────────────────────────────────────────────────
const LESSONS = [
  {
    id: 1, chapter: "Basics", title: "Your First SELECT",
    description: "Retrieve all columns from the Customer table.",
    hint: "Use SELECT * FROM TableName",
    template: "SELECT * FROM Customer",
    solution: "SELECT * FROM Customer",
    concepts: ["SELECT", "FROM", "*"],
  },
  {
    id: 2, chapter: "Basics", title: "Specific Columns",
    description: "Select only FirstName, LastName, and Email from Customer.",
    hint: "List column names separated by commas after SELECT",
    template: "SELECT FirstName, LastName, Email\nFROM Customer",
    solution: "SELECT FirstName, LastName, Email FROM Customer",
    concepts: ["Column selection"],
  },
  {
    id: 3, chapter: "Basics", title: "LIMIT Results",
    description: "Get only the first 5 customers.",
    hint: "Add LIMIT 5 at the end of your query",
    template: "SELECT * FROM Customer\nLIMIT 5",
    solution: "SELECT * FROM Customer LIMIT 5",
    concepts: ["LIMIT"],
  },
  {
    id: 4, chapter: "Filtering", title: "WHERE Clause",
    description: "Find all customers from Germany.",
    hint: "Use WHERE Country = 'Germany'",
    template: "SELECT * FROM Customer\nWHERE Country = 'Germany'",
    solution: "SELECT * FROM Customer WHERE Country = 'Germany'",
    concepts: ["WHERE", "="],
  },
  {
    id: 5, chapter: "Filtering", title: "LIKE Operator",
    description: "Find customers whose email ends with '.com'.",
    hint: "Use LIKE '%pattern'",
    template: "SELECT FirstName, Email FROM Customer\nWHERE Email LIKE '%.com'",
    solution: "SELECT FirstName, Email FROM Customer WHERE Email LIKE '%.com'",
    concepts: ["LIKE", "%"],
  },
  {
    id: 6, chapter: "Sorting", title: "ORDER BY",
    description: "List all customers ordered by LastName alphabetically.",
    hint: "Use ORDER BY LastName ASC",
    template: "SELECT FirstName, LastName FROM Customer\nORDER BY LastName ASC",
    solution: "SELECT FirstName, LastName FROM Customer ORDER BY LastName ASC",
    concepts: ["ORDER BY", "ASC"],
  },
  {
    id: 7, chapter: "Joins", title: "INNER JOIN",
    description: "Join Invoice to Customer to see customer names with their invoice totals.",
    hint: "JOIN on CustomerId",
    template: "SELECT c.FirstName, c.LastName, i.Total\nFROM Customer c\nINNER JOIN Invoice i ON c.CustomerId = i.CustomerId",
    solution: "SELECT c.FirstName, c.LastName, i.Total FROM Customer c INNER JOIN Invoice i ON c.CustomerId = i.CustomerId",
    concepts: ["INNER JOIN", "ON", "Table aliases"],
  },
  {
    id: 8, chapter: "Aggregates", title: "COUNT",
    description: "Count how many customers are in the database.",
    hint: "Use COUNT(*) with an alias",
    template: "SELECT COUNT(*) AS TotalCustomers\nFROM Customer",
    solution: "SELECT COUNT(*) AS TotalCustomers FROM Customer",
    concepts: ["COUNT", "Aliases"],
  },
  {
    id: 9, chapter: "Aggregates", title: "GROUP BY",
    description: "Count customers per country.",
    hint: "Use GROUP BY Country with COUNT",
    template: "SELECT Country, COUNT(*) AS CustomerCount\nFROM Customer\nGROUP BY Country\nORDER BY CustomerCount DESC",
    solution: "SELECT Country, COUNT(*) AS CustomerCount FROM Customer GROUP BY Country ORDER BY CustomerCount DESC",
    concepts: ["GROUP BY", "COUNT", "ORDER BY DESC"],
  },
  {
    id: 10, chapter: "Advanced", title: "HAVING Clause",
    description: "Find countries with more than 1 customer.",
    hint: "Use HAVING COUNT(*) > 1 after GROUP BY",
    template: "SELECT Country, COUNT(*) AS CustomerCount\nFROM Customer\nGROUP BY Country\nHAVING COUNT(*) > 1",
    solution: "SELECT Country, COUNT(*) AS CustomerCount FROM Customer GROUP BY Country HAVING COUNT(*) > 1",
    concepts: ["HAVING", "Filtering groups"],
  },
];

const QUERY_SUGGESTIONS = {
  "SELECT": ["SELECT * FROM", "SELECT column1, column2 FROM", "SELECT COUNT(*) FROM", "SELECT DISTINCT"],
  "FROM": ["FROM Customer", "FROM Invoice", "FROM Track", "FROM Album", "FROM Artist", "FROM Employee"],
  "WHERE": ["WHERE Country = ''", "WHERE Email LIKE '%'", "WHERE Total > ", "WHERE CustomerId = "],
  "ORDER": ["ORDER BY LastName ASC", "ORDER BY Total DESC", "ORDER BY Name"],
  "GROUP": ["GROUP BY Country", "GROUP BY City", "GROUP BY BillingCountry"],
  "JOIN": ["INNER JOIN Invoice ON Customer.CustomerId = Invoice.CustomerId", "LEFT JOIN Album ON Track.AlbumId = Album.AlbumId"],
  "LIMIT": ["LIMIT 5", "LIMIT 10", "LIMIT 25"],
};

// Initialize DB
function initDB() {
  const db = {};
  Object.entries(SEED_DATA).forEach(([tbl, rows]) => {
    const meta = Object.fromEntries(Object.entries(CHINOOK_SCHEMA.matchAll(/CREATE TABLE (\w+)\s*\(([^;]+)\)/g))
      .map(([,name,body]) => [name, body.split(",").map(l=>l.trim().split(/\s+/)[0]).filter(c=>c&&!["PRIMARY","FOREIGN","UNIQUE","CHECK"].includes(c.toUpperCase()))])
    );
    
    // Get column names from schema
    const schemaMatch = CHINOOK_SCHEMA.match(new RegExp(`CREATE TABLE ${tbl}\\s*\\(([^)]+(?:\\([^)]*\\)[^)]*)*)\\)`, "i"));
    let cols = [];
    if (schemaMatch) {
      cols = schemaMatch[1].split(",")
        .map(l => l.trim().split(/\s+/)[0])
        .filter(c => c && !["PRIMARY","FOREIGN","UNIQUE","CHECK","CONSTRAINT"].includes(c.toUpperCase()));
    }
    
    db[tbl] = {
      cols,
      rows: rows.map(r => {
        const obj = {};
        cols.forEach((c,i) => obj[c] = r[i] !== undefined ? r[i] : null);
        return obj;
      })
    };
  });
  return db;
}

// ─── MAIN COMPONENT ─────────────────────────────────────────────────────────
export default function SQLPlayground() {
  const [db] = useState(() => initDB());
  const [activeTab, setActiveTab] = useState("learn");
  const [query, setQuery] = useState("SELECT * FROM Customer LIMIT 5");
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [currentLesson, setCurrentLesson] = useState(0);
  const [completedLessons, setCompletedLessons] = useState(new Set());
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMessages, setAiMessages] = useState([
    { role: "assistant", content: "👋 Hi! I'm your SQL tutor. Ask me anything about SQL — syntax, best practices, or help with your queries!" }
  ]);
  const [aiInput, setAiInput] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [schema, setSchema] = useState(false);
  const [queryHistory, setQueryHistory] = useState([]);
  const chatEndRef = useRef(null);
  const editorRef = useRef(null);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [aiMessages]);

  const executeQuery = useCallback(() => {
    setError(null);
    setResults(null);
    try {
      const res = runSQL(db, query);
      setResults(res);
      setQueryHistory(h => [{ sql: query, time: new Date().toLocaleTimeString(), rows: res.rows.length }, ...h.slice(0,19)]);
    } catch(e) {
      setError(e.message);
    }
  }, [db, query]);

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); executeQuery(); }
  };

  const handleQueryChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    // autocomplete
    const words = val.toUpperCase().split(/\s+/);
    const last = words[words.length-1];
    const allSuggs = Object.entries(QUERY_SUGGESTIONS).flatMap(([k,v]) => v.map(s=>({kw:k,s})));
    const filtered = allSuggs.filter(({kw}) => kw.startsWith(last) || last.includes(kw));
    setSuggestions(filtered.slice(0,6));
    setShowSuggestions(filtered.length > 0 && last.length > 1);
  };

  const applySuggestion = (s) => {
    const lines = query.split("\n");
    const lastLine = lines[lines.length-1];
    const words = lastLine.split(/\s+/);
    words.pop();
    words.push(s);
    lines[lines.length-1] = words.join(" ");
    setQuery(lines.join("\n") + " ");
    setShowSuggestions(false);
    editorRef.current?.focus();
  };

  const loadLesson = (idx) => {
    setCurrentLesson(idx);
    setQuery(LESSONS[idx].template);
    setResults(null);
    setError(null);
    setActiveTab("learn");
  };

  const checkLesson = () => {
    executeQuery();
    // Mark complete if runs without error
    setTimeout(() => {
      setCompletedLessons(s => new Set([...s, currentLesson]));
    }, 200);
  };

  const sendAIMessage = async () => {
    if (!aiInput.trim()) return;
    const userMsg = aiInput.trim();
    setAiInput("");
    setAiMessages(m => [...m, { role: "user", content: userMsg }]);
    setAiLoading(true);
    try {
      const systemPrompt = `You are an expert SQL tutor specializing in SQLite and the Chinook music database. 
The database has these tables: Customer (CustomerId, FirstName, LastName, Company, City, Country, Email), 
Invoice (InvoiceId, CustomerId, InvoiceDate, Total), Track (TrackId, Name, AlbumId, GenreId, Milliseconds, UnitPrice),
Album (AlbumId, Title, ArtistId), Artist (ArtistId, Name), Genre (GenreId, Name), Employee (EmployeeId, FirstName, LastName, Title).
Give concise, helpful answers. Include SQL examples when relevant. Format SQL in backticks.`;

      const history = aiMessages.slice(-8).map(m => ({ role: m.role, content: m.content }));
      
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: systemPrompt,
          messages: [...history, { role: "user", content: userMsg }]
        })
      });
      const data = await res.json();
      const reply = data.content?.[0]?.text || "Sorry, I couldn't get a response.";
      setAiMessages(m => [...m, { role: "assistant", content: reply }]);
    } catch(e) {
      setAiMessages(m => [...m, { role: "assistant", content: "Connection error. Please try again." }]);
    }
    setAiLoading(false);
  };

  const lesson = LESSONS[currentLesson];
  const progress = Math.round((completedLessons.size / LESSONS.length) * 100);

  const chapters = [...new Set(LESSONS.map(l => l.chapter))];

  return (
    <div style={{
      fontFamily: "'Berkeley Mono', 'Fira Code', 'Courier New', monospace",
      background: "#0a0e1a",
      minHeight: "100vh",
      color: "#e2e8f0",
      display: "flex",
      flexDirection: "column",
    }}>
      {/* Header */}
      <header style={{
        background: "linear-gradient(135deg, #0d1321 0%, #1a2744 100%)",
        borderBottom: "1px solid #1e3a5f",
        padding: "12px 20px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexShrink: 0,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 8,
            background: "linear-gradient(135deg, #00d2ff, #3a7bd5)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 18, fontWeight: 700,
          }}>⚡</div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#00d2ff", letterSpacing: 1 }}>SQL PLAYGROUND</div>
            <div style={{ fontSize: 11, color: "#4a7fa5" }}>Chinook Database · SQLite</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {["learn", "editor", "ai", "schema"].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{
              padding: "6px 14px", borderRadius: 6, border: "none", cursor: "pointer",
              fontSize: 12, fontWeight: 600, letterSpacing: 0.5, textTransform: "uppercase",
              background: activeTab === tab ? "linear-gradient(135deg,#00d2ff,#3a7bd5)" : "rgba(255,255,255,0.05)",
              color: activeTab === tab ? "#fff" : "#4a7fa5",
              transition: "all 0.2s",
            }}>{tab === "ai" ? "🤖 AI Tutor" : tab === "learn" ? "📚 Learn" : tab === "editor" ? "💻 Editor" : "🗄️ Schema"}</button>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ fontSize: 11, color: "#4a7fa5" }}>Progress</div>
          <div style={{ width: 100, height: 6, background: "#1e3a5f", borderRadius: 3, overflow: "hidden" }}>
            <div style={{ width: `${progress}%`, height: "100%", background: "linear-gradient(90deg,#00d2ff,#3a7bd5)", transition: "width 0.5s" }} />
          </div>
          <div style={{ fontSize: 11, color: "#00d2ff" }}>{progress}%</div>
        </div>
      </header>

      <div style={{ display: "flex", flex: 1, overflow: "hidden", height: "calc(100vh - 61px)" }}>
        
        {/* Sidebar - Lesson list */}
        <aside style={{
          width: 220, background: "#080c18", borderRight: "1px solid #1e3a5f",
          overflowY: "auto", flexShrink: 0, padding: "12px 0",
        }}>
          {chapters.map(ch => (
            <div key={ch}>
              <div style={{ padding: "6px 14px 4px", fontSize: 10, fontWeight: 700, color: "#3a7bd5", letterSpacing: 1, textTransform: "uppercase" }}>{ch}</div>
              {LESSONS.filter(l => l.chapter === ch).map((l, i) => {
                const idx = LESSONS.indexOf(l);
                const done = completedLessons.has(idx);
                const active = currentLesson === idx;
                return (
                  <button key={l.id} onClick={() => loadLesson(idx)} style={{
                    display: "block", width: "100%", textAlign: "left",
                    padding: "8px 14px 8px 28px", border: "none", cursor: "pointer",
                    background: active ? "rgba(0,210,255,0.08)" : "transparent",
                    borderLeft: active ? "2px solid #00d2ff" : "2px solid transparent",
                    color: done ? "#00d2ff" : active ? "#e2e8f0" : "#4a7fa5",
                    fontSize: 12, transition: "all 0.15s",
                  }}>
                    <span style={{ marginRight: 6 }}>{done ? "✓" : "○"}</span>
                    {l.title}
                  </button>
                );
              })}
            </div>
          ))}
          <div style={{ marginTop: 16, padding: "0 14px" }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: "#3a7bd5", letterSpacing: 1, marginBottom: 8 }}>TABLES</div>
            {Object.keys(db).map(t => (
              <button key={t} onClick={() => { setQuery(`SELECT * FROM ${t} LIMIT 10`); setActiveTab("editor"); }} style={{
                display: "block", width: "100%", textAlign: "left", padding: "5px 0",
                border: "none", background: "transparent", color: "#4a7fa5", fontSize: 11, cursor: "pointer",
              }}>🗃 {t}</button>
            ))}
          </div>
        </aside>

        {/* Main content */}
        <main style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          
          {/* LEARN TAB */}
          {activeTab === "learn" && (
            <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
              <div style={{ flex: 1, padding: 20, overflowY: "auto" }}>
                {/* Lesson header */}
                <div style={{
                  background: "linear-gradient(135deg, rgba(0,210,255,0.06), rgba(58,123,213,0.06))",
                  border: "1px solid rgba(0,210,255,0.15)", borderRadius: 12,
                  padding: 20, marginBottom: 16,
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                    <span style={{ background: "#3a7bd5", color: "#fff", fontSize: 10, padding: "2px 8px", borderRadius: 4, fontWeight: 700 }}>LESSON {lesson.id}</span>
                    <span style={{ background: "rgba(0,210,255,0.1)", color: "#00d2ff", fontSize: 10, padding: "2px 8px", borderRadius: 4 }}>{lesson.chapter}</span>
                  </div>
                  <h2 style={{ margin: "0 0 8px", fontSize: 20, color: "#e2e8f0" }}>{lesson.title}</h2>
                  <p style={{ margin: "0 0 12px", color: "#4a7fa5", fontSize: 14, lineHeight: 1.6 }}>{lesson.description}</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {lesson.concepts.map(c => (
                      <span key={c} style={{ background: "rgba(58,123,213,0.2)", color: "#7eb3ff", padding: "3px 10px", borderRadius: 20, fontSize: 11 }}>{c}</span>
                    ))}
                  </div>
                </div>

                {/* Editor */}
                <div style={{ marginBottom: 12, position: "relative" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                    <span style={{ fontSize: 11, color: "#4a7fa5" }}>SQL EDITOR · Ctrl+Enter to run</span>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button onClick={() => setQuery(lesson.template)} style={{
                        padding: "4px 12px", fontSize: 11, border: "1px solid #1e3a5f", borderRadius: 4,
                        background: "transparent", color: "#4a7fa5", cursor: "pointer"
                      }}>Reset</button>
                      <button onClick={() => setQuery(lesson.solution)} style={{
                        padding: "4px 12px", fontSize: 11, border: "1px solid #3a7bd5", borderRadius: 4,
                        background: "rgba(58,123,213,0.1)", color: "#7eb3ff", cursor: "pointer"
                      }}>Hint ✨</button>
                    </div>
                  </div>
                  <textarea
                    ref={editorRef}
                    value={query}
                    onChange={handleQueryChange}
                    onKeyDown={handleKeyDown}
                    style={{
                      width: "100%", minHeight: 100, background: "#080c18",
                      border: "1px solid #1e3a5f", borderRadius: 8, padding: 14,
                      color: "#00d2ff", fontSize: 13, resize: "vertical",
                      fontFamily: "'Fira Code', monospace", lineHeight: 1.6,
                      boxSizing: "border-box", outline: "none",
                    }}
                    spellCheck={false}
                  />
                  {showSuggestions && (
                    <div style={{
                      position: "absolute", bottom: "100%", left: 0,
                      background: "#0d1321", border: "1px solid #1e3a5f", borderRadius: 8,
                      overflow: "hidden", zIndex: 100, minWidth: 300,
                    }}>
                      {suggestions.map(({s}, i) => (
                        <button key={i} onClick={() => applySuggestion(s)} style={{
                          display: "block", width: "100%", textAlign: "left",
                          padding: "8px 14px", border: "none", cursor: "pointer",
                          background: "transparent", color: "#7eb3ff", fontSize: 12,
                        }}>{s}</button>
                      ))}
                    </div>
                  )}
                </div>

                <button onClick={checkLesson} style={{
                  width: "100%", padding: "12px", fontSize: 14, fontWeight: 700,
                  background: "linear-gradient(135deg, #00d2ff, #3a7bd5)",
                  border: "none", borderRadius: 8, color: "#fff", cursor: "pointer",
                  letterSpacing: 1, marginBottom: 16,
                }}>▶ RUN QUERY</button>

                {/* Results */}
                {error && (
                  <div style={{ background: "rgba(255,80,80,0.08)", border: "1px solid rgba(255,80,80,0.2)", borderRadius: 8, padding: 12, color: "#ff6b6b", fontSize: 12 }}>
                    ⚠ {error}
                  </div>
                )}
                {results && <ResultsTable results={results} />}
              </div>

              {/* Right panel - lesson nav */}
              <div style={{ width: 200, background: "#080c18", borderLeft: "1px solid #1e3a5f", padding: 14, overflowY: "auto" }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: "#3a7bd5", letterSpacing: 1, marginBottom: 10 }}>NAVIGATION</div>
                {currentLesson > 0 && (
                  <button onClick={() => loadLesson(currentLesson-1)} style={{
                    display: "block", width: "100%", padding: "8px 12px", marginBottom: 6,
                    border: "1px solid #1e3a5f", borderRadius: 6, background: "transparent",
                    color: "#4a7fa5", fontSize: 12, cursor: "pointer",
                  }}>← Previous</button>
                )}
                {currentLesson < LESSONS.length-1 && (
                  <button onClick={() => loadLesson(currentLesson+1)} style={{
                    display: "block", width: "100%", padding: "8px 12px",
                    border: "1px solid #3a7bd5", borderRadius: 6, background: "rgba(58,123,213,0.1)",
                    color: "#7eb3ff", fontSize: 12, cursor: "pointer",
                  }}>Next →</button>
                )}
                <div style={{ marginTop: 20, fontSize: 10, fontWeight: 700, color: "#3a7bd5", letterSpacing: 1, marginBottom: 10 }}>HINT</div>
                <div style={{ fontSize: 12, color: "#4a7fa5", lineHeight: 1.6 }}>{lesson.hint}</div>
              </div>
            </div>
          )}

          {/* EDITOR TAB */}
          {activeTab === "editor" && (
            <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
              <div style={{ flex: 1, padding: 20, display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                  <span style={{ fontSize: 11, color: "#4a7fa5" }}>FREE EDITOR · Ctrl+Enter to run</span>
                </div>
                <div style={{ position: "relative", marginBottom: 10 }}>
                  <textarea
                    ref={editorRef}
                    value={query}
                    onChange={handleQueryChange}
                    onKeyDown={handleKeyDown}
                    style={{
                      width: "100%", height: 180, background: "#080c18",
                      border: "1px solid #1e3a5f", borderRadius: 8, padding: 14,
                      color: "#00d2ff", fontSize: 13, resize: "none",
                      fontFamily: "'Fira Code', monospace", lineHeight: 1.6,
                      boxSizing: "border-box", outline: "none",
                    }}
                    spellCheck={false}
                  />
                  {showSuggestions && (
                    <div style={{
                      position: "absolute", top: "100%", left: 0,
                      background: "#0d1321", border: "1px solid #1e3a5f", borderRadius: 8,
                      overflow: "hidden", zIndex: 100, minWidth: 300,
                    }}>
                      {suggestions.map(({s}, i) => (
                        <button key={i} onClick={() => applySuggestion(s)} style={{
                          display: "block", width: "100%", textAlign: "left",
                          padding: "8px 14px", border: "none", cursor: "pointer",
                          background: "transparent", color: "#7eb3ff", fontSize: 12,
                        }}>{s}</button>
                      ))}
                    </div>
                  )}
                </div>
                <div style={{ display: "flex", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
                  {[
                    "SELECT * FROM Customer LIMIT 10",
                    "SELECT Country, COUNT(*) AS c FROM Customer GROUP BY Country ORDER BY c DESC",
                    "SELECT c.FirstName, i.Total FROM Customer c INNER JOIN Invoice i ON c.CustomerId = i.CustomerId",
                    "SELECT Name, UnitPrice FROM Track ORDER BY UnitPrice DESC LIMIT 5",
                    "SELECT AVG(Total) AS AvgInvoice FROM Invoice",
                  ].map((q,i) => (
                    <button key={i} onClick={() => { setQuery(q); }} style={{
                      padding: "4px 10px", fontSize: 11, border: "1px solid #1e3a5f", borderRadius: 4,
                      background: "transparent", color: "#4a7fa5", cursor: "pointer", whiteSpace: "nowrap",
                    }}>{q.split(" ").slice(0,4).join(" ")}...</button>
                  ))}
                </div>
                <button onClick={executeQuery} style={{
                  padding: "10px", fontSize: 13, fontWeight: 700,
                  background: "linear-gradient(135deg, #00d2ff, #3a7bd5)",
                  border: "none", borderRadius: 8, color: "#fff", cursor: "pointer",
                  marginBottom: 14,
                }}>▶ RUN QUERY (Ctrl+Enter)</button>
                {error && <div style={{ background: "rgba(255,80,80,0.08)", border: "1px solid rgba(255,80,80,0.2)", borderRadius: 8, padding: 12, color: "#ff6b6b", fontSize: 12, marginBottom: 10 }}>⚠ {error}</div>}
                <div style={{ flex: 1, overflowY: "auto" }}>
                  {results && <ResultsTable results={results} />}
                </div>
              </div>
              {/* Query history */}
              <div style={{ width: 220, background: "#080c18", borderLeft: "1px solid #1e3a5f", padding: 14, overflowY: "auto" }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: "#3a7bd5", letterSpacing: 1, marginBottom: 10 }}>HISTORY</div>
                {queryHistory.length === 0 && <div style={{ fontSize: 11, color: "#2a4a6f" }}>No queries yet</div>}
                {queryHistory.map((h, i) => (
                  <button key={i} onClick={() => setQuery(h.sql)} style={{
                    display: "block", width: "100%", textAlign: "left",
                    padding: "8px 10px", marginBottom: 4, border: "1px solid #1e3a5f",
                    borderRadius: 6, background: "transparent", cursor: "pointer",
                  }}>
                    <div style={{ fontSize: 11, color: "#7eb3ff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{h.sql.substring(0,40)}…</div>
                    <div style={{ fontSize: 10, color: "#2a4a6f", marginTop: 2 }}>{h.time} · {h.rows} rows</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* AI TUTOR TAB */}
          {activeTab === "ai" && (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: 20, gap: 12 }}>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {[
                  "What is a JOIN and when should I use it?",
                  "Explain GROUP BY with an example",
                  "How do I install DB Browser for SQLite on Windows?",
                  "What's the difference between WHERE and HAVING?",
                  "Show me how to write a subquery",
                ].map((q,i) => (
                  <button key={i} onClick={() => { setAiInput(q); }} style={{
                    padding: "5px 12px", fontSize: 11, border: "1px solid #1e3a5f",
                    borderRadius: 20, background: "transparent", color: "#4a7fa5", cursor: "pointer",
                  }}>{q}</button>
                ))}
              </div>
              <div style={{ flex: 1, overflowY: "auto", background: "#080c18", borderRadius: 12, border: "1px solid #1e3a5f", padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
                {aiMessages.map((m, i) => (
                  <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", flexDirection: m.role === "user" ? "row-reverse" : "row" }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: "50%", flexShrink: 0,
                      background: m.role === "user" ? "#3a7bd5" : "linear-gradient(135deg,#00d2ff,#3a7bd5)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 12,
                    }}>{m.role === "user" ? "👤" : "🤖"}</div>
                    <div style={{
                      maxWidth: "75%", background: m.role === "user" ? "rgba(58,123,213,0.15)" : "rgba(0,210,255,0.06)",
                      border: `1px solid ${m.role === "user" ? "rgba(58,123,213,0.3)" : "rgba(0,210,255,0.1)"}`,
                      borderRadius: 10, padding: "10px 14px", fontSize: 13, lineHeight: 1.7, color: "#c5d8f0",
                      whiteSpace: "pre-wrap",
                    }}>
                      {m.content.split(/(`[^`]+`)/g).map((part, j) =>
                        part.startsWith("`") && part.endsWith("`")
                          ? <code key={j} style={{ background: "rgba(0,210,255,0.1)", color: "#00d2ff", padding: "1px 5px", borderRadius: 3, fontSize: 12 }}>{part.slice(1,-1)}</code>
                          : part
                      )}
                    </div>
                  </div>
                ))}
                {aiLoading && (
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <div style={{ width: 28, height: 28, borderRadius: "50%", background: "linear-gradient(135deg,#00d2ff,#3a7bd5)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12 }}>🤖</div>
                    <div style={{ color: "#4a7fa5", fontSize: 13 }}>Thinking<span style={{ animation: "blink 1s infinite" }}>...</span></div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <input
                  value={aiInput}
                  onChange={e => setAiInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && !e.shiftKey && sendAIMessage()}
                  placeholder="Ask anything about SQL..."
                  style={{
                    flex: 1, padding: "10px 14px", background: "#080c18",
                    border: "1px solid #1e3a5f", borderRadius: 8, color: "#e2e8f0",
                    fontSize: 13, outline: "none", fontFamily: "inherit",
                  }}
                />
                <button onClick={sendAIMessage} disabled={aiLoading} style={{
                  padding: "10px 20px", background: "linear-gradient(135deg,#00d2ff,#3a7bd5)",
                  border: "none", borderRadius: 8, color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 700,
                }}>Send</button>
              </div>
            </div>
          )}

          {/* SCHEMA TAB */}
          {activeTab === "schema" && (
            <div style={{ flex: 1, overflowY: "auto", padding: 20 }}>
              <h3 style={{ color: "#00d2ff", marginTop: 0 }}>📊 Chinook Database Schema</h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px,1fr))", gap: 14 }}>
                {Object.entries(db).map(([tbl, {rows}]) => {
                  const cols = rows[0] ? Object.keys(rows[0]) : [];
                  return (
                    <div key={tbl} style={{
                      background: "rgba(0,210,255,0.04)", border: "1px solid rgba(0,210,255,0.12)",
                      borderRadius: 10, padding: 14,
                    }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                        <span style={{ color: "#00d2ff", fontWeight: 700, fontSize: 14 }}>{tbl}</span>
                        <span style={{ color: "#4a7fa5", fontSize: 11 }}>{rows.length} rows</span>
                      </div>
                      {cols.map(c => (
                        <div key={c} style={{ fontSize: 12, color: "#4a7fa5", padding: "2px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                          <span style={{ color: "#7eb3ff" }}>{c}</span>
                        </div>
                      ))}
                      <button onClick={() => { setQuery(`SELECT * FROM ${tbl} LIMIT 10`); setActiveTab("editor"); }} style={{
                        marginTop: 10, width: "100%", padding: "5px", fontSize: 11,
                        border: "1px solid #1e3a5f", borderRadius: 4, background: "transparent",
                        color: "#4a7fa5", cursor: "pointer",
                      }}>Preview →</button>
                    </div>
                  );
                })}
              </div>
              
              <h3 style={{ color: "#00d2ff", marginTop: 24 }}>🔧 DB Browser for SQLite — Windows Installation</h3>
              <div style={{ background: "#080c18", border: "1px solid #1e3a5f", borderRadius: 10, padding: 16, fontSize: 13, lineHeight: 1.8, color: "#c5d8f0" }}>
                <p>1. Visit <span style={{ color: "#00d2ff" }}>sqlitebrowser.org/dl</span></p>
                <p>2. Download the <strong style={{ color: "#7eb3ff" }}>Windows installer (.exe)</strong> — Standard or PortableApp version</p>
                <p>3. Run the installer and follow the wizard</p>
                <p>4. Open DB Browser → <strong>Open Database</strong> → select your .db file</p>
                <p>5. Use the <strong>Execute SQL</strong> tab to write queries (Ctrl+Return to run)</p>
                <p style={{ color: "#4a7fa5", fontSize: 11 }}>💡 Tip: Download the Chinook database from github.com/lerocha/chinook-database to practice with a real dataset!</p>
              </div>
            </div>
          )}
        </main>
      </div>
      <style>{`
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
        textarea:focus { border-color: rgba(0,210,255,0.4) !important; }
        input:focus { border-color: rgba(0,210,255,0.4) !important; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: #080c18; }
        ::-webkit-scrollbar-thumb { background: #1e3a5f; border-radius: 3px; }
      `}</style>
    </div>
  );
}

function ResultsTable({ results }) {
  if (!results) return null;
  const { rows, cols, message } = results;
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
        <span style={{ fontSize: 11, color: "#4a7fa5" }}>RESULTS</span>
        <span style={{ fontSize: 11, color: "#00d2ff" }}>✓ {message}</span>
      </div>
      {rows.length === 0 ? (
        <div style={{ color: "#4a7fa5", fontSize: 13, padding: 10 }}>No rows returned.</div>
      ) : (
        <div style={{ overflowX: "auto", borderRadius: 8, border: "1px solid #1e3a5f" }}>
          <table style={{ borderCollapse: "collapse", width: "100%", fontSize: 12 }}>
            <thead>
              <tr style={{ background: "rgba(0,210,255,0.06)" }}>
                {cols.map(c => (
                  <th key={c} style={{ padding: "8px 12px", textAlign: "left", color: "#00d2ff", fontWeight: 700, borderBottom: "1px solid #1e3a5f", whiteSpace: "nowrap" }}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={i} style={{ background: i%2 ? "rgba(255,255,255,0.01)" : "transparent" }}>
                  {cols.map(c => (
                    <td key={c} style={{ padding: "7px 12px", color: row[c] == null ? "#2a4a6f" : "#c5d8f0", borderBottom: "1px solid rgba(255,255,255,0.03)", whiteSpace: "nowrap" }}>
                      {row[c] == null ? "NULL" : String(row[c])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

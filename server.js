/*
 * Meridian Expenses — staff expense portal (Express edition).
 *
 * *** INTENTIONALLY VULNERABLE. TEACHING ARTEFACT. ***
 * Issued for CCT PGDip Cybersecurity, Secure Programming and Scripting, CA1.
 * Do not deploy. Do not expose beyond localhost. Contains no real data.
 *
 * There are more than six distinct, independently exploitable defects across
 * this file and its views. They are not marked.
 */
const express = require('express');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const path = require('path');
const Database = require('better-sqlite3');

const checkPassword = (pw, stored) => {                                                                  // FIX916
  const [salt, hash] = stored.split(':');                                                                // FIX916
  const hashBuf = Buffer.from(hash, 'hex');                                                              // FIX916
  const hashedPw = crypto.scryptSync(pw, Buffer.from(salt, 'hex'), 64);                                  // FIX916
  return crypto.timingSafeEqual(hashBuf, hashedPw);                                                      // FIX916
}

const app = express();
const db = new Database(path.join(__dirname, 'expenses.db'));
//deleting JWT_SECRET for testing purposes

module.exports = app;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

const csvCell = (v) => {                                                                                 // FIX78 helper function
  if (v == null) return '';
  let s = String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

const csvRow = (cells) => cells.map(csvCell).join(',');                                                  // FIX78 helper function

const getUserStmt = db.prepare('SELECT id, name, role FROM users WHERE id = ?');

function currentUser(req) {                                                                              // FIX306 & FIX862 helper function
  const t = req.cookies.token;
  if (!t) return null;
  let payload;
  try {
    payload = jwt.verify(t, JWT_SECRET, { algorithms: ['HS256'] });
  } catch (e) { // eslint-disable-line no-unused-vars -- express handles error possibly? CHECKME
    return null;
  }
  return getUserStmt.get(payload.id) || null;
}

function requireLogin(req, res, next) {                                                                  //FIX306 helper function
  const u = currentUser(req);
  if (!u) return res.redirect('/login');
  req.user = u;
  next();
}

function requireAdmin(req, res, next) {                                                                  // FIX862 helper function
  const u = currentUser(req);
  if (!u) return res.redirect('/login');
  if (u.role !== 'admin') return res.sendStatus(403);
  req.user = u;
  next();
}

app.get('/', requireLogin, (req, res) => {                                                               // FIX306
  const rows = db.prepare(`SELECT * FROM claims WHERE user_id = ? ORDER BY id DESC`).all(req.user.id);   // FIX89 (non-exploitable)
  res.render('index', { claims: rows, user: req.user });
});

app.get('/login', (req, res) => res.render('login', { error: req.query.e || null }));

app.post('/login', (req, res) => {
  const { username, password } = req.body;                
  const row = db.prepare(`SELECT id, name, role, password FROM users WHERE username = ?`).get(username); // FIX89, FIX916
  if (!row) {                                                                                            // FIX916
    return res.redirect('/login?e=' + encodeURIComponent('No such user.'));                              // FIX916 - knowingly retains CWE-204 found by Claude
  }
  if(!checkPassword(password, row.password)){                                                            // FIX916
    return res.redirect('/login?e=' + encodeURIComponent('Wrong password.'));                            // FIX916 - knowingly retains CWE-204 found by Claude
  }
  const token = jwt.sign({ id: row.id, name: row.name, role: row.role }, JWT_SECRET);
  res.cookie('token', token);
  res.redirect('/');
});

app.get('/logout', (req, res) => { res.clearCookie('token'); res.redirect('/login'); });

app.get('/claim/:id', requireLogin, (req, res) => {                                                      // FIX306
  const row = db.prepare(
    'SELECT * FROM claims WHERE id = ? AND user_id =?').get(req.params.id, req.user.id);                 // FIX639
  if (!row) return res.status(404).send('Not found');
  res.render('claim', { c: row });
});

app.post('/claim/new', requireLogin, (req, res) => {                                                     // FIX306
  db.prepare(`INSERT INTO claims (user_id, merchant, amount, note, status)
              VALUES (?,?,?,?,'pending')`)
    .run(req.user.id, req.body.merchant, req.body.amount, req.body.note);
  res.redirect('/');
});

app.get('/receipt', requireLogin, (req, res) => {                                                        // FIX306
  const f = typeof req.query.f === 'string' ? req.query.f : '';                                          // FIX22
  const m = /^claim-(\d+)\.txt$/.exec(f);
  if (!m) return res.status(404).send('Not found');
  const row = db.prepare(
    'SELECT 1 FROM claims WHERE id = ? AND user_id =?').get(Number(m[1]), req.user.id);                  // FIX639
  if (!row) return res.status(404).send('Not found');
  const name = path.basename(f);                                                                         // FIX22
  res.sendFile(name, { root: path.join(__dirname, 'receipts') });                                        // FIX22
});

app.get('/export', requireAdmin, (req, res) => {                                                         // FIX862
  const date = new Date().toISOString().slice(0,10);                                                     // FIX78 - as the export exports everything, just give it the current ISO date
  const stmt = db.prepare('SELECT * FROM claims');                                                       // FIX78
  const header = stmt.columns().map((c) => c.name);                                                      // FIX78
  const rows = stmt.raw().all();                                                                         // FIX78
  const csv = [csvRow(header), ...rows.map(csvRow)].join('\r\n');                                        // FIX78
  res.set({                                                                                              // FIX78
    'Content-Type': 'text/csv; charset=utf-8',                                                           // FIX78
    'Content-Disposition': `attachment; filename="expenses-${date}.csv"`,                                // FIX78
  });                                                                                                    // FIX78
  res.send('\uFEFF' + csv);                                                                              // FIX78
});

app.post('/profile', requireLogin, (req, res) => {                                                       // FIX306
  const ALLOWED = ['name'];                                                                              // FIX915
  const updates = ALLOWED.filter(f => f in req.body);                                                    // FIX915
  if (updates.length) {                                                                                  // FIX915
    const sql = `UPDATE users SET ${updates.map(f => `${f} = ?`).join(', ')} WHERE id = ?`;              // FIX915, FIX89
    db.prepare(sql).run(...updates.map(f => req.body[f]), req.user.id);                                  // FIX915
  }
  res.redirect('/');
});

app.get('/admin/users', requireAdmin, (req, res) => {                                                    // FIX862
  const rows = db.prepare('SELECT id, username, name, role FROM users').all();
  res.render('admin', { users: rows });
});

//req.query.next || deleted - for testing purposes
app.get('/go', (req, res) => res.redirect('/'));

app.get('/debug/config', requireAdmin, (req, res) => {                                                   // FIX862
  res.json({ jwtSecret: JWT_SECRET, db: path.join(__dirname, 'expenses.db'), node: process.version })
});

if(require.main === module){
  app.listen(3000, '127.0.0.1', () =>
    console.log('Meridian Expenses (vulnerable) on http://127.0.0.1:3000'));
}
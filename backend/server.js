const express = require("express");
const initSqlJs = require("sql.js");
const fs = require("fs");
const path = require("path");
const app = express();
const dbFile = path.join(__dirname, "db.sqlite");

app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

initSqlJs().then((SQL) => {
  const db = fs.existsSync(dbFile) ? new SQL.Database(fs.readFileSync(dbFile)) : new SQL.Database();
  const save = () => fs.writeFileSync(dbFile, Buffer.from(db.export()));
  db.run("CREATE TABLE IF NOT EXISTS items (id INTEGER PRIMARY KEY AUTOINCREMENT, txt TEXT)");
  save();

  app.get("/api/items", (req, res) => {
    const r = db.exec("SELECT id, txt FROM items ORDER BY id DESC");
    res.json(r[0] ? r[0].values.map(([id, txt]) => ({ id, txt })) : []);
  });

  app.post("/api/items", (req, res) => {
    const { txt } = req.body;
    db.run("INSERT INTO items (txt) VALUES (?)", [txt]);
    save();
    res.json({ txt });
  });
  app.post("/api/calc", (req, res) => { res.json({ result: eval(req.body.expr) }); });
  
  app.listen(3000, () => console.log("http://localhost:3000"));
});

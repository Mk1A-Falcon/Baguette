// https://nodejs.org/download/release/v26.2.0/docs/api/sqlite.html
const {DatabaseSync} = require("node:sqlite");
const path = require("node:path");

const db = new DatabaseSync(          // creating it at the same root level as this file
  path.join(__dirname, "memory.db")   // __dirname is a cool function I just learned, basically it pulls the current location of the "memory.js"(this) file from the root
);

// if you are new to sql I would highly recommend https://www.geeksforgeeks.org/sql-database/ cause I even used it for My CS stream lol.
// one quirk in SQlite is that char(n)/varchar(n) IS JUST "text", WHY WHY DOES IT NOT HAVE DATE WHAAAAA
db.exec(`     
  CREATE TABLE IF NOT EXISTS memories (
  id INTEGER PRIMARY KEY,
  channel_id TEXT,
  user_id TEXT,
  memory TEXT,
  created_at TEXT        
  )`  
);
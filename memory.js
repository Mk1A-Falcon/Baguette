// this file is heavily commented because this is my first time doing database connectivity without python! (that too on js :eww:)
// NO this aint ai :<
// https://nodejs.org/download/release/v26.2.0/docs/api/sqlite.html
const {DatabaseSync} = require("node:sqlite");
const path = require("node:path");

const db = new DatabaseSync(          // creating it at the same root level as this file
  path.join(__dirname, "memory.db")   // __dirname is a cool function I just learned, basically it pulls the current location of the "memory.js"(this) file from the root
);

// if you are new to sql I would highly recommend https://www.geeksforgeeks.org/sql-database/ cause I even used it for My CS stream lol.
// one quirk in SQlite is that char(n)/varchar(n) IS JUST "text", WHY WHY DOES IT NOT HAVE DATE WHAAAAA
// TABLE CREATION
db.exec(`     
  CREATE TABLE IF NOT EXISTS memories (
  id INTEGER PRIMARY KEY,
  channel_id TEXT,
  user_id TEXT,
  memory TEXT,
  created_at TEXT        
  )`  
);

// so 2 things are used here- db.prepare and db.exec(which we did earlier)
// basically db.prepare is kinda like a function in which we can give our positional arguments too!
// INSERTION
function savememory(channel_id,user_id,memory) {  // we are specifying what we are inputting because we are not putting the index no (sqlite fills the primary key accordingly)
  const statement = db.prepare(
    `INSERT INTO memories (channel_id, user_id, memory, created_at)
    VALUES (?, ?, ?, ?)`
  );

  const result = statement.run(
    channel_id,
    user_id,
    memory,
    new Date().toISOString()      // I did google on how to get this affect so Idont really know what it does lol (gets the date of entry/function calling)
  )

  return result;    // .run() not only runs the sql but also results an dictionary too (idk what that is called in js)
};

function gitmemory(user_id) { // in python you usally write the whole query in one line so this is kinda bugging for me lol
  const statement = db.prepare(`    
    SELECT * FROM memories 
    WHERE user_id = ?
    ORDER BY id DESC
  `)

  const output = statement.all(user_id);

  return output;    // ball required (read the index.js lmao)
}

function deletememory(user_id, id){
  const statement = db.prepare(`
    DELETE FROM memories
    WHERE user_id = ?
    AND id = ?
  `)

  const output = statement.run(user_id, id);

  return output;
};

module.exports = {
  savememory,
  gitmemory,
  deletememory
};
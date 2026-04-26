const db = require('./database');
console.log('Books:', db.prepare('SELECT COUNT(*) AS c FROM books').get());
console.log('Members:', db.prepare('SELECT COUNT(*) AS c FROM members').get());
const sample = db.prepare('SELECT id, title, cover_url FROM books LIMIT 3').all();
console.log('Sample books:', JSON.stringify(sample, null, 2));

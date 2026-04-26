const db = require('./database');
const https = require('https');

const queries = [
  { q: 'engineering mathematics', genre: 'Technology' },
  { q: 'engineering physics', genre: 'Science' },
  { q: 'computer science', genre: 'Technology' },
  { q: 'artificial intelligence', genre: 'Technology' },
  { q: 'fiction', genre: 'Fiction' },
  { q: 'science fiction', genre: 'Fiction' },
  { q: 'history', genre: 'History' },
  { q: 'philosophy', genre: 'Philosophy' },
  { q: 'biography', genre: 'Biography' },
  { q: 'business', genre: 'Non-Fiction' }
];

const fetchBooks = (query, genre) => {
  return new Promise((resolve, reject) => {
    const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=100&fields=title,author_name,cover_i,isbn,first_publish_year`;
    https.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          const books = [];
          if (json.docs) {
            for (const doc of json.docs) {
              if (doc.title && doc.author_name && doc.author_name.length > 0 && doc.cover_i) {
                // Ensure high quality covers and valid data
                books.push({
                  title: doc.title,
                  author: doc.author_name[0],
                  isbn: doc.isbn ? doc.isbn[0] : null,
                  genre: genre,
                  year: doc.first_publish_year || null,
                  cover_url: `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg`
                });
              }
            }
          }
          resolve(books);
        } catch (e) {
          console.error(`Error parsing JSON for query ${query}:`, e);
          resolve([]);
        }
      });
    }).on('error', (e) => {
      console.error(`Request error for query ${query}:`, e);
      resolve([]);
    });
  });
};

const seedDatabase = async () => {
  console.log('Fetching books from OpenLibrary API... This may take a moment.');
  
  const allBooks = [];
  for (const qObj of queries) {
    console.log(`Fetching category: ${qObj.q}...`);
    const books = await fetchBooks(qObj.q, qObj.genre);
    allBooks.push(...books);
    console.log(` -> Found ${books.length} valid books for ${qObj.q}`);
    
    // Slight delay to be nice to the OpenLibrary API
    await new Promise(r => setTimeout(r, 1000));
  }

  // Deduplicate by title
  const uniqueBooks = [];
  const titles = new Set();
  for (const book of allBooks) {
    if (!titles.has(book.title)) {
      titles.add(book.title);
      uniqueBooks.push(book);
    }
  }

  console.log(`\nTotal unique valid books fetched: ${uniqueBooks.length}`);
  console.log('Inserting into database...');

  const insertBook = db.prepare(
    'INSERT INTO books (title, author, isbn, genre, copies, available, year, cover_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  );

  const seedTx = db.transaction((booksToInsert) => {
    for (const book of booksToInsert) {
      // Random copies between 1 and 5
      const copies = Math.floor(Math.random() * 5) + 1;
      // Random availability between 0 and copies
      const available = Math.floor(Math.random() * (copies + 1));
      
      insertBook.run(
        book.title,
        book.author,
        book.isbn,
        book.genre,
        copies,
        available,
        book.year,
        book.cover_url
      );
    }
  });

  seedTx(uniqueBooks);
  console.log('✅ Database successfully seeded with real books!');
};

seedDatabase().catch(console.error);

const express = require('express');
const app = express();
app.use(express.json());

let books = [
    { id: "1", name: "book 1", isbn: "112233", authorId: "1" },
    { id: "2", name: "book 2", isbn: "223344", authorId: "2" }
];
const authors = [
    { id: "1", name: "author 1" },
    { id: "2", name: "author 2" }
];

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.get('/books', (req, res) => {

    const bookList = books.map(b => ({
        name: b.name,
        isbn: b.isbn,
        author: b.authorId ? authors.find(a => a.id === b.authorId).name : 'Unknown Author'
    }));
    res.json(bookList);
});

app.get("/books/:id", (req, res) => {
    const book = books.find(b => b.id === req.params.id);
    if (!book) return res.status(404).json({ error: "book not found" });


    const bookDto = {
        name: book.name,
        isbn: book.isbn,
        author: book.authorId ? authors.find(a => a.id === book.authorId).name : 'Unknown Author'
    };

    res.json(bookDto);
});

app.post('/books', (req, res) => {

    const name = req.body.name;
    if (!name) return res.status(400).json({ error: "the name field is required" });
    const isbn = req.body.isbn;
    if (!isbn) return res.status(400).json({ error: "the isbn field is required" });
    if (books.find(b => b.isbn === isbn)) return res.status(400).json({ error: "the isbn must be unique" });

    let authorId = req.body.authorId || null;
    if (authorId) {
        if (!authors.find(a => a.id === authorId)) return res.status(400).json({ error: `author with ID = ${authorId} does not exists` });
    }

    const item = { id: String(books.length + 1), name, isbn, authorId };
    books.push(item);

    const DTO = {
        name: item.name,
        isbn: item.isbn,
        author: item.authorId ? authors.find(a => a.id === item.authorId).name : "Unknown Author"
    }

    res.status(201).json(DTO);
});

app.patch('/books/:id', (req, res) => {
    const book = books.find(b => b.id === req.params.id);
    if (!book) return res.status(404).json({ error: "book not found" });

    const name = req.body.name;
    const isbn = req.body.isbn;
    const authorId = req.body.authorId;

    if (name) book.name = name;
    if (isbn) {
        if (!books.find(b => b.isbn === isbn)) book.isbn = isbn;
    }

    if (authorId) {
        const author = authors.find(a => a.id === authorId);
        if (author) book.authorId = authorId;
    }

    res.status(200).json({ updated: "book has been updated successfully" });

});

app.put('/books/:id', (req, res) => {
    let book = books.find(b => b.id === req.params.id);
    if (!book) return res.status(404).json({ error: "book not found" });

    let newResource = {
        id: book.id,
        name: null,
        isbn: null,
        authorId: null
    };

    const name = req.body.name;
    if (!name) return res.status(400).json({ error: "the name field is required" });
    else {
        newResource.name = name;
    }

    const isbn = req.body.isbn;
    if (!isbn) return res.status(400).json({ error: "the isbn field is required" });
    else if (books.find(b => b.isbn === isbn) && book.isbn !== isbn) {
        return res.status(400).json({ error: "the isbn field can not be duplicated" });
    }
    else {
        newResource.isbn = isbn;
    }

    const authorId = req.body.authorId;
    if (authorId) {
        const author = authors.find(a => a.id === authorId);
        if (author) newResource.authorId = authorId;
    }

    const index = books.findIndex(b => b.id === book.id);
    books[index] = newResource;

    res.status(200).json({ updated: "book has been updated successfully" });

});

app.delete('/books/:id', (req, res) => {
    const book = books.find(b => b.id === req.params.id);
    if (!book) return res.status(404).json({ error: "book not found" });

    books = books.filter(x => x.id !== req.params.id);
    res.status(204).send();
});


app.get('/authors', (req, res) => res.json(authors));







// this comment is for testing the ci pipeline

// this comment is for testing the ci pipeline 2

// this comment is for testing the ci pipeline 3




const port = process.env.port || 10000;
app.listen(port, () => console.log(`server listening on ${port}`));

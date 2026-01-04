const express = require("express");
const mongoose = require("mongoose");
const Book = require("./models/Book");

const app = express();
app.use(express.json());


mongoose.connect("mongodb://127.0.0.1:27017/libraryDB")
.then(() => console.log("MongoDB connected"))
.catch(err => console.error(err));

app.post("/add-books", async (req, res) => {
    try {
        await Book.insertMany([
            {
                title: "Clean Code",
                author: "Robert C. Martin",
                category: "Programming",
                publishedYear: 2008,
                availableCopies: 5
            },
            {
                title: "Atomic Habits",
                author: "James Clear",
                category: "Self-Help",
                publishedYear: 2018,
                availableCopies: 10
            },
            {
                title: "Deep Work",
                author: "Cal Newport",
                category: "Productivity",
                publishedYear: 2016,
                availableCopies: 7
            },
            {
                title: "You Can Win",
                author: "Shiv Khera",
                category: "Motivation",
                publishedYear: 2003,
                availableCopies: 4
            },
            {
                title: "Think Like a Monk",
                author: "Jay Shetty",
                category: "Self-Help",
                publishedYear: 2020,
                availableCopies: 8
            },
            {
                title: "The Alchemist",
                author: "Paulo Coelho",
                category: "Fiction",
                publishedYear: 1988,
                availableCopies: 6
            },
            {
                title: "Ikigai",
                author: "Héctor García",
                category: "Lifestyle",
                publishedYear: 2016,
                availableCopies: 9
            }
        ]);

        res.send("7 books inserted successfully");
    } catch (error) {
        res.status(500).send(error.message);
    }
});

app.get("/books", async (req, res) => {
    try {
        const books = await Book.find();
        res.json(books);
    } catch (error) {
        res.status(500).send(error.message);
    }
});

app.get("/books/category/:category", async (req, res) => {
    try {
        const books = await Book.find({ category: req.params.category });

        if (books.length === 0) {
            return res.status(404).send("Book not found");
        }

        res.json(books);
    } catch (error) {
        res.status(500).send(error.message);
    }
});

app.get("/books/after/2015", async (req, res) => {
    try {
        const books = await Book.find({ publishedYear: { $gt: 2015 } });
        res.json(books);
    } catch (error) {
        res.status(500).send(error.message);
    }
});


app.put("/books/update-copies/:id", async (req, res) => {
    try {
        const { change } = req.body;

        if (change === undefined) {
            return res.status(400).send("Invalid update");
        }

        const book = await Book.findById(req.params.id);
        if (!book) {
            return res.status(404).send("Book not found");
        }

        if (book.availableCopies + change < 0) {
            return res.status(400).send("Negative stock not allowed");
        }

        book.availableCopies += change;
        await book.save();

        res.json(book);
    } catch (error) {
        res.status(500).send(error.message);
    }
});


app.put("/books/change-category/:id", async (req, res) => {
    try {
        const { category } = req.body;

        if (!category) {
            return res.status(400).send("Invalid update");
        }

        const book = await Book.findByIdAndUpdate(
            req.params.id,
            { category },
            { new: true }
        );

        if (!book) {
            return res.status(404).send("Book not found");
        }

        res.json(book);
    } catch (error) {
        res.status(500).send(error.message);
    }
});

app.delete("/books/delete/:id", async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);

        if (!book) {
            return res.status(404).send("Book not found");
        }

        if (book.availableCopies !== 0) {
            return res.status(400).send("Cannot delete book with available copies");
        }

        await Book.findByIdAndDelete(req.params.id);
        res.send("Book deleted successfully");
    } catch (error) {
        res.status(500).send(error.message);
    }
});
app.listen(3000, () => {
    console.log("Server running on port 3000");
});

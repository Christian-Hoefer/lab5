import express from 'express';
import mysql from 'mysql2/promise';

const app = express();

app.set('view engine', 'ejs');
app.use(express.static('public'));

//for Express to get values using POST method
app.use(express.urlencoded({ extended: true }));

//setting up database connection pool
const pool = mysql.createPool({
    host: "pk1l4ihepirw9fob.cbetxkdyhwsb.us-east-1.rds.amazonaws.com",
    user: "uu4zi8irflxdsoua",
    password: "yj2ecq3fntac8237",
    database: "at90fcy4ole0m80o",
    connectionLimit: 10,
    waitForConnections: true
});


app.get('/', async (req, res) => {
    try {
        let authorSql = `SELECT authorId, firstName, lastName
                         FROM q_authors
                         ORDER BY lastName`;
        const [authors] = await pool.query(authorSql);

        let categorySql = `SELECT DISTINCT category
                           FROM q_quotes
                           ORDER BY category`;
        const [categories] = await pool.query(categorySql);

        res.render("index", { "authors": authors, "categories": categories });
    } catch (err) {
        console.error("Database error:", err);
        res.status(500).send("Database error");
    }
});

app.get('/searchByKeyword', async (req, res) => {
    try {
        let keyword = req.query.keyword;
        let sql = `SELECT authorId, firstName, lastName, quote, category, likes
                   FROM q_quotes
                   NATURAL JOIN q_authors
                   WHERE quote LIKE ?`;
        let sqlParams = [`%${keyword}%`];
        const [rows] = await pool.query(sql, sqlParams);
        res.render("results", { "quotes": rows, "searchLabel": `Keyword: "${keyword}"` });
    } catch (err) {
        console.error("Database error:", err);
        res.status(500).send("Database error");
    }
});

app.get('/searchByAuthor', async (req, res) => {
    try {
        let userAuthorId = req.query.authorId;
        let sql = `SELECT authorId, firstName, lastName, quote, category, likes
                   FROM q_quotes
                   NATURAL JOIN q_authors
                   WHERE authorId = ?`;
        let sqlParams = [userAuthorId];
        const [rows] = await pool.query(sql, sqlParams);
        let label = rows.length > 0 ? `Author: ${rows[0].firstName} ${rows[0].lastName}` : "Author";
        res.render("results", { "quotes": rows, "searchLabel": label });
    } catch (err) {
        console.error("Database error:", err);
        res.status(500).send("Database error");
    }
});

app.get('/searchByCategory', async (req, res) => {
    try {
        let category = req.query.category;
        let sql = `SELECT authorId, firstName, lastName, quote, category, likes
                   FROM q_quotes
                   NATURAL JOIN q_authors
                   WHERE category = ?`;
        let sqlParams = [category];
        const [rows] = await pool.query(sql, sqlParams);
        res.render("results", { "quotes": rows, "searchLabel": `Category: ${category}` });
    } catch (err) {
        console.error("Database error:", err);
        res.status(500).send("Database error");
    }
});

app.get('/searchByLikes', async (req, res) => {
    try {
        let minLikes = parseInt(req.query.minLikes);
        let maxLikes = parseInt(req.query.maxLikes);
        if (isNaN(minLikes)) minLikes = 0;
        if (isNaN(maxLikes)) maxLikes = 2147483647;

        if (minLikes > maxLikes) {
            [minLikes, maxLikes] = [maxLikes, minLikes];
        }

        let sql = `SELECT authorId, firstName, lastName, quote, category, likes
                   FROM q_quotes
                   NATURAL JOIN q_authors
                   WHERE likes BETWEEN ? AND ?
                   ORDER BY likes DESC`;
        let sqlParams = [minLikes, maxLikes];
        const [rows] = await pool.query(sql, sqlParams);

        let label = maxLikes === 2147483647
            ? `Likes: ${minLikes} or more`
            : `Likes: ${minLikes} – ${maxLikes}`;
        res.render("results", { "quotes": rows, "searchLabel": label });
    } catch (err) {
        console.error("Database error:", err);
        res.status(500).send("Database error");
    }
});

app.get('/api/author/:id', async (req, res) => {
    try {
        let authorId = req.params.id;
        let sql = `SELECT *
                   FROM q_authors
                   WHERE authorId = ?`;
        const [rows] = await pool.query(sql, [authorId]);
        res.send(rows);
    } catch (err) {
        console.error("Database error:", err);
        res.status(500).send({ "error": "Database error" });
    }
});

app.get("/dbTest", async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT CURDATE()");
        res.send(rows);
    } catch (err) {
        console.error("Database error:", err);
        res.status(500).send("Database error");
    }
});//dbTest


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Express server running on port ${PORT}`)
})

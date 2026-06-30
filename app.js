const express = require("express");
const session = require("express-session");
const pool = require("./db");

const app = express();

app.set("view engine", "ejs");

app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

app.use(session({
    secret: "blog-secret-key",
    resave: false,
    saveUninitialized: false
}));

app.get("/", async (req, res) => {
    const result = await pool.query("SELECT * FROM blogs ORDER BY date_created DESC");

    res.render("index", {
        posts: result.rows,
        user: req.session.user
    });
});

app.get("/signup", (req, res) => {
    res.render("signup", { error: null });
});

app.post("/signup", async (req, res) => {
    const { user_id, password, name } = req.body;

    const existingUser = await pool.query(
        "SELECT * FROM users WHERE user_id = $1",
        [user_id]
    );

    if (existingUser.rows.length > 0) {
        return res.render("signup", { error: "That user ID is already taken." });
    }

    await pool.query(
        "INSERT INTO users (user_id, password, name) VALUES ($1, $2, $3)",
        [user_id, password, name]
    );

    res.redirect("/signin");
});

app.get("/signin", (req, res) => {
    res.render("signin", { error: null });
});

app.post("/signin", async (req, res) => {
    const { user_id, password } = req.body;

    const result = await pool.query(
        "SELECT * FROM users WHERE user_id = $1 AND password = $2",
        [user_id, password]
    );

    if (result.rows.length === 0) {
        return res.render("signin", { error: "Invalid user ID or password." });
    }

    req.session.user = result.rows[0];
    res.redirect("/");
});

app.post("/logout", (req, res) => {
    req.session.destroy(() => {
        res.redirect("/signin");
    });
});

app.post("/posts", async (req, res) => {
    if (!req.session.user) {
        return res.redirect("/signin");
    }

    const { title, content } = req.body;

    await pool.query(
        "INSERT INTO blogs (creator_name, creator_user_id, title, body) VALUES ($1, $2, $3, $4)",
        [req.session.user.name, req.session.user.user_id, title, content]
    );

    res.redirect("/");
});

app.get("/posts/:id/edit", async (req, res) => {
    if (!req.session.user) {
        return res.redirect("/signin");
    }

    const result = await pool.query(
        "SELECT * FROM blogs WHERE blog_id = $1",
        [req.params.id]
    );

    const post = result.rows[0];

    if (!post || post.creator_user_id !== req.session.user.user_id) {
        return res.redirect("/");
    }

    res.render("edit", { post });
});

app.post("/posts/:id/edit", async (req, res) => {
    if (!req.session.user) {
        return res.redirect("/signin");
    }

    const { title, content } = req.body;

    await pool.query(
        "UPDATE blogs SET title = $1, body = $2 WHERE blog_id = $3 AND creator_user_id = $4",
        [title, content, req.params.id, req.session.user.user_id]
    );

    res.redirect("/");
});

app.post("/posts/:id/delete", async (req, res) => {
    if (!req.session.user) {
        return res.redirect("/signin");
    }

    await pool.query(
        "DELETE FROM blogs WHERE blog_id = $1 AND creator_user_id = $2",
        [req.params.id, req.session.user.user_id]
    );

    res.redirect("/");
});

app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});
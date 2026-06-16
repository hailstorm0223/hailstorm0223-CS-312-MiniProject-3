const express = require("express");
const app = express();

app.set("view engine", "ejs");

app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

let posts = [];

app.get("/", (req, res) => {
    res.render("index", { posts });
});

app.post("/posts", (req, res) => {
    const newPost = {
        id: Date.now(),
        creator: req.body.creator,
        title: req.body.title,
        content: req.body.content,
        createdAt: new Date().toLocaleString()
    };

    posts.push(newPost);
    res.redirect("/");
});

app.get("/posts/:id/edit", (req, res) => {
    const post = posts.find(p => p.id == req.params.id);
    res.render("edit", { post });
});

app.post("/posts/:id/edit", (req, res) => {
    const post = posts.find(p => p.id == req.params.id);

    post.creator = req.body.creator;
    post.title = req.body.title;
    post.content = req.body.content;

    res.redirect("/");
});

app.post("/posts/:id/delete", (req, res) => {
    posts = posts.filter(p => p.id != req.params.id);
    res.redirect("/");
});

app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});
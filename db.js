const { Pool } = require("pg");

const pool = new Pool({
    user: "haileemason2",
    host: "localhost",
    database: "BlogDB",
    port: 5432
});

module.exports = pool;
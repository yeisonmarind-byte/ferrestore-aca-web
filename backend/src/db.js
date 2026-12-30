const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });
const { Pool } = require("pg");

const pool = new Pool(
  process.env.DATABASE_URL
    ? {
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false },
      }
    : {
        host: process.env.PGHOST || "127.0.0.1",
        port: Number(process.env.PGPORT || 5433),
        database: process.env.PGDATABASE || "ferrestore_db",
        user: process.env.PGUSER || "postgres",
        password: process.env.PGPASSWORD || "ferre123",
      }
);

module.exports = { pool };

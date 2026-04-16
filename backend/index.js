const express = require("express");
const { Pool } = require("pg");
const app = express();

const cors = require("cors");
app.use(cors());

app.use(express.json());

const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: 5432,
});

// Start server
app.listen(3000, () => console.log("Backend running"));

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).send('ok');
});

// Get all todos
app.get("/api/todos", async (req, res) => {
  const result = await pool.query(
    "SELECT * FROM todos ORDER BY created_at ASC",
  );
  res.json(result.rows);
});

// Add todos
app.post("/api/todos", async (req, res) => {
  const { title } = req.body;
  const result = await pool.query(
    "INSERT INTO todos (title) VALUES ($1) RETURNING *",
    [title],
  );
  res.json(result.rows[0]);
});

// Toggle complete
app.put("/api/todos/:id", async (req, res) => {
  const { id } = req.params;
  const result = await pool.query(
    "UPDATE todos SET completed = NOT completed WHERE id = $1 RETURNING *",
    [id],
  );
  res.json(result.rows[0]);
});

// Delete todo
app.delete("/api/todos/:id", async (req, res) => {
  const { id } = req.params;
  await pool.query("DELETE FROM todos WHERE id = $1", [id]);
  res.sendStatus(204);
});

const express = require("express");
const { Pool } = require("pg");
const app = express();

const cors = require("cors");
app.use(cors());

app.use(express.json());

const { trace } = require("@opentelemetry/api");

const tracer = trace.getTracer("express", "0.1.0");

const pool = new Pool({
  host: process.env.DB_HOST, // important for k8s late
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: 5432,
});

// Start server
app.listen(3000, () => console.log("Backend running"));

// Health check
app.get("/api/health", (req, res) => {
  return tracer.startActiveSpan("getHealth", async (span) => {
    res.status(200).send("ok");
    span.end();
  });
});

// Get all todos
app.get("/api/todos", async (req, res) => {
  return tracer.startActiveSpan("getAllTodos", async (span) => {
    try {
      const result = await pool.query(
        "SELECT * FROM todos ORDER BY created_at ASC",
      );

      res.json(result.rows);
    } catch (err) {
      span.recordException(err);
      span.setStatus({
        code: 2,
        message: err.message,
      });

      res.status(500).json({ error: "Failed to fetch todos" });
    } finally {
      span.end();
    }
  });
});

// Add todos
app.post("/api/todos", async (req, res) => {
  return tracer.startActiveSpan("addTodo", async (span) => {
    try {
      const { title } = req.body;
      const result = await pool.query(
        "INSERT INTO todos (title) VALUES ($1) RETURNING *",
        [title],
      );
      res.json(result.rows[0]);
    } catch (err) {
      span.recordException(err);
      span.setStatus({
        code: 2,
        message: err.message,
      });

      res.status(500).json({ error: "Failed to add todo" });
    } finally {
      span.end();
    }
  });
});

// Toggle complete
app.put("/api/todos/:id", async (req, res) => {
  return tracer.startActiveSpan("toggleTodo", async (span) => {
    try {
      const { id } = req.params;
      const result = await pool.query(
        "UPDATE todos SET completed = NOT completed WHERE id = $1 RETURNING *",
        [id],
      );
      res.json(result.rows[0]);
    } catch (err) {
      span.recordException(err);
      span.setStatus({
        code: 2,
        message: err.message,
      });

      res.status(500).json({ error: "Failed to toggle todo" });
    } finally {
      span.end();
    }
  });
});

// Delete todo
app.delete("/api/todos/:id", async (req, res) => {
  return tracer.startActiveSpan("deleteTodo", async (span) => {
    try {
      const { id } = req.params;
      await pool.query("DELETE FROM todos WHERE id = $1", [id]);
      res.sendStatus(204);
    } catch (err) {
      span.recordException(err);
      span.setStatus({
        code: 2,
        message: err.message,
      });

      res.status(500).json({ error: "Failed to delete todo" });
    } finally {
      span.end();
    }
  });
});


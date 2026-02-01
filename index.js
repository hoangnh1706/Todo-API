

require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");

const Todo = require("./models/todo.model");

const app = express();
const port = process.env.PORT || 8081;

// CONNECT DB (LOCAL)
mongoose
  .connect(process.env.MONGODB_URL)
  .then(() => console.log("✅ Connected MongoDB LOCAL"))
  .catch((err) => {
    console.log("❌ Connection error:", err.message);
    process.exit(1);
  });

app.use(express.json());

// Test server
app.get("/", (req, res) => {
  res.send("Todo API is running");
});

/**
 * CRUD TODOLIST
 * Base URL: /api/todos
 */

// C - Create
app.post("/api/todos", async (req, res) => {
  try {
    const { title, done, priority, dueDate, status } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: "title is required" });
    }

    const todo = await Todo.create({
      title: title.trim(),
      // nếu user không gửi thì default của schema sẽ tự dùng
      ...(typeof done === "boolean" ? { done } : {}),
      ...(typeof priority === "string" ? { priority } : {}),
      ...(dueDate ? { dueDate } : {}),
      ...(typeof status === "string" ? { status } : {}),
    });

    return res.status(201).json(todo);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// R - Read all
app.get("/api/todos", async (_req, res) => {
  try {
    const todos = await Todo.find().sort({ createdAt: -1 });
    return res.json(todos);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// R - Read one
app.get("/api/todos/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid id" });
    }

    const todo = await Todo.findById(id);
    if (!todo) return res.status(404).json({ message: "Todo not found" });

    return res.json(todo);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// U - Update (title/done/priority/dueDate/status)
app.patch("/api/todos/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid id" });
    }

    const updates = {};

    if (typeof req.body.title === "string") updates.title = req.body.title.trim();
    if (typeof req.body.done === "boolean") updates.done = req.body.done;

    if (typeof req.body.priority === "string") updates.priority = req.body.priority;
    if (req.body.dueDate) updates.dueDate = req.body.dueDate; // nên gửi dạng "YYYY-MM-DD"
    if (typeof req.body.status === "string") updates.status = req.body.status;

    const todo = await Todo.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!todo) return res.status(404).json({ message: "Todo not found" });
    return res.json(todo);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// D - Delete
app.delete("/api/todos/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid id" });
    }

    const todo = await Todo.findByIdAndDelete(id);
    if (!todo) return res.status(404).json({ message: "Todo not found" });

    return res.json({ message: "Deleted", id: todo._id });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

app.listen(port, () => {
  console.log("Server is running on port", port);
});
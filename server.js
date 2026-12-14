
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

const DATA_FILE = path.join(__dirname, "tasks.json");

app.use(cors());
app.use(express.json());

// Read tasks from JSON file
function readTasks() {
    try {
        return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
    } catch (error) {
        return [];
    }
}

// Save tasks to JSON file
function saveTasks(tasks) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(tasks, null, 2));
}

// Home route
app.get("/", (req, res) => {
    res.send("TaskFlow Backend is Running Successfully!");
});

// Health check
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "TaskFlow API is working!"
    });
});

// Get all tasks
app.get("/api/tasks", (req, res) => {
    res.json(readTasks());
});

// Add a task
app.post("/api/tasks", (req, res) => {
    const { title, date } = req.body;

    if (!title || !title.trim()) {
        return res.status(400).json({
            message: "Task title is required"
        });
    }

    const tasks = readTasks();

    const newTask = {
        id: Date.now(),
        title: title.trim(),
        date: date || "",
        completed: false
    };

    tasks.push(newTask);
    saveTasks(tasks);

    res.status(201).json(newTask);
});

// Update a task
app.put("/api/tasks/:id", (req, res) => {
    const tasks = readTasks();
    const id = Number(req.params.id);

    const index = tasks.findIndex(task => task.id === id);

    if (index === -1) {
        return res.status(404).json({
            message: "Task not found"
        });
    }

    const { title, date, completed } = req.body;

    if (title !== undefined) {
        if (typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                message: "Invalid task title"
            });
        }
        tasks[index].title = title.trim();
    }

    if (date !== undefined) {
        tasks[index].date = date;
    }

    if (completed !== undefined) {
        tasks[index].completed = Boolean(completed);
    }

    saveTasks(tasks);
    res.json(tasks[index]);
});

// Delete a task
app.delete("/api/tasks/:id", (req, res) => {
    let tasks = readTasks();
    const id = Number(req.params.id);

    const updatedTasks = tasks.filter(task => task.id !== id);

    if (updatedTasks.length === tasks.length) {
        return res.status(404).json({
            message: "Task not found"
        });
    }

    tasks = updatedTasks;
    saveTasks(tasks);

    res.json({
        success: true,
        message: "Task deleted successfully"
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`TaskFlow server running on port ${PORT}`);
});

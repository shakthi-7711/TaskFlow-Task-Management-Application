
const API_URL = "http://localhost:5000/api/tasks";

const addTaskBtn = document.getElementById("addTaskBtn");
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskDate = document.getElementById("taskDate");
const saveTaskBtn = document.getElementById("saveTaskBtn");
const taskList = document.getElementById("taskList");

let tasks = [];
let editTaskId = null;

// Load tasks from backend
async function loadTasks() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error("Failed to load tasks");

        tasks = await response.json();
        renderTasks();
    } catch (error) {
        console.error(error);
        taskList.textContent = "Unable to connect to backend.";
    }
}

// Show task form
addTaskBtn.addEventListener("click", () => {
    taskForm.style.display =
        taskForm.style.display === "flex" ? "none" : "flex";
});

// Save or update task
saveTaskBtn.addEventListener("click", async () => {
    const title = taskInput.value.trim();
    const date = taskDate.value;

    if (!title) {
        alert("Please enter a task title!");
        return;
    }

    try {
        const isEditing = editTaskId !== null;

        const response = await fetch(
            isEditing ? `${API_URL}/${editTaskId}` : API_URL,
            {
                method: isEditing ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title, date })
            }
        );

        if (!response.ok) throw new Error("Unable to save task");

        editTaskId = null;
        saveTaskBtn.textContent = "Save Task";
        taskInput.value = "";
        taskDate.value = "";
        taskForm.style.display = "none";

        await loadTasks();
    } catch (error) {
        alert("Could not save task. Check your backend.");
        console.error(error);
    }
});

// Render tasks
function renderTasks() {
    taskList.innerHTML = "";

    if (tasks.length === 0) {
        taskList.innerHTML =
            '<p class="empty-message">No tasks yet. Add your first task!</p>';
    }

    tasks.forEach(task => {
        const item = document.createElement("div");
        item.className = `task-item ${task.completed ? "completed" : ""}`;

        const details = document.createElement("div");
        const heading = document.createElement("h3");
        heading.textContent = task.title;

        const dateText = document.createElement("p");
        dateText.textContent = task.date ? `Due: ${task.date}` : "No due date";

        details.append(heading, dateText);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const completeBtn = document.createElement("button");
        completeBtn.className = "complete-btn";
        completeBtn.textContent = task.completed ? "Undo" : "Complete";

        completeBtn.addEventListener("click", async () => {
            await updateTask(task.id, {
                completed: !task.completed
            });
        });

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";

        editBtn.addEventListener("click", () => {
            taskInput.value = task.title;
            taskDate.value = task.date || "";
            editTaskId = task.id;
            saveTaskBtn.textContent = "Update Task";
            taskForm.style.display = "flex";
            taskInput.focus();
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "Delete";

        deleteBtn.addEventListener("click", async () => {
            if (confirm("Delete this task?")) {
                try {
                    const response = await fetch(`${API_URL}/${task.id}`, {
                        method: "DELETE"
                    });

                    if (!response.ok) throw new Error("Delete failed");
                    await loadTasks();
                } catch (error) {
                    alert("Could not delete task.");
                    console.error(error);
                }
            }
        });

        actions.append(completeBtn, editBtn, deleteBtn);
        item.append(details, actions);
        taskList.appendChild(item);
    });

    updateStats();
}

// Update a task through backend
async function updateTask(id, changes) {
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(changes)
        });

        if (!response.ok) throw new Error("Update failed");
        await loadTasks();
    } catch (error) {
        alert("Could not update task.");
        console.error(error);
    }
}

// Update dashboard numbers
function updateStats() {
    document.getElementById("totalTasks").textContent = tasks.length;

    document.getElementById("pendingTasks").textContent =
        tasks.filter(task => !task.completed).length;

    document.getElementById("completedTasks").textContent =
        tasks.filter(task => task.completed).length;
}

// Start application
loadTasks();

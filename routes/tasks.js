const express = require("express");
const router = express.Router();
const fs = require("fs");
const path = require("path");
const tasksFilePath = path.join(__dirname, "../data/tasks.json");
const logger = require("../middleware/logger");
const { taskCheck, taskFieldsCheck } = require("../middleware/validate");

router.use(logger);

// GET /tasks
router.get("/", (req, res) => {
    fs.readFile(tasksFilePath, "utf8", (err, data) => {
        if (err) return res.status(500).json({ error: "Failed to read tasks data." });
        
        const tasks = JSON.parse(data);
        let filteredTasks = [...tasks];

        if (req.query.status) {
            filteredTasks = filteredTasks.filter(t => t.status === req.query.status);
        }

        if (req.query.priority) {
            filteredTasks = filteredTasks.filter(t => t.priority === req.query.priority);
        }

        const keyword = req.query.keyword || req.query.search;
        if (keyword) {
            const k = keyword.toLowerCase();
            filteredTasks = filteredTasks.filter(t => 
                !!(t.title?.toLowerCase().includes(k) || 
                    t.description?.toLowerCase().includes(k))
            );
        }


        const sortParam = req.query.sort;
        let sortedTasks = [...filteredTasks];
        
        if (sortParam) {
            const reverse = sortParam.startsWith('-');
            const field = sortParam.replace('-', '');
            
            // Handle nested fields like "assignee.name" or dot notation
            let valueA, valueB;

            if (field === 'createdAt') {
                sortedTasks.sort((a, b) => 
                    reverse ? new Date(b.createdAt) - new Date(a.createdAt) :
                            new Date(a.createdAt) - new Date(b.createdAt)
                );
            } else if (['id', 'priority'].includes(field)) {
                // Numeric fields
                const safeField = field.includes('.') ? field.split('.').pop() : field;
                valueA = a[safeField]; 
                valueB = b[safeField];
                
                sortedTasks.sort((a, b) => 
                    reverse ? Number(b[safeField]) - Number(a[safeField]) :
                            Number(a[safeField]) - Number(b[safeField])
                );
            } else {
                // String fields (title, description, etc.)
                const safeField = field.includes('.') ? field.split('.').pop() : field;
                valueA = a[safeField]; 
                valueB = b[safeField];
                
                sortedTasks.sort((a, b) => 
                    reverse ? String(b[safeField]).localeCompare(String(a[safeField])) :
                            String(a[safeField]).localeCompare(String(b[safeField]))
                );
            }
        }

        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;

        const startIndex = (page - 1) * limit;
        const paginatedTasks = sortedTasks.slice(startIndex, startIndex + limit);

        res.status(200).json({
            tasks: paginatedTasks,
            pagination: {
                page,
                limit,
                total: sortedTasks.length,
                totalPages: Math.ceil(sortedTasks.length / limit)
            }
        });
    });
});

// GET /tasks/assignee/:assignee
router.get("/assignee/:assignee", (req, res) => {
    fs.readFile(tasksFilePath, "utf8", (err, data) => {
        if (err) {
            return res.status(500).json({ error: "Failed to read tasks data." });
        }

        const tasks = JSON.parse(data);
        const assignee = req.params.assignee.toLowerCase();

        const filteredTasks = tasks.filter((task) =>
            Array.isArray(task.assignees) &&
            task.assignees.some((name) =>
                typeof name === "string" &&
                name.toLowerCase() === assignee
            )
        );

        res.status(200).json(filteredTasks);
    });
});

// GET /tasks/:id
router.get("/:id", (req, res) => {
    const taskId = req.params.id;

    fs.readFile(tasksFilePath, "utf8", (err, data) => {
        if (err) {
            return res.status(500).json({ error: "Failed to read tasks data." });
        }
        const tasks = JSON.parse(data);
        const task = tasks.find((task) => task.id === Number(taskId));

        if (!task) {
            return res.status(404).json({ error: "Task not found." });
        }
        res.status(200).json(task);
    });
});

// POST /tasks
router.post("/", taskCheck, taskFieldsCheck, (req, res) => {
    fs.readFile(tasksFilePath, "utf8", (err, data) => {
        if (err) {
            return res.status(500).json({ error: "Failed to read tasks data." });
        }
        const tasks = JSON.parse(data);
        const latestId = tasks.reduce(
            (maxId, task) => Math.max(maxId, Number.isInteger(task.id) ? task.id : 0),
            0
        );
        const { id: ignoredId, ...taskData } = req.body;
        const newTask = {
            id: latestId + 1,
            ...taskData,
            createdAt: new Date().toISOString()
        };
        tasks.push(newTask);

        fs.writeFile(tasksFilePath, JSON.stringify(tasks, null, 2), (err) => {
            if (err) {
                return res.status(500).json({ error: "Failed to save new task." });
            }
            res.status(201).json(newTask);
        });
    });
}); 

// PUT /tasks/:id
router.put("/:id", taskFieldsCheck, (req, res) => {
    const taskId = req.params.id;
    const updatedTask = req.body;

    fs.readFile(tasksFilePath, "utf8", (err, data) => {
        if (err) {
            return res.status(500).json({ error: "Failed to read tasks data." });
        }
        const tasks = JSON.parse(data);
        const taskIndex = tasks.findIndex((task) => task.id === Number(taskId));    

        if (taskIndex === -1) {
            return res.status(404).json({ error: "Task not found." });
        }

        const { id: ignoredId, ...taskData } = updatedTask;
        tasks[taskIndex] = {
            ...tasks[taskIndex],
            ...taskData
        };

        fs.writeFile(tasksFilePath, JSON.stringify(tasks, null, 2), (err) => {
            if (err) {
                return res.status(500).json({ error: "Failed to update task." });
            }
            res.status(200).json(tasks[taskIndex]);
        });
    });
}); 

// DELETE /tasks/:id
router.delete("/:id", (req, res) => {
    const taskId = req.params.id;

    fs.readFile(tasksFilePath, "utf8", (err, data) => {
        if (err) {
            return res.status(500).json({ error: "Failed to read tasks data." });
        }
        const tasks = JSON.parse(data);
        const taskIndex = tasks.findIndex((task) => task.id === Number(taskId));

        if (taskIndex === -1) {
            return res.status(404).json({ error: "Task not found." });
        }

        const deletedTask = tasks.splice(taskIndex, 1)[0];      

        fs.writeFile(tasksFilePath, JSON.stringify(tasks, null, 2), (err) => {
            if (err) {
                return res.status(500).json({ error: "Failed to delete task." });
            }
            res.status(200).json(deletedTask);
        });
    });
});

module.exports = router;    
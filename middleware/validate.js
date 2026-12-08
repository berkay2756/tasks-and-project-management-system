const taskCheck = (req, res, next) => {   
    const { task, description, priority, assignees } = req.body;
    
    const errors = [];

    if (!task) {
        errors.push("Task is required.");
    }

    if (!description) {
        errors.push("Description is required.");
    }

    if (!priority) {
        errors.push("Priority is required.");
    }

    if (!assignees || !Array.isArray(assignees) || assignees.length === 0) {
        errors.push("At least one assignee is required.");
    }

    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            msg: "Validation error",
            errors: errors
        });
    }

    next();
};

const taskFieldsCheck = (req, res, next) => {   
    const { task, description, priority, assignees, status } = req.body ?? {};
    const errors = [];

    if (task !== undefined && (typeof task !== "string" || task.length < 3 || task.length > 100)) {
        errors.push("Task field must be between 3 and 100 characters.");
    }

    if (description !== undefined && (typeof description !== "string" || description.length < 10)) {
        errors.push("Description field must be at least 10 characters long.");
    }

    if (priority !== undefined && (priority !== "low" && priority !== "medium" && priority !== "high")) {
        errors.push("Priority field must be 'low', 'medium', or 'high'.");
    }

    if (status !== undefined && (status !== "pending" && status !== "in-progress" && status !== "completed")) {
        errors.push("Status field must be 'pending', 'in-progress', or 'completed'.");
    }

    if (assignees !== undefined && (!Array.isArray(assignees) || assignees.length === 0)) {
        errors.push("Assignees must contain at least one assignee.");
    }

    if (errors.length > 0) {    
        return res.status(400).json({
            success: false,
            msg: "Validation error",
            errors: errors
        });
    };
    next();
};

module.exports = {
    taskCheck,
    taskFieldsCheck
};
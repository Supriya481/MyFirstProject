const { body, query } = require("express-validator");

const statuses = ["Pending", "In Progress", "Completed"];
const priorities = ["Low", "Medium", "High"];

const createTaskRules = [
  body("title")
    .isString()
    .withMessage("Title is required")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Title is required")
    .bail()
    .isLength({ max: 200 })
    .withMessage("Title cannot exceed 200 characters"),
  body("description")
    .optional()
    .isString()
    .withMessage("Description must be a string")
    .bail()
    .trim()
    .isLength({ max: 5000 })
    .withMessage("Description cannot exceed 5000 characters"),
  body("dueDate")
    .optional({ values: "null" })
    .isISO8601()
    .withMessage("Due date must be a valid ISO 8601 date")
    .bail()
    .toDate(),
  body("status")
    .optional()
    .isIn(statuses)
    .withMessage("Status must be Pending, In Progress, or Completed"),
  body("priority")
    .optional()
    .isIn(priorities)
    .withMessage("Priority must be Low, Medium, or High"),
];

const updateTaskRules = [
  body("title")
    .optional()
    .isString()
    .withMessage("Title must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Title cannot be empty")
    .bail()
    .isLength({ max: 200 })
    .withMessage("Title cannot exceed 200 characters"),
  body("description")
    .optional()
    .isString()
    .withMessage("Description must be a string")
    .bail()
    .trim()
    .isLength({ max: 5000 })
    .withMessage("Description cannot exceed 5000 characters"),
  body("dueDate")
    .optional({ values: "null" })
    .isISO8601()
    .withMessage("Due date must be a valid ISO 8601 date")
    .bail()
    .toDate(),
  body("status")
    .optional()
    .isIn(statuses)
    .withMessage("Status must be Pending, In Progress, or Completed"),
  body("priority")
    .optional()
    .isIn(priorities)
    .withMessage("Priority must be Low, Medium, or High"),
];

const taskQueryRules = [
  query("status").optional().isIn(statuses).withMessage("Invalid status filter"),
  query("priority").optional().isIn(priorities).withMessage("Invalid priority filter"),
  query("q")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Search query cannot exceed 100 characters"),
];

module.exports = { createTaskRules, taskQueryRules, updateTaskRules };

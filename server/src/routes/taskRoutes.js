const express = require("express");
const authenticate = require("../middleware/authenticate");
const validateRequest = require("../middleware/validateRequest");
const {
  createTask,
  deleteTask,
  getTask,
  getTaskStats,
  listTasks,
  updateTask,
} = require("../controllers/taskController");
const {
  createTaskRules,
  taskQueryRules,
  updateTaskRules,
} = require("../validators/taskValidator");

const router = express.Router();

router.use(authenticate);
router.get("/stats", getTaskStats);
router.get("/", taskQueryRules, validateRequest, listTasks);
router.post("/", createTaskRules, validateRequest, createTask);
router.get("/:id", getTask);
router.patch("/:id", updateTaskRules, validateRequest, updateTask);
router.delete("/:id", deleteTask);

module.exports = router;

const mongoose = require("mongoose");
const Task = require("../models/Task");

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function notFoundError() {
  const error = new Error("Task not found");
  error.statusCode = 404;
  return error;
}

async function createTask(req, res, next) {
  try {
    const task = await Task.create({
      ...req.body,
      userId: req.user.id,
    });
    res.status(201).json({ task });
  } catch (error) {
    next(error);
  }
}

async function listTasks(req, res, next) {
  try {
    const filter = { userId: req.user.id };
    if (req.query.status) filter.status = req.query.status;
    if (req.query.priority) filter.priority = req.query.priority;
    if (req.query.q) {
      const search = new RegExp(escapeRegex(req.query.q), "i");
      filter.$or = [{ title: search }, { description: search }];
    }

    const tasks = await Task.find(filter).sort({ dueDate: 1, createdAt: -1 });
    res.status(200).json({ tasks });
  } catch (error) {
    next(error);
  }
}

async function getTask(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) throw notFoundError();

    const task = await Task.findOne({ _id: req.params.id, userId: req.user.id });
    if (!task) throw notFoundError();
    res.status(200).json({ task });
  } catch (error) {
    next(error);
  }
}

async function updateTask(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) throw notFoundError();

    const updates = {};
    for (const field of ["title", "description", "dueDate", "status", "priority"]) {
      if (Object.hasOwn(req.body, field)) updates[field] = req.body[field];
    }

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { $set: updates },
      { returnDocument: "after", runValidators: true },
    );
    if (!task) throw notFoundError();
    res.status(200).json({ task });
  } catch (error) {
    next(error);
  }
}

async function deleteTask(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) throw notFoundError();

    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });
    if (!task) throw notFoundError();
    res.status(204).end();
  } catch (error) {
    next(error);
  }
}

async function getTaskStats(req, res, next) {
  try {
    const [stats] = await Task.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(req.user.id) } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          pending: { $sum: { $cond: [{ $eq: ["$status", "Pending"] }, 1, 0] } },
          inProgress: {
            $sum: { $cond: [{ $eq: ["$status", "In Progress"] }, 1, 0] },
          },
          completed: {
            $sum: { $cond: [{ $eq: ["$status", "Completed"] }, 1, 0] },
          },
          lowPriority: { $sum: { $cond: [{ $eq: ["$priority", "Low"] }, 1, 0] } },
          mediumPriority: {
            $sum: { $cond: [{ $eq: ["$priority", "Medium"] }, 1, 0] },
          },
          highPriority: { $sum: { $cond: [{ $eq: ["$priority", "High"] }, 1, 0] } },
        },
      },
    ]);

    const { _id, ...result } = stats || {
      total: 0,
      pending: 0,
      inProgress: 0,
      completed: 0,
      lowPriority: 0,
      mediumPriority: 0,
      highPriority: 0,
    };
    res.status(200).json({ stats: result });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createTask,
  deleteTask,
  getTask,
  getTaskStats,
  listTasks,
  updateTask,
};

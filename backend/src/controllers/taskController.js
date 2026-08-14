const { db } = require('../config/db');
const { broadcast } = require('../websocket/wsServer');

exports.getTasks = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status, priority, search } = req.query;

    const tasks = await db.tasks.getAll(userId, { status, priority, search });

    res.json({
      success: true,
      count: tasks.length,
      tasks
    });
  } catch (error) {
    console.error('Error getting tasks:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch tasks.',
      error: error.message
    });
  }
};

exports.getTaskById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const task = await db.tasks.getById(id, userId);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.'
      });
    }

    res.json({
      success: true,
      task
    });
  } catch (error) {
    console.error('Error getting task:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch task.',
      error: error.message
    });
  }
};

exports.createTask = async (req, res) => {
  try {
    const userId = req.user.id;
    const { title, description, status, priority, due_date } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Task title is required.'
      });
    }

    const validStatuses = ['todo', 'in_progress', 'in_review', 'completed'];
    const validPriorities = ['low', 'medium', 'high', 'urgent'];

    const taskStatus = validStatuses.includes(status) ? status : 'todo';
    const taskPriority = validPriorities.includes(priority) ? priority : 'medium';

    const newTask = await db.tasks.create({
      userId,
      title: title.trim(),
      description: description ? description.trim() : '',
      status: taskStatus,
      priority: taskPriority,
      due_date: due_date || null
    });

    // Broadcast real-time event to all connected WebSocket clients
    broadcast('TASK_CREATED', {
      task: newTask,
      user: { id: req.user.id, name: req.user.name },
      timestamp: new Date().toISOString()
    });

    res.status(201).json({
      success: true,
      message: 'Task created successfully!',
      task: newTask
    });
  } catch (error) {
    console.error('Error creating task:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create task.',
      error: error.message
    });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const updates = req.body;

    const existingTask = await db.tasks.getById(id, userId);
    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.'
      });
    }

    const updatedTask = await db.tasks.update(id, userId, updates);

    // Broadcast real-time update event
    broadcast('TASK_UPDATED', {
      task: updatedTask,
      previousStatus: existingTask.status,
      newStatus: updatedTask.status,
      user: { id: req.user.id, name: req.user.name },
      timestamp: new Date().toISOString()
    });

    res.json({
      success: true,
      message: 'Task updated successfully!',
      task: updatedTask
    });
  } catch (error) {
    console.error('Error updating task:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update task.',
      error: error.message
    });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const existingTask = await db.tasks.getById(id, userId);
    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.'
      });
    }

    await db.tasks.delete(id, userId);

    // Broadcast real-time deletion event
    broadcast('TASK_DELETED', {
      taskId: Number(id),
      taskTitle: existingTask.title,
      user: { id: req.user.id, name: req.user.name },
      timestamp: new Date().toISOString()
    });

    res.json({
      success: true,
      message: 'Task deleted successfully!',
      taskId: Number(id)
    });
  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete task.',
      error: error.message
    });
  }
};

exports.getStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const allTasks = await db.tasks.getAll(userId);

    const now = new Date().toISOString().split('T')[0];

    const stats = {
      total: allTasks.length,
      todo: allTasks.filter(t => t.status === 'todo').length,
      in_progress: allTasks.filter(t => t.status === 'in_progress').length,
      in_review: allTasks.filter(t => t.status === 'in_review').length,
      completed: allTasks.filter(t => t.status === 'completed').length,
      urgent: allTasks.filter(t => t.priority === 'urgent').length,
      overdue: allTasks.filter(t => t.due_date && t.due_date < now && t.status !== 'completed').length,
      databaseType: db.isTiDB() ? 'TiDB Cloud Cluster (MySQL Compatible)' : 'Resilient Memory Engine'
    };

    res.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('Error getting stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch task stats.',
      error: error.message
    });
  }
};

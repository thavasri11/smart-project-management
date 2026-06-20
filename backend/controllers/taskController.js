const TaskModel = require('../models/taskModel');

// Utility to get local YYYY-MM-DD string
function getLocalTodayString() {
  const date = new Date();
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime( ) - offset).toISOString().split('T')[0];
}

class TaskController {
  static async getAllTasks(req, res) {
    try {
      const { search, status, sortBy } = req.query;
      const tasks = await TaskModel.getAll({ search, status, sortBy });
      return res.status(200).json(tasks);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      return res.status(500).json({ error: 'Internal Server Error' });
    }
  }

  static async getTaskById(req, res) {
    try {
      const { id } = req.params;
      const task = await TaskModel.getById(id);
      if (!task) {
        return res.status(404).json({ error: 'Task not found' });
      }
      return res.status(200).json(task);
    } catch (error) {
      console.error('Error fetching task by ID:', error);
      return res.status(500).json({ error: 'Internal Server Error' });
    }
  }

  static async createTask(req, res) {
    try {
      const { title, description, status, priority, progress, due_date } = req.body;

      const allowedStatuses = ['Pending', 'In Progress', 'Completed'];
      if (status && !allowedStatuses.includes(status)) {
        return res.status(400).json({ error: 'Invalid status value' });
      }

      // Validation
      if (!title || !title.trim()) {
        return res.status(400).json({ error: 'Title is required' });
      }
      if (!description || description.trim().length < 20) {
        return res.status(400).json({ error: 'Description must be at least 20 characters long' });
      }
      if (!due_date) {
        return res.status(400).json({ error: 'Due date is required' });
      }

      // Verify date is not in the past
      const todayStr = getLocalTodayString();
      if (due_date < todayStr) {
        return res.status(400).json({ error: 'Due date cannot be in the past' });
      }

      // Verify progress is correct
      const progInt = parseInt(progress, 10);
      if (isNaN(progInt) || progInt < 0 || progInt > 100) {
        return res.status(400).json({ error: 'Progress must be a number between 0 and 100' });
      }

      // Align status and progress
      let finalStatus = status || 'Pending';
      let finalProgress = progInt;

      if (finalStatus === 'Completed') {
        finalProgress = 100;
      } else if (finalProgress === 100) {
        finalStatus = 'Completed';
      }

      const newTaskId = await TaskModel.create({
        title: title.trim(),
        description: description.trim(),
        status: finalStatus,
        priority: priority || 'Medium',
        progress: finalProgress,
        due_date
      });

      const newTask = await TaskModel.getById(newTaskId);
      return res.status(201).json(newTask);
    } catch (error) {
      console.error('Error creating task:', error);
      return res.status(500).json({ error: 'Internal Server Error' });
    }
  }

  static async updateTask(req, res) {
    try {
      const { id } = req.params;
      const { title, description, status, priority, progress, due_date } = req.body;

      const allowedStatuses = ['Pending', 'In Progress', 'Completed'];
      if (status && !allowedStatuses.includes(status)) {
        return res.status(400).json({ error: 'Invalid status value' });
      }

      const existingTask = await TaskModel.getById(id);
      if (!existingTask) {
        return res.status(404).json({ error: 'Task not found' });
      }

      // Validation
      if (title !== undefined && (!title || !title.trim())) {
        return res.status(400).json({ error: 'Title cannot be empty' });
      }
      if (description !== undefined && description.trim().length < 20) {
        return res.status(400).json({ error: 'Description must be at least 20 characters long' });
      }
      if (due_date !== undefined && !due_date) {
        return res.status(400).json({ error: 'Due date cannot be empty' });
      }

      // Only check if it's in the past if the due date is being changed
      if (due_date !== undefined && due_date !== existingTask.due_date) {
        const todayStr = getLocalTodayString();
        if (due_date < todayStr) {
          return res.status(400).json({ error: 'Due date cannot be in the past' });
        }
      }

      let finalProgress = progress !== undefined ? parseInt(progress, 10) : existingTask.progress;
      if (isNaN(finalProgress) || finalProgress < 0 || finalProgress > 100) {
        return res.status(400).json({ error: 'Progress must be a number between 0 and 100' });
      }

      let finalStatus = status !== undefined ? status : existingTask.status;

      // Align status and progress
      if (status !== undefined && status === 'Completed' && existingTask.status !== 'Completed') {
        finalProgress = 100;
      } else if (progress !== undefined && finalProgress === 100 && existingTask.progress !== 100) {
        finalStatus = 'Completed';
      } else if (status !== undefined && status !== 'Completed' && finalProgress === 100) {
        // If they set status back to Pending/In Progress but progress was 100%, reset progress to 90% or keep, let's reset to 90%
        finalProgress = 90;
      } else if (progress !== undefined && finalProgress < 100 && finalStatus === 'Completed') {
        // If they reduced progress below 100 but status was Completed, change status to In Progress
        finalStatus = 'In Progress';
      }

      const updated = await TaskModel.update(id, {
        title: title !== undefined ? title.trim() : existingTask.title,
        description: description !== undefined ? description.trim() : existingTask.description,
        status: finalStatus,
        priority: priority !== undefined ? priority : existingTask.priority,
        progress: finalProgress,
        due_date: due_date !== undefined ? due_date : existingTask.due_date
      });

      if (!updated) {
        return res.status(500).json({ error: 'Failed to update task' });
      }

      const updatedTask = await TaskModel.getById(id);
      return res.status(200).json(updatedTask);
    } catch (error) {
      console.error('Error updating task:', error);
      return res.status(500).json({ error: 'Internal Server Error' });
    }
  }

  static async deleteTask(req, res) {
    try {
      const { id } = req.params;
      const deleted = await TaskModel.delete(id);
      if (!deleted) {
        return res.status(404).json({ error: 'Task not found' });
      }
      return res.status(200).json({ message: 'Task deleted successfully' });
    } catch (error) {
      console.error('Error deleting task:', error);
      return res.status(500).json({ error: 'Internal Server Error' });
    }
  }
}

module.exports = TaskController;

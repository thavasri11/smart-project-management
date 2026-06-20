const TaskModel = require('../models/taskModel');

function getLocalTodayString() {
  const date = new Date();
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().split('T')[0];
}

class StatsController {
  static async getDashboardStats(req, res) {
    try {
      const tasks = await TaskModel.getAll();
      const todayStr = getLocalTodayString();

      const totalTasks = tasks.length;
      let completedTasks = 0;
      let overdueTasks = 0;

      const statusDistribution = {
        Pending: 0,
        'In Progress': 0,
        Completed: 0
      };

      const priorityDistribution = {
        Low: 0,
        Medium: 0,
        High: 0
      };

      const progressOverview = {
        '0-25%': 0,
        '26-50%': 0,
        '51-75%': 0,
        '76-100%': 0
      };

      let totalProgress = 0;

      tasks.forEach(task => {
        // Status Counts
        if (statusDistribution[task.status] !== undefined) {
          statusDistribution[task.status]++;
        }

        // Priority Counts
        if (priorityDistribution[task.priority] !== undefined) {
          priorityDistribution[task.priority]++;
        }

        // Completed
        if (task.status === 'Completed') {
          completedTasks++;
        }

        // Overdue check (open task past due date)
        if (task.status !== 'Completed' && task.due_date < todayStr) {
          overdueTasks++;
        }

        // Progress Overview
        const prog = task.progress;
        totalProgress += prog;
        if (prog <= 25) {
          progressOverview['0-25%']++;
        } else if (prog <= 50) {
          progressOverview['26-50%']++;
        } else if (prog <= 75) {
          progressOverview['51-75%']++;
        } else {
          progressOverview['76-100%']++;
        }
      });

      // Health Score Calculation
      // Formula: Average Progress - Percentage of Overdue Tasks
      let healthScore = 100;
      let healthLabel = 'Healthy';
      let healthClass = 'success';

      if (totalTasks > 0) {
        const avgProgress = totalProgress / totalTasks;
        const overduePercentage = (overdueTasks / totalTasks) * 100;
        healthScore = Math.max(0, Math.round(avgProgress - overduePercentage));

        if (healthScore >= 75) {
          healthLabel = 'Healthy';
          healthClass = 'success';
        } else if (healthScore >= 40) {
          healthLabel = 'Attention Needed';
          healthClass = 'warning';
        } else {
          healthLabel = 'Critical';
          healthClass = 'danger';
        }
      }

      return res.status(200).json({
        totalTasks,
        cards: {
          total: totalTasks,
          pending: statusDistribution['Pending'] + statusDistribution['In Progress'],
          completed: completedTasks,
          overdue: overdueTasks
        },
        health: {
          score: healthScore,
          label: healthLabel,
          className: healthClass
        },
        distributions: {
          status: statusDistribution,
          priority: priorityDistribution,
          progress: progressOverview
        }
      });
    } catch (error) {
      console.error('Error fetching dashboard statistics:', error);
      return res.status(500).json({ error: 'Internal Server Error' });
    }
  }
}

module.exports = StatsController;

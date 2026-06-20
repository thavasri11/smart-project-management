const db = require('../config/db');

class TaskModel {
  static async getAll({ search, status, priority, sortBy } = {}) {
    let sql = `
      SELECT 
        id, 
        title, 
        description, 
        status, 
        priority, 
        progress, 
        DATE_FORMAT(due_date, '%Y-%m-%d') AS due_date, 
        DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') AS created_at 
      FROM tasks 
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      sql += ` AND (title LIKE ? OR description LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`);
    }

    if (status) {
      sql += ` AND status = ?`;
      params.push(status);
    }

    if (priority) {
      sql += ` AND priority = ?`;
      params.push(priority);
    }

    if (sortBy) {
      if (sortBy === 'newest') {
        sql += ` ORDER BY created_at DESC`;
      } else if (sortBy === 'oldest') {
        sql += ` ORDER BY created_at ASC`;
      } else if (sortBy === 'priority') {
        sql += ` ORDER BY CASE priority 
          WHEN 'High' THEN 1 
          WHEN 'Medium' THEN 2 
          WHEN 'Low' THEN 3 
          ELSE 4 
        END ASC, created_at DESC`;
      } else {
        sql += ` ORDER BY created_at DESC`;
      }
    } else {
      sql += ` ORDER BY created_at DESC`;
    }

    return await db.query(sql, params);
  }

  static async getById(id) {
    const sql = `
      SELECT 
        id, 
        title, 
        description, 
        status, 
        priority, 
        progress, 
        DATE_FORMAT(due_date, '%Y-%m-%d') AS due_date, 
        DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') AS created_at 
      FROM tasks 
      WHERE id = ?
    `;
    const rows = await db.query(sql, [id]);
    return rows[0] || null;
  }

  static async create(taskData) {
    const { title, description, status, priority, progress, due_date } = taskData;
    const sql = `
      INSERT INTO tasks (title, description, status, priority, progress, due_date)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const result = await db.query(sql, [
      title,
      description,
      status || 'Pending',
      priority || 'Medium',
      progress || 0,
      due_date
    ]);
    return result.insertId;
  }

  static async update(id, taskData) {
    const { title, description, status, priority, progress, due_date } = taskData;
    const sql = `
      UPDATE tasks 
      SET title = ?, description = ?, status = ?, priority = ?, progress = ?, due_date = ?
      WHERE id = ?
    `;
    const result = await db.query(sql, [
      title,
      description,
      status,
      priority,
      progress,
      due_date,
      id
    ]);
    return result.affectedRows > 0;
  }

  static async delete(id) {
    const sql = `DELETE FROM tasks WHERE id = ?`;
    const result = await db.query(sql, [id]);
    return result.affectedRows > 0;
  }
}

module.exports = TaskModel;

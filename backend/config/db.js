const mysql = require('mysql2/promise');
require('dotenv').config();

const dbHost = process.env.DB_HOST || 'localhost';
const dbUser = process.env.DB_USER || 'root';
const dbPassword = process.env.DB_PASSWORD || '';
const dbName = process.env.DB_NAME || 'smart_project_manager';

const connectionConfig = {
  host: dbHost,
  user: dbUser,
  password: dbPassword
};

let pool = null;

async function initializeDatabase() {
  try {
    // Step 1: Connect to MySQL without specifying a database to create the database if not present
    const connection = await mysql.createConnection(connectionConfig);
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
    await connection.end();
    console.log(`Database "${dbName}" verified/created successfully.`);

    // Step 2: Establish the connection pool
    pool = mysql.createPool({
      host: dbHost,
      user: dbUser,
      password: dbPassword,
      database: dbName,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    // Step 3: Verify or create table
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS tasks (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        status ENUM('Pending', 'In Progress', 'Completed') DEFAULT 'Pending',
        priority ENUM('Low', 'Medium', 'High') DEFAULT 'Medium',
        progress INT DEFAULT 0,
        due_date DATE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;
    await pool.query(createTableQuery);
    console.log('Table "tasks" verified/created successfully.');
  } catch (error) {
    console.error('Database connection / initialization failed:', error);
    throw error;
  }
}

// Wrapper for executing queries
async function query(sql, params) {
  if (!pool) {
    throw new Error('Database pool not initialized. Run initializeDatabase first.');
  }
  const [results] = await pool.query(sql, params);
  return results;
}

module.exports = {
  initializeDatabase,
  query
};

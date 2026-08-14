const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
dotenv.config();

let pool = null;
let isTiDBConnected = false;

// In-memory persistent fallback store if TiDB / MySQL is not locally running
const memoryStore = {
  users: [
    {
      id: 1,
      name: 'Demo User',
      email: 'demo@example.com',
      password: '$2a$10$kT52heKc14XRT78yemYdoO7zLhDBFLKOeTKoyw4ch/bZxjCPFG4ny', // Password: password123
      created_at: new Date()
    }
  ],
  tasks: [
    {
      id: 1,
      user_id: 1,
      title: 'Architect Scalable Database Schemas',
      description: 'Design normalized tables, define foreign key relations, and configure indexing for high-concurrency read/write queries.',
      status: 'in_progress',
      priority: 'high',
      due_date: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
      created_at: new Date()
    },
    {
      id: 2,
      user_id: 1,
      title: 'Implement JWT Authentication & Access Control',
      description: 'Secure API endpoints with bcrypt password hashing, token validation middleware, and role-based permissions.',
      status: 'todo',
      priority: 'urgent',
      due_date: new Date(Date.now() + 86400000 * 4).toISOString().split('T')[0],
      created_at: new Date()
    },
    {
      id: 3,
      user_id: 1,
      title: 'Build Interactive Kanban Board & Analytics',
      description: 'Develop responsive drag-and-drop workflow columns, real-time state synchronization, and metric aggregations.',
      status: 'completed',
      priority: 'medium',
      due_date: new Date(Date.now() + 86400000 * 1).toISOString().split('T')[0],
      created_at: new Date()
    }
  ],
  nextUserId: 2,
  nextTaskId: 4
};

async function initDB() {
  try {
    const config = {
      host: process.env.TIDB_HOST || '127.0.0.1',
      port: Number(process.env.TIDB_PORT) || 4000,
      user: process.env.TIDB_USER || 'root',
      password: process.env.TIDB_PASSWORD || '',
      database: process.env.TIDB_DATABASE || 'task_management_db',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      connectTimeout: 15000
    };

    if (process.env.TIDB_SSL === 'true') {
      config.ssl = {
        minVersion: 'TLSv1.2',
        rejectUnauthorized: true
      };
    }

    // Try connecting to TiDB / MySQL
    console.log(`📡 Connecting to TiDB at ${config.host}:${config.port}...`);
    
    // First, connect without database to create it if it doesn't exist
    const rootConnConfig = { ...config };
    delete rootConnConfig.database;
    
    try {
      const tempConn = await mysql.createConnection(rootConnConfig);
      await tempConn.query(`CREATE DATABASE IF NOT EXISTS \`${config.database}\`;`);
      await tempConn.end();
    } catch (e) {
      // If user lacks permission to create db, continue to direct db connection
    }

    pool = mysql.createPool(config);

    // Test connection
    const testConn = await pool.getConnection();
    console.log('✅ Successfully connected to TiDB database cluster!');
    testConn.release();

    // Initialize tables
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(191) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS tasks (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        status ENUM('todo', 'in_progress', 'in_review', 'completed') DEFAULT 'todo',
        priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium',
        due_date DATE NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `);

    // Seed demo user and tasks in TiDB if empty
    const [existingUsers] = await pool.query('SELECT COUNT(*) as count FROM users');
    if (existingUsers[0] && existingUsers[0].count === 0) {
      const demoHash = '$2a$10$kT52heKc14XRT78yemYdoO7zLhDBFLKOeTKoyw4ch/bZxjCPFG4ny';
      const [userRes] = await pool.execute(
        'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
        ['Demo User', 'demo@example.com', demoHash]
      );
      await pool.execute(
        'INSERT INTO tasks (user_id, title, description, status, priority, due_date) VALUES (?, ?, ?, ?, ?, ?)',
        [userRes.insertId, 'Architect Scalable Database Schemas', 'Design normalized tables, define foreign key relations, and configure indexing for high-concurrency queries.', 'in_progress', 'high', new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0]]
      );
    }

    isTiDBConnected = true;
  } catch (error) {
    console.warn(`⚠️ TiDB connection notice: ${error.message}`);
    console.log('🔄 Running in resilient mode with built-in memory storage fallback. Plug in live TiDB credentials in backend/.env anytime to sync with TiDB!');
    isTiDBConnected = false;
  }
}

// Database helper functions with transparent TiDB / memory fallback
const db = {
  isTiDB: () => isTiDBConnected,
  
  async query(sql, params = []) {
    if (isTiDBConnected && pool) {
      const [results] = await pool.execute(sql, params);
      return results;
    }
    return null;
  },

  // User Operations
  users: {
    async findByEmail(email) {
      if (isTiDBConnected && pool) {
        const [rows] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
        return rows[0] || null;
      }
      return memoryStore.users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
    },

    async findById(id) {
      if (isTiDBConnected && pool) {
        const [rows] = await pool.execute('SELECT id, name, email, created_at FROM users WHERE id = ?', [id]);
        return rows[0] || null;
      }
      const user = memoryStore.users.find(u => u.id === Number(id));
      if (!user) return null;
      const { password, ...safeUser } = user;
      return safeUser;
    },

    async create({ name, email, password }) {
      if (isTiDBConnected && pool) {
        const [res] = await pool.execute(
          'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
          [name, email, password]
        );
        return { id: res.insertId, name, email };
      }
      const newUser = {
        id: memoryStore.nextUserId++,
        name,
        email,
        password,
        created_at: new Date()
      };
      memoryStore.users.push(newUser);
      return { id: newUser.id, name: newUser.email, email: newUser.email };
    }
  },

  // Task Operations
  tasks: {
    async getAll(userId, filters = {}) {
      if (isTiDBConnected && pool) {
        let query = 'SELECT * FROM tasks WHERE user_id = ?';
        const params = [userId];

        if (filters.status && filters.status !== 'all') {
          query += ' AND status = ?';
          params.push(filters.status);
        }
        if (filters.priority && filters.priority !== 'all') {
          query += ' AND priority = ?';
          params.push(filters.priority);
        }
        if (filters.search) {
          query += ' AND (title LIKE ? OR description LIKE ?)';
          const term = `%${filters.search}%`;
          params.push(term, term);
        }

        query += ' ORDER BY created_at DESC';
        const [rows] = await pool.execute(query, params);
        return rows;
      }

      // Memory store filtering
      return memoryStore.tasks
        .filter(t => {
          if (t.user_id !== Number(userId)) return false;
          if (filters.status && filters.status !== 'all' && t.status !== filters.status) return false;
          if (filters.priority && filters.priority !== 'all' && t.priority !== filters.priority) return false;
          if (filters.search) {
            const term = filters.search.toLowerCase();
            const matchTitle = t.title.toLowerCase().includes(term);
            const matchDesc = (t.description || '').toLowerCase().includes(term);
            if (!matchTitle && !matchDesc) return false;
          }
          return true;
        })
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    },

    async getById(id, userId) {
      if (isTiDBConnected && pool) {
        const [rows] = await pool.execute('SELECT * FROM tasks WHERE id = ? AND user_id = ?', [id, userId]);
        return rows[0] || null;
      }
      return memoryStore.tasks.find(t => t.id === Number(id) && t.user_id === Number(userId)) || null;
    },

    async create({ userId, title, description, status = 'todo', priority = 'medium', due_date = null }) {
      if (isTiDBConnected && pool) {
        const [res] = await pool.execute(
          'INSERT INTO tasks (user_id, title, description, status, priority, due_date) VALUES (?, ?, ?, ?, ?, ?)',
          [userId, title, description, status, priority, due_date]
        );
        const [newTask] = await pool.execute('SELECT * FROM tasks WHERE id = ?', [res.insertId]);
        return newTask[0];
      }

      const newTask = {
        id: memoryStore.nextTaskId++,
        user_id: Number(userId),
        title,
        description: description || '',
        status,
        priority,
        due_date: due_date || null,
        created_at: new Date()
      };
      memoryStore.tasks.push(newTask);
      return newTask;
    },

    async update(id, userId, updates) {
      if (isTiDBConnected && pool) {
        const fields = [];
        const params = [];
        
        if (updates.title !== undefined) { fields.push('title = ?'); params.push(updates.title); }
        if (updates.description !== undefined) { fields.push('description = ?'); params.push(updates.description); }
        if (updates.status !== undefined) { fields.push('status = ?'); params.push(updates.status); }
        if (updates.priority !== undefined) { fields.push('priority = ?'); params.push(updates.priority); }
        if (updates.due_date !== undefined) { fields.push('due_date = ?'); params.push(updates.due_date); }

        if (fields.length === 0) return this.getById(id, userId);

        params.push(id, userId);
        await pool.execute(
          `UPDATE tasks SET ${fields.join(', ')} WHERE id = ? AND user_id = ?`,
          params
        );
        return this.getById(id, userId);
      }

      const task = memoryStore.tasks.find(t => t.id === Number(id) && t.user_id === Number(userId));
      if (!task) return null;

      if (updates.title !== undefined) task.title = updates.title;
      if (updates.description !== undefined) task.description = updates.description;
      if (updates.status !== undefined) task.status = updates.status;
      if (updates.priority !== undefined) task.priority = updates.priority;
      if (updates.due_date !== undefined) task.due_date = updates.due_date;

      return { ...task };
    },

    async delete(id, userId) {
      if (isTiDBConnected && pool) {
        const [res] = await pool.execute('DELETE FROM tasks WHERE id = ? AND user_id = ?', [id, userId]);
        return res.affectedRows > 0;
      }

      const index = memoryStore.tasks.findIndex(t => t.id === Number(id) && t.user_id === Number(userId));
      if (index === -1) return false;
      memoryStore.tasks.splice(index, 1);
      return true;
    }
  }
};

module.exports = { initDB, db };

const { getPool } = require('../../infrastructure/database/postgres');

class UserRepository {
  async create(user) {
    const pool = getPool();
    const result = await pool.query(
      `INSERT INTO users (id, email, password, name, role, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [user.id, user.email, user.password, user.name, user.role, user.createdAt, user.updatedAt]
    );
    return this.mapRow(result.rows[0]);
  }

  async findById(id) {
    const pool = getPool();
    const result = await pool.query(
      'SELECT * FROM users WHERE id = $1 AND deleted_at IS NULL',
      [id]
    );
    return result.rows[0] ? this.mapRow(result.rows[0]) : null;
  }

  async findByEmail(email) {
    const pool = getPool();
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1 AND deleted_at IS NULL',
      [email]
    );
    return result.rows[0] ? this.mapRow(result.rows[0]) : null;
  }

  async update(id, updates) {
    const pool = getPool();
    const fields = [];
    const values = [];
    let paramCount = 1;

    Object.entries(updates).forEach(([key, value]) => {
      fields.push(`${key} = $${paramCount++}`);
      values.push(value);
    });

    const result = await pool.query(
      `UPDATE users SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
       WHERE id = $${paramCount} RETURNING *`,
      [...values, id]
    );

    return result.rows[0] ? this.mapRow(result.rows[0]) : null;
  }

  mapRow(row) {
    return {
      id: row.id,
      email: row.email,
      password: row.password,
      name: row.name,
      role: row.role,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }
}

module.exports = new UserRepository();
const { getPool } = require('../../infrastructure/database/postgres');

class JobRepository {
  async create(job) {
    const pool = getPool();
    const result = await pool.query(
      `INSERT INTO jobs (id, type, status, payload, user_id, project_id, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [job.id, job.type, job.status, JSON.stringify(job.payload), job.userId, job.projectId, job.createdAt]
    );
    return this.mapRow(result.rows[0]);
  }

  async findById(id) {
    const pool = getPool();
    const result = await pool.query('SELECT * FROM jobs WHERE id = $1', [id]);
    return result.rows[0] ? this.mapRow(result.rows[0]) : null;
  }

  async update(id, updates) {
    const pool = getPool();
    const fields = [];
    const values = [];
    let paramCount = 1;

    Object.entries(updates).forEach(([key, value]) => {
      const dbKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
      fields.push(`${dbKey} = $${paramCount++}`);
      values.push(['payload', 'result'].includes(key) ? JSON.stringify(value) : value);
    });

    const result = await pool.query(
      `UPDATE jobs SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      [...values, id]
    );

    return result.rows[0] ? this.mapRow(result.rows[0]) : null;
  }

  mapRow(row) {
    return {
      id: row.id,
      type: row.type,
      status: row.status,
      payload: typeof row.payload === 'string' ? JSON.parse(row.payload) : row.payload,
      result: row.result ? (typeof row.result === 'string' ? JSON.parse(row.result) : row.result) : null,
      userId: row.user_id,
      projectId: row.project_id,
      retryCount: row.retry_count,
      lastError: row.last_error,
      createdAt: row.created_at,
      startedAt: row.started_at,
      completedAt: row.completed_at,
      failedAt: row.failed_at
    };
  }
}

module.exports = new JobRepository();
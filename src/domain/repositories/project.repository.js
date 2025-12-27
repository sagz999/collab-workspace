const { getPool } = require('../../infrastructure/database/postgres');

class ProjectRepository {
  async create(project) {
    const pool = getPool();
    
    const result = await pool.query(
      `INSERT INTO projects (id, name, description, owner_id, settings, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        project.id,
        project.name,
        project.description,
        project.ownerId,
        JSON.stringify(project.settings),
        project.createdAt,
        project.updatedAt
      ]
    );

    return this.mapRow(result.rows[0]);
  }

  async findById(id) {
    const pool = getPool();
    
    const result = await pool.query(
      'SELECT * FROM projects WHERE id = $1 AND deleted_at IS NULL',
      [id]
    );

    return result.rows[0] ? this.mapRow(result.rows[0]) : null;
  }

  async findByUserId(userId) {
    const pool = getPool();
    
    const result = await pool.query(
      `SELECT p.*, pm.role as user_role
       FROM projects p
       INNER JOIN project_members pm ON p.id = pm.project_id
       WHERE pm.user_id = $1 AND p.deleted_at IS NULL
       ORDER BY p.updated_at DESC`,
      [userId]
    );

    return result.rows.map(row => this.mapRow(row));
  }

  async update(id, updates) {
    const pool = getPool();
    
    const fields = [];
    const values = [];
    let paramCount = 1;

    Object.entries(updates).forEach(([key, value]) => {
      const dbKey = this.toSnakeCase(key);
      fields.push(`${dbKey} = $${paramCount++}`);
      values.push(key === 'settings' ? JSON.stringify(value) : value);
    });

    const result = await pool.query(
      `UPDATE projects 
       SET ${fields.join(', ')}
       WHERE id = $${paramCount} AND deleted_at IS NULL
       RETURNING *`,
      [...values, id]
    );

    return result.rows[0] ? this.mapRow(result.rows[0]) : null;
  }

  async delete(id) {
    const pool = getPool();
    
    // Soft delete
    await pool.query(
      'UPDATE projects SET deleted_at = $1 WHERE id = $2',
      [new Date(), id]
    );
  }

  async addMember(projectId, member) {
    const pool = getPool();
    
    await pool.query(
      `INSERT INTO project_members (project_id, user_id, role, invited_by, joined_at)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (project_id, user_id) DO NOTHING`,
      [
        projectId,
        member.userId,
        member.role,
        member.invitedBy || null,
        member.joinedAt
      ]
    );
  }

  async getProjectMember(projectId, userId) {
    const pool = getPool();
    
    const result = await pool.query(
      'SELECT * FROM project_members WHERE project_id = $1 AND user_id = $2',
      [projectId, userId]
    );

    return result.rows[0] || null;
  }

  async getProjectMembers(projectId) {
    const pool = getPool();
    
    const result = await pool.query(
      `SELECT pm.*, u.email, u.name
       FROM project_members pm
       INNER JOIN users u ON pm.user_id = u.id
       WHERE pm.project_id = $1
       ORDER BY pm.joined_at ASC`,
      [projectId]
    );

    return result.rows.map(row => ({
      userId: row.user_id,
      email: row.email,
      name: row.name,
      role: row.role,
      joinedAt: row.joined_at,
      invitedBy: row.invited_by
    }));
  }

  async updateMemberRole(projectId, userId, role) {
    const pool = getPool();
    
    await pool.query(
      'UPDATE project_members SET role = $1 WHERE project_id = $2 AND user_id = $3',
      [role, projectId, userId]
    );
  }

  async removeMember(projectId, userId) {
    const pool = getPool();
    
    await pool.query(
      'DELETE FROM project_members WHERE project_id = $1 AND user_id = $2',
      [projectId, userId]
    );
  }

  mapRow(row) {
    if (!row) return null;

    return {
      id: row.id,
      name: row.name,
      description: row.description,
      ownerId: row.owner_id,
      settings: typeof row.settings === 'string' ? JSON.parse(row.settings) : row.settings,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      deletedAt: row.deleted_at,
      userRole: row.user_role
    };
  }

  toSnakeCase(str) {
    return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
  }
}

module.exports = new ProjectRepository();
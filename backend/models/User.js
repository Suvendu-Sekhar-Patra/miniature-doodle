const { dbGet, dbRun } = require('../database');

class User {
  static async create(email, hashedPassword, organizationId, role) {
    return await dbRun(
      'INSERT INTO users (email, password, organization_id, role) VALUES ($1, $2, $3, $4) RETURNING id',
      [email, hashedPassword, organizationId, role]
    );
  }

  static async findByEmail(email) {
    return await dbGet('SELECT * FROM users WHERE email = $1', [email]);
  }
}

module.exports = User;

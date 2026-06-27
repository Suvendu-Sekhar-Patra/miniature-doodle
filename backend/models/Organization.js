const { dbGet, dbAll, dbRun } = require('../database');

class Organization {
  static async create(name) {
    return await dbRun('INSERT INTO organizations (name) VALUES ($1) RETURNING id', [name]);
  }

  static async findAll() {
    return await dbAll('SELECT * FROM organizations ORDER BY created_at DESC');
  }

  static async findAllPublic() {
    return await dbAll('SELECT id, name FROM organizations ORDER BY name ASC');
  }

  static async findById(id) {
    return await dbGet('SELECT * FROM organizations WHERE id = $1', [id]);
  }

  static async findByName(name) {
    return await dbGet('SELECT id FROM organizations WHERE name = $1', [name]);
  }
}

module.exports = Organization;

const { dbGet, dbAll, dbRun } = require('../database');

class FeatureFlag {
  static async create(organizationId, featureKey, enabled) {
    return await dbRun(
      'INSERT INTO feature_flags (organization_id, feature_key, enabled) VALUES ($1, $2, $3) RETURNING id',
      [organizationId, featureKey, enabled]
    );
  }

  static async findByOrganizationId(organizationId) {
    return await dbAll(
      'SELECT * FROM feature_flags WHERE organization_id = $1 ORDER BY created_at DESC', 
      [organizationId]
    );
  }

  static async findByOrganizationAndKey(organizationId, featureKey) {
    return await dbGet(
      'SELECT enabled FROM feature_flags WHERE organization_id = $1 AND feature_key = $2', 
      [organizationId, featureKey]
    );
  }

  static async update(id, organizationId, enabled) {
    return await dbRun(
      'UPDATE feature_flags SET enabled = $1 WHERE id = $2 AND organization_id = $3',
      [enabled, id, organizationId]
    );
  }

  static async delete(id, organizationId) {
    return await dbRun(
      'DELETE FROM feature_flags WHERE id = $1 AND organization_id = $2',
      [id, organizationId]
    );
  }
}

module.exports = FeatureFlag;

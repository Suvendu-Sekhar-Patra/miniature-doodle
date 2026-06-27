const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class FeatureFlag {
  static async create(organizationId, featureKey, enabled) {
    const flag = await prisma.featureFlag.create({
      data: {
        organizationId: parseInt(organizationId),
        featureKey,
        enabled
      }
    });
    return { lastID: flag.id };
  }

  static async findByOrganizationId(organizationId) {
    return await prisma.featureFlag.findMany({
      where: { organizationId: parseInt(organizationId) },
      orderBy: { createdAt: 'desc' }
    });
  }

  static async findByOrganizationAndKey(organizationId, featureKey) {
    return await prisma.featureFlag.findUnique({
      where: {
        organizationId_featureKey: {
          organizationId: parseInt(organizationId),
          featureKey
        }
      }
    });
  }

  static async update(id, organizationId, enabled) {
    try {
      const result = await prisma.featureFlag.updateMany({
        where: {
          id: parseInt(id),
          organizationId: parseInt(organizationId)
        },
        data: { enabled }
      });
      return { changes: result.count };
    } catch (err) {
      throw err;
    }
  }

  static async delete(id, organizationId) {
    try {
      const result = await prisma.featureFlag.deleteMany({
        where: {
          id: parseInt(id),
          organizationId: parseInt(organizationId)
        }
      });
      return { changes: result.count };
    } catch (err) {
      throw err;
    }
  }
}

module.exports = FeatureFlag;

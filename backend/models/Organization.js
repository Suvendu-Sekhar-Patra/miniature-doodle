const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class Organization {
  static async create(name) {
    // Return object matches previous SQL interface { lastID } for compatibility
    const org = await prisma.organization.create({
      data: { name }
    });
    return { lastID: org.id };
  }

  static async findAll() {
    return await prisma.organization.findMany({
      orderBy: { createdAt: 'desc' }
    });
  }

  static async findAllPublic() {
    return await prisma.organization.findMany({
      select: { id: true, name: true },
      orderBy: { name: 'asc' }
    });
  }

  static async findById(id) {
    return await prisma.organization.findUnique({
      where: { id: parseInt(id) }
    });
  }

  static async findByName(name) {
    return await prisma.organization.findUnique({
      where: { name }
    });
  }
}

module.exports = Organization;

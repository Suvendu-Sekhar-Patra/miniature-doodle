const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class User {
  static async create(email, hashedPassword, organizationId, role) {
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        organizationId: parseInt(organizationId),
        role
      }
    });
    return { lastID: user.id };
  }

  static async findByEmail(email) {
    return await prisma.user.findUnique({
      where: { email }
    });
  }
}

module.exports = User;

import { randomUUID } from "node:crypto";
import { prisma } from "../src/db.js";

const createdIds = [];

export async function createTestUser() {
  const user = await prisma.user.create({
    data: {
      name: "Sam Sample",
      email: `test-${randomUUID()}@example.com`,
      passwordHash: "not-a-real-hash",
    },
  });
  createdIds.push(user.id);
  return user;
}

// Deletes only the users that this test file created, with everything they own
export async function deleteTestUsers() {
  await prisma.user.deleteMany({ where: { id: { in: createdIds } } });
  await prisma.$disconnect();
}

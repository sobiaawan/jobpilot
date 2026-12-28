import { randomUUID } from "node:crypto";
import { prisma } from "../src/db.js";
import { createToken } from "../src/lib/token.js";

const createdIds = [];

// Also deletes this account at the end. For accounts that a test creates in another way.
export const deleteAfterTests = (id) => createdIds.push(id);

// "extraData" can hold more fields, such as a resume that is created together with the user
export async function createTestUser(extraData = {}) {
  const user = await prisma.user.create({
    data: {
      name: "Sam Sample",
      email: `test-${randomUUID()}@example.com`,
      passwordHash: "not-a-real-hash",
      ...extraData,
    },
  });
  deleteAfterTests(user.id);
  return user;
}

export async function createLoggedInUser(extraData) {
  const { id } = await createTestUser(extraData);
  return { id, token: createToken(id) };
}

// Deletes only the users that this test file created, with everything they own
export async function deleteTestUsers() {
  await prisma.user.deleteMany({ where: { id: { in: createdIds } } });
  await prisma.$disconnect();
}

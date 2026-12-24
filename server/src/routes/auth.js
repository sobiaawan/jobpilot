import bcrypt from "bcryptjs";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db.js";
import { createToken } from "../lib/token.js";
import { requireAuth } from "../middleware/requireAuth.js";

const HASH_ROUNDS = 12;
const MAX_PASSWORD_BYTES = 72; // bcrypt ignores anything after 72 bytes
const UNIQUE_ERROR_CODE = "P2002"; // Prisma: this value already exists

const emailSchema = z
  .string("Email is required")
  .trim()
  .toLowerCase()
  .pipe(z.email("Enter a valid email address"));

const registerSchema = z.object({
  name: z
    .string("Name is required")
    .trim()
    .min(1, "Name is required")
    .max(100, "Name is too long"),
  email: emailSchema,
  password: z
    .string("Password is required")
    .min(8, "Password must be at least 8 characters")
    .refine(
      (password) => Buffer.byteLength(password) <= MAX_PASSWORD_BYTES,
      "Password is too long",
    ),
});

const loginSchema = z.object({
  email: emailSchema,
  password: z.string("Password is required").min(1, "Password is required"),
});

// Check the request body. Sends a 400 error and returns null if it is not valid.
function parseBody(schema, req, res) {
  const result = schema.safeParse(req.body ?? {});
  if (result.success) return result.data;

  res.status(400).json({ error: result.error.issues[0].message });
  return null;
}

// Choose what is safe to send. The password hash must never leave the server.
function createAuthResponse(user) {
  return {
    token: createToken(user.id),
    user: { id: user.id, name: user.name, email: user.email },
  };
}

async function register(req, res) {
  const input = parseBody(registerSchema, req, res);
  if (!input) return;

  const { name, email, password } = input;
  const passwordHash = await bcrypt.hash(password, HASH_ROUNDS);

  try {
    const user = await prisma.user.create({
      data: { name, email, passwordHash },
    });
    res.status(201).json(createAuthResponse(user));
  } catch (error) {
    if (error.code !== UNIQUE_ERROR_CODE) throw error;
    res.status(409).json({ error: "An account with this email already exists" });
  }
}

async function login(req, res) {
  const input = parseBody(loginSchema, req, res);
  if (!input) return;

  const user = await prisma.user.findUnique({ where: { email: input.email } });
  const isCorrect =
    user && (await bcrypt.compare(input.password, user.passwordHash));

  // Same message for both cases, so nobody can find out which emails exist
  if (!isCorrect) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  res.json(createAuthResponse(user));
}

function getCurrentUser(req, res) {
  res.json({ user: req.user });
}

export const authRouter = Router();

authRouter.post("/register", register);
authRouter.post("/login", login);
authRouter.get("/me", requireAuth, getCurrentUser);

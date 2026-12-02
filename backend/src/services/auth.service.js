import { randomBytes, createHash } from "node:crypto";
import prisma from "../config/database.js";
import { verifyPassword } from "../utils/password.js";

const SESSION_DURATION = 30 * 24 * 60 * 60 * 1000; // 30 days

// Hash a session token using SHA-256

export const hashSessionToken = (token) => {
  return createHash("sha256").update(token).digest("hex");
};

// Authenticate administrator and create a session
export const loginAdmin = async (email, password) => {
  const normalizedEmail = email.trim().toLowerCase();

  // Find administrator.
  const admin = await prisma.admin.findUnique({
    where: {
      email: normalizedEmail,
    },
  });

  // Reject invalid credentials.
  if (!admin) {
    throw new Error("Invalid email or password.");
  }

  // Verify password.
  const isPasswordValid = await verifyPassword(password, admin.passwordHash);

  if (!isPasswordValid) {
    throw new Error("Invalid email or password.");
  }

  // Generate a cryptographically secure session token.
  const sessionToken = randomBytes(32).toString("hex");

  // Hash the session token before storing it.
  const tokenHash = hashSessionToken(sessionToken);

  // Calculate session expiration.
  const expiresAt = new Date(Date.now() + SESSION_DURATION);

  // Create session in PostgreSQL.
  await prisma.adminSession.create({
    data: {
      adminId: admin.id,
      tokenHash,
      expiresAt,
    },
  });

  // Return safe adminstrator data and the original token.
  return {
    admin: {
      id: admin.id,
      email: admin.email,
    },
    sessionToken,
    expiresAt,
  };
};

export const logoutAdmin = async (sessionId) => {
  await prisma.adminSession.update({
    where: {
      id: sessionId,
    },
    data: {
      revokedAt: new Date(),
    },
  });

  return true;
};

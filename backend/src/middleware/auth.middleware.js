import prisma from "../config/database.js";
import { hashSessionToken } from "../services/auth.service.js";

export const authenticateAdmin = async (req, res, next) => {
  try {
    // Read the session token from the HTTP-only cookie.
    const sessionToken = req.cookies?.portfolio_session;

    if (!sessionToken) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    // Hash the token to match the value stored in postresql.
    const tokenHash = hashSessionToken(sessionToken);

    // Find a valid, active session.
    const session = await prisma.adminSession.findFirst({
      where: {
        tokenHash,
        expiresAt: {
          gt: new Date(),
        },
        revokedAt: null,
      },
      include: {
        admin: {
          select: {
            id: true,
            email: true,
          },
        },
      },
    });

    if (!session) {
      return res.status(401).json({
        success: false,
        message: "Session is invalid or expired.",
      });
    }

    // Attach authenticated administrator and session to the request.
    req.admin = session.admin;
    req.session = {
      id: session.id,
      expiresAt: session.expiresAt,
    };

    // continue to the requested route.
    next();
  } catch (error) {
    console.error("Admin authentication error.", error);

    return res.status(500).json({
      success: false,
      message: "Authentication failed. Please try again",
    });
  }
};

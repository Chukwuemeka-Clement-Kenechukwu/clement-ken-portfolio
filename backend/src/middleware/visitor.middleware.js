import { randomUUID } from "crypto";

export const identifyVisitor = (req, res, next) => {
  let visitorId = req.cookies?.visitorId;

  // Generate a new visitor ID if one doesn't exist.
  if (!visitorId) {
    visitorId = randomUUID();

    res.cookie("visitorId", visitorId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 365 * 24 * 60 * 60 * 1000,
      path: "/",
    });
  }

  req.visitorId = visitorId;

  next();
};

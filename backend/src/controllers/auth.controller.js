import { loginAdmin, logoutAdmin } from "../services/auth.service.js";

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validdate the request data
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // Authenticate administrator.
    const result = await loginAdmin(email, password);

    // Set session token in an HTTP-Only cookie.
    res.cookie("portfolio_session", result.sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60 * 1000,
      path: "/",
    });
    return res.status(200).json({
      success: true,
      message: "Login successful.",
      admin: result.admin,
      expiresAt: result.expiresAt,
    });
  } catch (error) {
    console.error("Admin login error:", error);

    if (error.message === "Invalid email or password.") {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Something went wrong. Please try again.",
    });
  }
};

export const logout = async (req, res) => {
  try {
    // Revoke the current administrator session.
    await logoutAdmin(req.session.id);

    // Clear the session cookie.
    res.clearCookie("portfolio_session", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    console.error("Admin logout error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to log out. Please try again.",
    });
  }
};

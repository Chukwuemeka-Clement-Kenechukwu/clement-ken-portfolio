import { input, password } from "@inquirer/prompts";
import prisma from "../src/config/database.js";
import { hashPassword } from "../src/utils/password.js";

const resetAdminPassword = async () => {
  try {
    const email = await input({
      message: "Enter administrator email:",
      validate: (value) => {
        const trimmedEmail = value.trim();

        if (!trimmedEmail) {
          return "Email is required.";
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
          return "Enter a valid email address.";
        }

        return true;
      },
    });

    const normalizedEmail = email.trim().toLowerCase();

    const admin = await prisma.admin.findUnique({
      where: {
        email: normalizedEmail,
      },
    });

    if (!admin) {
      console.log("No administrator account found with that email.");
      return;
    }

    const newPassword = await password({
      message: "Enter new administrator password:",
      mask: "*",
      validate: (value) => {
        if (value.length < 12) {
          return "Password must contain at least 12 characters.";
        }

        return true;
      },
    });

    const confirmPassword = await password({
      message: "Confirm new administrator password:",
      mask: "*",
    });

    if (newPassword !== confirmPassword) {
      console.log("Passwords do not match.");
      return;
    }

    const passwordHash = await hashPassword(newPassword);

    await prisma.$transaction([
      prisma.admin.update({
        where: {
          id: admin.id,
        },
        data: {
          passwordHash,
        },
      }),

      prisma.adminSession.updateMany({
        where: {
          adminId: admin.id,
          revokedAt: null,
        },
        data: {
          revokedAt: new Date(),
        },
      }),
    ]);

    console.log("\nAdministrator password reset successfully.");
    console.log("All existing administrator sessions have been revoked.");
  } catch (error) {
    console.error("Failed to reset administrator password:", error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
};

resetAdminPassword();

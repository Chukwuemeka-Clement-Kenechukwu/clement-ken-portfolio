import { input, password } from "@inquirer/prompts";
import prisma from "../src/config/database.js";
import { hashPassword } from "../src/utils/password.js";

const createAdmin = async () => {
  try {
    // Check whether an administrator already exists.
    const existingAdmin = await prisma.admin.findFirst();

    if (existingAdmin) {
      console.log("An administrator account already exists.");
      return;
    }

    // Collect administrator email.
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

    // Collect password without displaying it.
    const adminPassword = await password({
      message: "Enter administrator password:",
      mask: "*",
      validate: (value) => {
        if (value.length < 12) {
          return "Password must contain at least 12 characters.";
        }

        return true;
      },
    });

    // Confirm password.
    const confirmPassword = await password({
      message: "Confirm administrator password:",
      mask: "*",
    });

    if (adminPassword !== confirmPassword) {
      console.log("Passwords do not match.");
      return;
    }

    // hash password.
    const passwordHash = await hashPassword(adminPassword);

    // Create administrator.
    const admin = await prisma.admin.create({
      data: {
        email: email.trim().toLowerCase(),
        passwordHash,
      },
      select: {
        id: true,
        email: true,
        createdAt: true,
      },
    });

    console.log("\nAdministrator created successfully!");
    console.log(admin);
  } catch (error) {
    console.error("Failed to create administrator:", error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
};

createAdmin();

// npx tsx scripts/create-admin.js

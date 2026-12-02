import "dotenv/config";
import app from "./app.js";
import prisma from "./config/database.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await prisma.$connect();
    console.log("PostgreSQL connected successfully.");

    const server = app.listen(PORT, () => {
      console.log(`Portfolio API running on port ${PORT}`);
    });

    const shutdown = (signal) => {
      console.log(`${signal} received. Shutting down gracefully...`);

      server.close(async (error) => {
        try {
          if (error) {
            console.error("HTTP server shutdown error:", error);
          }

          await prisma.$disconnect();
          console.log("PostgreSQL disconnected successfully.");

          process.exit(error ? 1 : 0);
        } catch (shutdownError) {
          console.error("Shutdown failed:", shutdownError);
          process.exit(1);
        }
      });
    };

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));
  } catch (error) {
    console.error("Failed to start server:", error);

    await prisma.$disconnect().catch(() => {});
    process.exit(1);
  }
};

startServer();

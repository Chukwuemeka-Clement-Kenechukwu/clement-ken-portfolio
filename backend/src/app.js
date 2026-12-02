import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import authRoutes from "./routes/auth.routes.js";
import projectRoutes from "./routes/project.routes.js";
import mediaRoutes from "./routes/media.routes.js";
import projectMediaRoutes from "./routes/projectMedia.routes.js";
import caseStudyRoutes from "./routes/caseStudy.routes.js";
import articleRoutes from "./routes/article.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import journalRoutes from "./routes/journal.routes.js";
import settingsRoutes from "./routes/settings.routes.js";
import publicProjectRoutes from "./routes/publicProject.routes.js";
import publicAboutRoutes from "./routes/publicAbout.routes.js";
import publicJournalRoutes from "./routes/publicJournal.routes.js";
import publicArticleRoutes from "./routes/publicArticle.routes.js";
import publicContactRoutes from "./routes/publicContact.routes.js";
import publicHomepageRoutes from "./routes/publicHomepage.routes.js";
import { requireTrustedOrigin } from "./middleware/csrf.middleware.js";

const app = express();

// Security headers
app.use(helmet());

// CORS configuration
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:4173",
  ...(process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(",").map((url) => url.trim())
    : []),
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(null, false);
    },
    credentials: true,
  }),
);

// Request parsing
app.use(express.json({ limit: "2mb" }));
app.use(cookieParser());
app.use(requireTrustedOrigin);

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/projects", projectMediaRoutes);
app.use("/api/media", mediaRoutes);
app.use("/api", caseStudyRoutes);
app.use("/api/articles", articleRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/journals", journalRoutes);
app.use("/api/settings", settingsRoutes);

// Public routes
app.use("/api/public/projects", publicProjectRoutes);
app.use("/api/public/about", publicAboutRoutes);
app.use("/api/public/journal", publicJournalRoutes);
app.use("/api/public/articles", publicArticleRoutes);
app.use("/api/public/contact", publicContactRoutes);
app.use("/api/public/homepage", publicHomepageRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Portfolio API is running",
  });
});

export default app;

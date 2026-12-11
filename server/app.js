import express from "express";
import cors from "cors";
import { pool } from "./db/pool.js";
import releasesRoutes from "./routes/releases.routes.js";
import tasksRoutes from "./routes/tasks.routes.js";
import { errorHandler } from "./middleware/errorHandler.js";

export const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", async (_request, response) => {
  try {
    await pool.query({ text: "SELECT 1", query_timeout: 3000 });
    response.status(200).json({ status: "ok" });
  } catch (error) {
    console.error("Database health check failed", error.code ?? error.name);
    response.status(503).json({ status: "unavailable" });
  }
});

app.use("/releases", releasesRoutes);
app.use("/tasks", tasksRoutes);
app.use(errorHandler);

import express from "express";
import cors from "cors";
import releasesRoutes from "./routes/releases.routes.js";
import tasksRoutes from "./routes/tasks.routes.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();
const PORT = 4000;

app.use(cors());
app.use(express.json());

app.use("/releases", releasesRoutes);
app.use("/tasks", tasksRoutes);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`DevBoard API running on http://localhost:${PORT}`);
});

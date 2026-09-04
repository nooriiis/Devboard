import express from "express";
import cors from "cors";
import releasesRoutes from "./routes/releases.routes.js";

const app = express();
const PORT = 4000;

app.use(cors());
app.use(express.json());

app.use("/api/releases", releasesRoutes);
app.use("/releases", releasesRoutes);

app.listen(PORT, () => {
  console.log(`Mock server running on http://localhost:${PORT}`);
});

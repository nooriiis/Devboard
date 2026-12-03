import express from "express";
import * as releasesController from "../controllers/releases.controller.js";

const router = express.Router();

router.get("/", releasesController.getAll);
router.post("/", releasesController.create);
router.put("/:id", releasesController.update);
router.delete("/:id", releasesController.remove);

export default router;

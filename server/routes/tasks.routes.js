import express from "express";
import * as tasksController from "../controllers/tasks.controller.js";

const router = express.Router();

router.get("/", tasksController.getAll);
router.post("/", tasksController.create);
router.put("/:id", tasksController.update);
router.delete("/:id", tasksController.remove);

export default router;

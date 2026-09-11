import express from "express";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";

const router = express.Router();
const tasksFile = new URL("../data/tasks.json", import.meta.url);
const tasksDirectory = new URL("../data/", import.meta.url);

const readTasks = async () => {
  try {
    const data = await readFile(tasksFile, "utf8");
    const tasks = JSON.parse(data);

    return Array.isArray(tasks) ? tasks : [];
  } catch (error) {
    if (error.code === "ENOENT") {
      return [];
    }

    throw error;
  }
};

const saveTasks = async (tasks) => {
  await mkdir(tasksDirectory, { recursive: true });
  await writeFile(tasksFile, `${JSON.stringify(tasks, null, 2)}\n`, "utf8");
};

//CRUD

router.get("/", async (req, res) => {
  const tasks = await readTasks();

  res.json(tasks);
});

router.post("/", async (req, res) => {
  const taskNumber = String(req.body.taskNumber ?? "").trim();

  if (!taskNumber) {
    return res.status(400).json({ message: "Task number is required." });
  }

  const tasks = await readTasks();
  const isDuplicate = tasks.some(
    (task) => task.taskNumber.toLowerCase() === taskNumber.toLowerCase(),
  );

  if (isDuplicate) {
    return res.status(409).json({ message: "Task already exists." });
  }

  const task = {
    ...req.body,
    id: randomUUID(),
    taskNumber,
  };

  tasks.unshift(task);
  await saveTasks(tasks);
  res.status(201).json(task);
});

router.put("/:id", async (req, res) => {
  const taskNumber = String(req.body.taskNumber ?? "").trim();

  if (!taskNumber) {
    return res.status(400).json({ message: "Task number is required." });
  }

  const tasks = await readTasks();
  const taskIndex = tasks.findIndex((item) => item.id === req.params.id);

  if (taskIndex === -1) {
    return res.status(404).json({ message: "Task not found." });
  }

  const isDuplicate = tasks.some(
    (item) =>
      item.id !== req.params.id &&
      String(item.taskNumber).toLowerCase() === taskNumber.toLowerCase(),
  );

  if (isDuplicate) {
    return res.status(409).json({ message: "Task already exists." });
  }

  const updatedTask = {
    ...tasks[taskIndex],
    ...req.body,
    id: tasks[taskIndex].id,
    taskNumber,
  };

  tasks[taskIndex] = updatedTask;

  await saveTasks(tasks);
  res.json(updatedTask);
});

router.delete("/:id", async (req, res) => {
  const tasks = await readTasks();
  const taskIndex = tasks.findIndex((item) => item.id === req.params.id);

  if (taskIndex === -1) {
    return res.status(404).json({ message: "Task not found." });
  }

  tasks.splice(taskIndex, 1);
  await saveTasks(tasks);
  res.status(204).send();
});

export default router;

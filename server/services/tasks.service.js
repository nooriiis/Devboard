import { mkdir, readFile, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";

// Storage paths
const tasksFile = new URL("../data/tasks.json", import.meta.url);
const tasksDirectory = new URL("../data/", import.meta.url);

// Create an error that the shared error handler can turn into an HTTP response.
const createError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Read the saved task list.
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

// Save the tasks list.
const saveTasks = async (tasks) => {
  await mkdir(tasksDirectory, { recursive: true });
  await writeFile(tasksFile, `${JSON.stringify(tasks, null, 2)}\n`, "utf8");
};

// Validation helpers used by create and update operations.
const getTaskNumber = (taskData) =>
  String(taskData?.taskNumber ?? "").trim();

const hasDuplicateTaskNumber = (tasks, taskNumber, ignoredId = null) =>
  tasks.some(
    (task) =>
      task.id !== ignoredId &&
      String(task.taskNumber).toLowerCase() === taskNumber.toLowerCase(),
  );

// GET
export const getAllTasks = async () => readTasks();

// POST
export const createTask = async (taskData) => {
  const taskNumber = getTaskNumber(taskData);

  if (!taskNumber) {
    throw createError(400, "Task number is required.");
  }

  const tasks = await readTasks();

  if (hasDuplicateTaskNumber(tasks, taskNumber)) {
    throw createError(409, "Task already exists.");
  }

  const task = {
    ...taskData,
    id: randomUUID(),
    taskNumber,
  };

  tasks.unshift(task);
  await saveTasks(tasks);

  return task;
};

// PUT
export const updateTask = async (id, taskData) => {
  const taskNumber = getTaskNumber(taskData);

  if (!taskNumber) {
    throw createError(400, "Task number is required.");
  }

  const tasks = await readTasks();
  const taskIndex = tasks.findIndex((task) => task.id === id);

  if (taskIndex === -1) {
    throw createError(404, "Task not found.");
  }

  if (hasDuplicateTaskNumber(tasks, taskNumber, id)) {
    throw createError(409, "Task already exists.");
  }

  const updatedTask = {
    ...tasks[taskIndex],
    ...taskData,
    id: tasks[taskIndex].id,
    taskNumber,
  };

  tasks[taskIndex] = updatedTask;
  await saveTasks(tasks);

  return updatedTask;
};

// DELETE
export const deleteTask = async (id) => {
  const tasks = await readTasks();
  const taskIndex = tasks.findIndex((task) => task.id === id);

  if (taskIndex === -1) {
    throw createError(404, "Task not found.");
  }

  tasks.splice(taskIndex, 1);
  await saveTasks(tasks);
};

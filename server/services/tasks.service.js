import * as tasksRepository from "../repositories/tasks.repository.js";

const createError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Validation helpers
const getTaskNumber = (taskData) =>
  String(taskData?.taskNumber ?? "").trim();

const isValidId = (id) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

const getTaskForDatabase = (taskData, taskNumber) => {
  const release = String(taskData?.release ?? "").trim();
  const dateTested = String(taskData?.dateTested ?? "").trim();

  if (release && !isValidId(release)) {
    throw createError(400, "Release is invalid.");
  }

  return {
    taskNumber,
    title: String(taskData?.title ?? ""),
    link: String(taskData?.link ?? ""),
    releaseId: release || null,
    region: String(taskData?.region ?? ""),
    status: String(taskData?.status ?? "Not started"),
    testStatus: String(taskData?.testStatus ?? "Not tested"),
    dateTested: dateTested || null,
    comment: String(taskData?.comment ?? ""),
  };
};

const throwIfDuplicateTaskNumber = async (taskNumber, excludedId = null) => {
  const existingTask = await tasksRepository.findByTaskNumber(
    taskNumber,
    excludedId,
  );

  if (existingTask) {
    throw createError(409, "Task already exists.");
  }
};

const handleDatabaseError = (error) => {
  if (error.code === "23505") {
    throw createError(409, "Task already exists.");
  }

  if (error.code === "23503") {
    throw createError(400, "Selected release does not exist.");
  }

  if (error.code === "23514" || error.code === "22P02" || error.code === "22007") {
    throw createError(400, "Task contains an invalid value.");
  }

  throw error;
};

// GET
export const getAllTasks = async () => tasksRepository.findAll();

// POST
export const createTask = async (taskData) => {
  const taskNumber = getTaskNumber(taskData);

  if (!taskNumber) {
    throw createError(400, "Task number is required.");
  }

  await throwIfDuplicateTaskNumber(taskNumber);
  const task = getTaskForDatabase(taskData, taskNumber);

  try {
    return await tasksRepository.create(task);
  } catch (error) {
    handleDatabaseError(error);
  }
};

// PUT
export const updateTask = async (id, taskData) => {
  const taskNumber = getTaskNumber(taskData);

  if (!taskNumber) {
    throw createError(400, "Task number is required.");
  }

  if (!isValidId(id)) {
    throw createError(404, "Task not found.");
  }

  const existingTask = await tasksRepository.findById(id);

  if (!existingTask) {
    throw createError(404, "Task not found.");
  }

  await throwIfDuplicateTaskNumber(taskNumber, id);
  const task = getTaskForDatabase({ ...existingTask, ...taskData }, taskNumber);

  try {
    const updatedTask = await tasksRepository.update(id, task);

    if (!updatedTask) {
      throw createError(404, "Task not found.");
    }

    return updatedTask;
  } catch (error) {
    handleDatabaseError(error);
  }
};

// DELETE
export const deleteTask = async (id) => {
  if (!isValidId(id)) {
    throw createError(404, "Task not found.");
  }

  const wasDeleted = await tasksRepository.deleteById(id);

  if (!wasDeleted) {
    throw createError(404, "Task not found.");
  }
};

import * as tasksService from "../services/tasks.service.js";

export const getAll = async (req, res, next) => {
  try {
    const tasks = await tasksService.getAllTasks();
    res.status(200).json(tasks);
  } catch (error) {
    next(error);
  }
};

export const create = async (req, res, next) => {
  try {
    const task = await tasksService.createTask(req.body);
    res.status(201).json(task);
  } catch (error) {
    next(error);
  }
};

export const update = async (req, res, next) => {
  try {
    const task = await tasksService.updateTask(req.params.id, req.body);
    res.status(200).json(task);
  } catch (error) {
    next(error);
  }
};

export const remove = async (req, res, next) => {
  try {
    await tasksService.deleteTask(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

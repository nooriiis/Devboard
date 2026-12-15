import * as releasesService from "../services/releases.service.js";

export const getAll = async (req, res, next) => {
  try {
    const releases = await releasesService.getAllReleases();
    res.status(200).json(releases);
  } catch (error) {
    next(error);
  }
};

export const create = async (req, res, next) => {
  try {
    const release = await releasesService.createRelease(req.body);
    res.status(201).json(release);
  } catch (error) {
    next(error);
  }
};

export const update = async (req, res, next) => {
  try {
    const release = await releasesService.updateRelease(
      req.params.id,
      req.body,
    );
    res.status(200).json(release);
  } catch (error) {
    next(error);
  }
};

export const remove = async (req, res, next) => {
  try {
    await releasesService.deleteRelease(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

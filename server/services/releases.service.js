import * as releasesRepository from "../repositories/releases.repository.js";

const createError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const getReleaseName = (releaseData) => String(releaseData?.name ?? "").trim();

const isValidId = (id) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

const throwIfDuplicateName = async (name, excludedId = null) => {
  const existingRelease = await releasesRepository.findByName(name, excludedId);

  if (existingRelease) {
    throw createError(409, "Release name already exists.");
  }
};

const handleDatabaseError = (error) => {
  if (error.code === "23505") {
    throw createError(409, "Release name already exists.");
  }

  throw error;
};

// GET
export const getAllReleases = async () => releasesRepository.findAll();

// POST
export const createRelease = async (releaseData) => {
  const releaseName = getReleaseName(releaseData);

  if (!releaseName) {
    throw createError(400, "Release name is required.");
  }

  await throwIfDuplicateName(releaseName);

  try {
    return await releasesRepository.create(releaseName);
  } catch (error) {
    handleDatabaseError(error);
  }
};

// PUT
export const updateRelease = async (id, releaseData) => {
  const releaseName = getReleaseName(releaseData);

  if (!releaseName) {
    throw createError(400, "Release name is required.");
  }

  if (!isValidId(id)) {
    throw createError(404, "Release not found.");
  }

  await throwIfDuplicateName(releaseName, id);

  try {
    const updatedRelease = await releasesRepository.update(id, releaseName);

    if (!updatedRelease) {
      throw createError(404, "Release not found.");
    }

    return updatedRelease;
  } catch (error) {
    handleDatabaseError(error);
  }
};

// DELETE
export const deleteRelease = async (id) => {
  if (!isValidId(id)) {
    throw createError(404, "Release not found.");
  }

  const wasDeleted = await releasesRepository.deleteById(id);

  if (!wasDeleted) {
    throw createError(404, "Release not found.");
  }
};

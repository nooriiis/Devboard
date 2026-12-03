import { mkdir, readFile, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";

// Storage paths
const releasesFile = new URL("../data/releases.json", import.meta.url);
const releasesDirectory = new URL("../data/", import.meta.url);

// Create an error that the shared error handler can turn into an HTTP response.
const createError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Read the saved releases list.
const readReleases = async () => {
  try {
    const data = await readFile(releasesFile, "utf8");
    const releases = JSON.parse(data);

    return Array.isArray(releases) ? releases : [];
  } catch (error) {
    if (error.code === "ENOENT") {
      return [];
    }

    throw error;
  }
};

// Save the releases list.
const saveReleases = async (releases) => {
  await mkdir(releasesDirectory, { recursive: true });
  await writeFile(
    releasesFile,
    `${JSON.stringify(releases, null, 2)}\n`,
    "utf8",
  );
};

// Validation helpers used by create and update operations.
const getReleaseName = (releaseData) => String(releaseData?.name ?? "").trim();

const hasDuplicateName = (releases, name, ignoredId = null) =>
  releases.some(
    (release) =>
      release.id !== ignoredId &&
      String(release.name).toLowerCase() === name.toLowerCase(),
  );

// GET
export const getAllReleases = async () => readReleases();

// POST
export const createRelease = async (releaseData) => {
  const releaseName = getReleaseName(releaseData);

  if (!releaseName) {
    throw createError(400, "Release name is required.");
  }

  const releases = await readReleases();

  if (hasDuplicateName(releases, releaseName)) {
    throw createError(409, "Release name already exists.");
  }

  const release = {
    ...releaseData,
    id: randomUUID(),
    name: releaseName,
    createdAt: new Date().toISOString(),
  };

  releases.unshift(release);
  await saveReleases(releases);

  return release;
};

// PUT
export const updateRelease = async (id, releaseData) => {
  const releaseName = getReleaseName(releaseData);

  if (!releaseName) {
    throw createError(400, "Release name is required.");
  }

  const releases = await readReleases();
  const releaseIndex = releases.findIndex((release) => release.id === id);

  if (releaseIndex === -1) {
    throw createError(404, "Release not found.");
  }

  if (hasDuplicateName(releases, releaseName, id)) {
    throw createError(409, "Release already exists.");
  }

  releases[releaseIndex] = {
    ...releases[releaseIndex],
    name: releaseName,
  };
  await saveReleases(releases);

  return releases[releaseIndex];
};

// DELETE
export const deleteRelease = async (id) => {
  const releases = await readReleases();
  const releaseIndex = releases.findIndex((release) => release.id === id);

  if (releaseIndex === -1) {
    throw createError(404, "Release not found.");
  }

  releases.splice(releaseIndex, 1);
  await saveReleases(releases);
};

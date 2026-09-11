import express from "express";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";

const router = express.Router();
const releasesFile = new URL("../data/releases.json", import.meta.url);
const releasesTempFile = new URL("../data/releases.json.tmp", import.meta.url);
const releasesDirectory = new URL("../data/", import.meta.url);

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

const saveReleases = async (releases) => {
  await mkdir(releasesDirectory, { recursive: true });
  await writeFile(
    releasesTempFile,
    `${JSON.stringify(releases, null, 2)}\n`,
    "utf8",
  );
  await rename(releasesTempFile, releasesFile);
};

//CRUD

router.get("/", async (req, res) => {
  const releases = await readReleases();

  res.json(releases);
});

router.post("/", async (req, res) => {
  const name = String(req.body.name ?? "").trim();

  if (!name) {
    return res.status(400).json({ message: "Release name is required." });
  }

  const releases = await readReleases();
  const isDuplicate = releases.some(
    (release) => release.name.toLowerCase() === name.toLowerCase(),
  );

  if (isDuplicate) {
    return res.status(409).json({ message: "Release name already exists." });
  }

  const release = {
    id: randomUUID(),
    name,
    createdAt: new Date().toISOString(),
  };

  releases.unshift(release);
  await saveReleases(releases);
  res.status(201).json(release);
});

router.put("/:id", async (req, res) => {
  const name = String(req.body.name ?? "").trim();

  if (!name) {
    return res.status(400).json({ message: "Release name is required." });
  }

  const releases = await readReleases();
  const release = releases.find((item) => item.id === req.params.id);

  if (!release) {
    return res.status(404).json({ message: "Release not found." });
  }

  const isDuplicate = releases.some(
    (item) =>
      item.id !== req.params.id &&
      item.name.toLowerCase() === name.toLowerCase(),
  );

  if (isDuplicate) {
    return res.status(409).json({ message: "Release name already exists." });
  }

  release.name = name;
  await saveReleases(releases);
  res.json(release);
});

router.delete("/:id", async (req, res) => {
  const releases = await readReleases();
  const releaseIndex = releases.findIndex((item) => item.id === req.params.id);

  if (releaseIndex === -1) {
    return res.status(404).json({ message: "Release not found." });
  }

  releases.splice(releaseIndex, 1);
  await saveReleases(releases);
  res.status(204).send();
});

export default router;

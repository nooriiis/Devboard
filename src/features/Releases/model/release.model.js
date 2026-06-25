export const STORAGE_RELEASES = "releases";

const cleanName = (value) => String(value ?? "").trim();

export const createRelease = (data = {}) => {
  const releaseData = typeof data === "string" ? { name: data } : data;

  return {
    id: releaseData.id || crypto.randomUUID(),
    name: cleanName(releaseData.name),
    createdAt: releaseData.createdAt || new Date().toISOString(),
  };
};

export const isReleaseValid = (release) => cleanName(release.name).length > 0;

export const loadSavedReleases = () => {
  const savedReleases = localStorage.getItem(STORAGE_RELEASES);

  if (!savedReleases) {
    return [];
  }

  try {
    const parsedReleases = JSON.parse(savedReleases);

    if (!Array.isArray(parsedReleases)) {
      return [];
    }

    return parsedReleases.map(createRelease).filter(isReleaseValid);
  } catch {
    return [];
  }
};

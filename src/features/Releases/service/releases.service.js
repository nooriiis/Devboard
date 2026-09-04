const API_URL = import.meta.env.VITE_RELEASES_API_URL || "/api/releases";

const handleResponse = async (response) => {
  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || "Release request failed.");
  }

  return data;
};

export const getReleases = async () => {
  const response = await fetch(API_URL);

  return handleResponse(response);
};

export const createRelease = async (name) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });

  return handleResponse(response);
};

export const updateRelease = async (id, name) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });

  return handleResponse(response);
};

export const deleteRelease = async (id) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
  });

  return handleResponse(response);
};

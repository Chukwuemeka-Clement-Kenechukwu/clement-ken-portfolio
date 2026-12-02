import { apiRequest } from "./api.js";

// Upload media to the backend.
export const mediaApi = {
  // Retrieve all uploaded media.
  getAll: () => apiRequest("/media"),

  // Upload media to the backend
  upload: (file) => {
    const formData = new FormData();

    formData.append("file", file);

    return apiRequest("/media", {
      method: "POST",
      body: formData,
    });
  },

  // Update media metadata.
  updateMetadata: (id, metadata) =>
    apiRequest(`/media/${id}`, {
      method: "PATCH",
      body: JSON.stringify(metadata),
    }),

  // Delete an unused media asset.
  remove: (id) =>
    apiRequest(`/media/${id}`, {
      method: "DELETE",
    }),
};

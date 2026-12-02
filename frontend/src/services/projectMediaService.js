import { apiRequest } from "./api.js";

// Project media management API.
export const projectMediaApi = {
  // Retrieve all media attached to a project.
  getAll: (projectId) => apiRequest(`/projects/${projectId}/media`),

  // Attach an existing media asset to a project.
  attach: (projectId, mediaData) =>
    apiRequest(`/projects/${projectId}/media`, {
      method: "POST",
      body: JSON.stringify(mediaData),
    }),

  // Update an attached media item's role or position.
  update: (projectId, mediaId, updateData) =>
    apiRequest(`/projects/${projectId}/media/${mediaId}`, {
      method: "PATCH",
      body: JSON.stringify(updateData),
    }),

  // Detach media from a project.
  remove: (projectId, mediaId) =>
    apiRequest(`/projects/${projectId}/media/${mediaId}`, {
      method: "DELETE",
    }),
};

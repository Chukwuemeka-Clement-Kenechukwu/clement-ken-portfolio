import { apiRequest } from "./api.js";

export const journalMediaApi = {
  getAll: (journalId) => apiRequest(`/journals/${journalId}/media`),

  attach: (journalId, mediaData) =>
    apiRequest(`/journals/${journalId}/media`, {
      method: "POST",
      body: JSON.stringify(mediaData),
    }),

  update: (journalId, mediaId, mediaData) =>
    apiRequest(`/journals/${journalId}/media/${mediaId}`, {
      method: "PATCH",
      body: JSON.stringify(mediaData),
    }),

  remove: (journalId, mediaId) =>
    apiRequest(`/journals/${journalId}/media/${mediaId}`, {
      method: "DELETE",
    }),
};

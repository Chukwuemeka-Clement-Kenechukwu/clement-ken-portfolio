import { apiRequest } from "./api.js";

export const articleMediaApi = {
  getAll: (articleId) => apiRequest(`/articles/${articleId}/media`),

  attach: (articleId, mediaData) =>
    apiRequest(`/articles/${articleId}/media`, {
      method: "POST",
      body: JSON.stringify(mediaData),
    }),

  update: (articleId, mediaId, mediaData) =>
    apiRequest(`/articles/${articleId}/media/${mediaId}`, {
      method: "PATCH",
      body: JSON.stringify(mediaData),
    }),

  remove: (articleId, mediaId) =>
    apiRequest(`/articles/${articleId}/media/${mediaId}`, {
      method: "DELETE",
    }),
};

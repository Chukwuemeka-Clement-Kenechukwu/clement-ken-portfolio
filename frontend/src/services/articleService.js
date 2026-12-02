import { apiRequest } from "./api.js";

export const articleApi = {
  getAll: () => apiRequest("/articles"),

  getById: (id) => apiRequest(`/articles/${id}`),

  create: (articleData) =>
    apiRequest("/articles", {
      method: "POST",
      body: JSON.stringify(articleData),
    }),

  update: (id, articleData) =>
    apiRequest(`/articles/${id}`, {
      method: "PATCH",
      body: JSON.stringify(articleData),
    }),

  remove: (id) =>
    apiRequest(`/articles/${id}`, {
      method: "DELETE",
    }),
};

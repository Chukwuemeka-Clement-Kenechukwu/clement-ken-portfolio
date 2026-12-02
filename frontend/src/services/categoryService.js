import { apiRequest } from "./api.js";

export const categoryApi = {
  getAll: (type = "ARTICLE") => apiRequest(`/categories?type=${type}`),

  create: (categoryData) =>
    apiRequest("/categories", {
      method: "POST",
      body: JSON.stringify(categoryData),
    }),

  update: (id, categoryData) =>
    apiRequest(`/categories/${id}`, {
      method: "PATCH",
      body: JSON.stringify(categoryData),
    }),

  remove: (id) =>
    apiRequest(`/categories/${id}`, {
      method: "DELETE",
    }),
};

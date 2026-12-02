import { apiRequest } from "./api.js";

export const journalApi = {
  getAll: () => apiRequest("/journals"),

  getById: (id) => apiRequest(`/journals/${id}`),

  create: (journalData) =>
    apiRequest("/journals", {
      method: "POST",
      body: JSON.stringify(journalData),
    }),

  update: (id, journalData) =>
    apiRequest(`/journals/${id}`, {
      method: "PATCH",
      body: JSON.stringify(journalData),
    }),

  remove: (id) =>
    apiRequest(`/journals/${id}`, {
      method: "DELETE",
    }),
};

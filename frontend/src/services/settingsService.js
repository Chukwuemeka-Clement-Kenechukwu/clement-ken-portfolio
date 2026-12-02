import { apiRequest } from "./api.js";

export const settingsApi = {
  getAll: () => apiRequest("/settings"),

  getByKey: (key) => apiRequest(`/settings/${key}`),

  update: (key, value) =>
    apiRequest(`/settings/${key}`, {
      method: "PUT",
      body: JSON.stringify({ value }),
    }),
};

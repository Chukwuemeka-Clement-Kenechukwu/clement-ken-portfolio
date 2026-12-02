import { apiRequest } from "./api.js";

export const publicProjectApi = {
  getAll: () => apiRequest("/public/projects"),

  getBySlug: (slug) =>
    apiRequest(`/public/projects/${encodeURIComponent(slug)}`),
};

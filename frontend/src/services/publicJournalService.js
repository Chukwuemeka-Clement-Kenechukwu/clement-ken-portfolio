import { apiRequest } from "./api.js";

export const publicJournalApi = {
  getAll: () => apiRequest("/public/journal"),

  getBySlug: (slug) =>
    apiRequest(`/public/journal/${encodeURIComponent(slug)}`),

  like: (slug) =>
    apiRequest(`/public/journal/${slug}/like`, {
      method: "POST",
    }),
};

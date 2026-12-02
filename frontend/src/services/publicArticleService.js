import { apiRequest } from "./api.js";

export const publicArticleApi = {
  getAll: () => apiRequest("/public/articles"),

  getBySlug: (slug) => apiRequest(`/public/articles/${slug}`),

  like: (slug) =>
    apiRequest(`/public/articles/${slug}/like`, {
      method: "POST",
    }),
};

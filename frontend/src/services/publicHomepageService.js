import { apiRequest } from "./api.js";

export const publicHomepageApi = {
  get: () => apiRequest("/public/homepage"),
};

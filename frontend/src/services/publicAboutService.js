import { apiRequest } from "./api.js";

export const publicAboutApi = {
  get: () => apiRequest("/public/about"),
};

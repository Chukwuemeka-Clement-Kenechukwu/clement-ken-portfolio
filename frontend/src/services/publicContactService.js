import { apiRequest } from "./api.js";

export const publicContactApi = {
  getContact: () => apiRequest("/public/contact"),
};

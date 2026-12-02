import { apiRequest } from "./api.js";

export const projectApi = {
  // Get all projects
  getAll: () => apiRequest("/projects"),

  // Get a single project
  getById: (id) => apiRequest(`/projects/${id}`),

  // Create a project
  create: (projectData) =>
    apiRequest("/projects", {
      method: "POST",
      body: JSON.stringify(projectData),
    }),

  // Update a project
  update: (id, projectData) =>
    apiRequest(`/projects/${id}`, {
      method: "PATCH",
      body: JSON.stringify(projectData),
    }),

  // Delete a project
  remove: (id) =>
    apiRequest(`/projects/${id}`, {
      method: "DELETE",
    }),
};

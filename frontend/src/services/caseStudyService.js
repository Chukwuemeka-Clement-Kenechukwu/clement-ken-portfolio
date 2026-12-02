import { apiRequest } from "./api.js";

// Case study management API.
export const caseStudyApi = {
  // Retrieve a project's case study and its sections.
  getByProject: (projectId) => apiRequest(`/projects/${projectId}/case-study`),

  // Create a case study for a project.
  create: (projectId) =>
    apiRequest(`/projects/${projectId}/case-study`, {
      method: "POST",
    }),

  // Add a section to a case study.
  createSection: (caseStudyId, sectionData) =>
    apiRequest(`/case-studies/${caseStudyId}/sections`, {
      method: "POST",
      body: JSON.stringify(sectionData),
    }),

  // Update a case study section.
  updateSection: (sectionId, sectionData) =>
    apiRequest(`/case-study-sections/${sectionId}`, {
      method: "PATCH",
      body: JSON.stringify(sectionData),
    }),

  // Delete a case study section.
  removeSection: (sectionId) =>
    apiRequest(`/case-study-sections/${sectionId}`, {
      method: "DELETE",
    }),

  // Move a case study section up or down.
  reorderSection: (sectionId, direction) =>
    apiRequest(`/case-study-sections/${sectionId}/reorder`, {
      method: "PATCH",
      body: JSON.stringify({ direction }),
    }),

  // Retrieve media attached to a section.
  getSectionMedia: (sectionId) =>
    apiRequest(`/case-study-sections/${sectionId}/media`),

  // Attach an existing media asset to a section.
  attachMedia: (sectionId, mediaId) =>
    apiRequest(`/case-study-sections/${sectionId}/media`, {
      method: "POST",
      body: JSON.stringify({ mediaId }),
    }),

  // Detach media from a section.
  removeMedia: (sectionId, mediaId) =>
    apiRequest(`/case-study-sections/${sectionId}/media/${mediaId}`, {
      method: "DELETE",
    }),

  reorderSectionMedia: (sectionId, mediaId, direction) =>
    apiRequest(`/case-study-sections/${sectionId}/media/${mediaId}/reorder`, {
      method: "PATCH",
      body: JSON.stringify({ direction }),
    }),
};

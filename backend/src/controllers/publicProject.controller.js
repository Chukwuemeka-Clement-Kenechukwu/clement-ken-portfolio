import {
  getPublishedProjects,
  getPublishedProjectBySlug,
} from "../services/publicProject.service.js";

// GET /api/public/projects
export const getAll = async (req, res) => {
  try {
    const projects = await getPublishedProjects();

    return res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    console.error("Get public projects error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve projects.",
    });
  }
};

// GET /api/public/projects/:slug
export const getBySlug = async (req, res) => {
  try {
    const { slug } = req.params;

    const project = await getPublishedProjectBySlug(slug);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    return res.status(200).json({
      success: true,
      project,
    });
  } catch (error) {
    console.error("Get public project error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve project.",
    });
  }
};

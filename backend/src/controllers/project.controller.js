import {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
} from "../services/projects.service.js";

// CREATE PROJECT
export const create = async (req, res) => {
  try {
    const project = await createProject(req.body);

    return res.status(201).json({
      success: true,
      message: "Project created successfully",
      project,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "A project with this slug already exists.",
      });
    }

    console.error("Create project error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create project.",
    });
  }
};

// GET ALL PROJECTS
export const getAll = async (req, res) => {
  try {
    const projects = await getProjects();

    return res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    console.error("Get projects error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve projects.",
    });
  }
};

// GET SINGLE PROJECT
export const getOne = async (req, res) => {
  try {
    const project = await getProjectById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    return res.status(200).json({
      success: true,
      project,
    });
  } catch (error) {
    console.error("Get project error:", error);

    return res.status(500).json({
      success: false,
      message: "unable to retrieve project",
    });
  }
};

// UPDATE PROJECT
export const update = async (req, res) => {
  try {
    const allowedFields = [
      "title",
      "slug",
      "description",
      "technologies",
      "repositoryUrl",
      "liveUrl",
      "featured",
      "status",
      "publishedAt",
      "scheduledAt",
    ];

    const projectData = Object.fromEntries(
      Object.entries(req.body).filter(([key]) => allowedFields.includes(key)),
    );

    if (Object.keys(projectData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid project fields provided",
      });
    }

    const project = await updateProject(req.params.id, projectData);

    return res.status(200).json({
      success: true,
      message: "Project updated successfully.",
      project,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "A project with this slug already exists.",
      });
    }

    console.error("Update project error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update project.",
    });
  }
};

// DELETE PROJECT
export const remove = async (req, res) => {
  try {
    await deleteProject(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Project deleted successfully.",
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    console.error("Delete project error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete project.",
    });
  }
};

import { validate as isValidUUID } from "uuid";

import {
  getProjectMedia,
  attachMediaToProject,
  updateProjectMedia,
  removeMediaFromProject,
} from "../services/projectMedia.service.js";

const allowedRoles = ["COVER", "HERO", "GALLERY", "INLINE"];

// Retrieve all media attached to a project.
export const getAll = async (req, res) => {
  try {
    const media = await getProjectMedia(req.params.projectId);

    return res.status(200).json({
      success: true,
      media,
    });
  } catch (error) {
    console.error("Project media retrieval failed:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve project media.",
    });
  }
};

// Attach existing media to a project.
export const attach = async (req, res) => {
  try {
    const { mediaId, role, position } = req.body;
    const { projectId } = req.params;

    if (!isValidUUID(mediaId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid media ID.",
      });
    }

    if (role !== undefined && !allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid media role.",
      });
    }

    if (
      position !== undefined &&
      (!Number.isInteger(position) || position < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Position must be a non-negative integer.",
      });
    }

    const projectMedia = await attachMediaToProject(
      projectId,
      mediaId,
      role,
      position,
    );

    return res.status(201).json({
      success: true,
      message: "Media attached to project successfully.",
      projectMedia,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "This media is already attached to the project.",
      });
    }

    if (error.code === "P2003") {
      return res.status(404).json({
        success: false,
        message: "Project or media not found.",
      });
    }

    console.error("Project media attachment failed:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to attach media to project.",
    });
  }
};

// Update an attached media item's role or position.
export const update = async (req, res) => {
  try {
    const { projectId, mediaId } = req.params;
    const { role, position } = req.body;

    if (!isValidUUID(mediaId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid media ID.",
      });
    }

    if (role === undefined && position === undefined) {
      return res.status(400).json({
        success: false,
        message: "Provide a role or position to update.",
      });
    }

    if (role !== undefined && !allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid media role.",
      });
    }

    if (
      position !== undefined &&
      (!Number.isInteger(position) || position < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Position must be a non-negative integer.",
      });
    }

    const projectMedia = await updateProjectMedia(projectId, mediaId, {
      role,
      position,
    });

    return res.status(200).json({
      success: true,
      message: "Project media updated successfully.",
      projectMedia,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Project media relationship not found.",
      });
    }

    console.error("Project media update failed:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update project media.",
    });
  }
};

// Detach media from a project.
export const remove = async (req, res) => {
  try {
    await removeMediaFromProject(req.params.projectId, req.params.mediaId);

    return res.status(200).json({
      success: true,
      message: "Media detached from project successfully.",
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Project media relationship not found.",
      });
    }

    console.error("Project media removal failed:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to detach media from project.",
    });
  }
};

import {
  getCaseStudyByProjectId,
  createCaseStudy,
  createCaseStudySection,
  updateCaseStudySection,
  deleteCaseStudySection,
  reorderCaseStudySection,
  attachMediaToSection,
  getSectionMedia,
  removeMediaFromSection,
  reorderSectionMedia,
} from "../services/caseStudy.service.js";
import { validate as isValidUUID } from "uuid";

// Retrieve a project's case study.
export const getOne = async (req, res) => {
  try {
    const caseStudy = await getCaseStudyByProjectId(req.params.projectId);

    return res.status(200).json({
      success: true,
      caseStudy,
    });
  } catch (error) {
    console.error("Get case study error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve case study.",
    });
  }
};

// Create a case study for a project.
export const create = async (req, res) => {
  try {
    const caseStudy = await createCaseStudy(req.params.projectId);

    return res.status(201).json({
      success: true,
      message: "Case study created successfully.",
      caseStudy,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "A case study already exists for this project.",
      });
    }

    if (error.code === "P2003") {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    console.error("Create case study error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to create case study.",
    });
  }
};

// Add a section to a case study.
export const createSection = async (req, res) => {
  try {
    const { title, content, position } = req.body;

    if (typeof title !== "string" || title.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Section title is required.",
      });
    }

    if (
      content === undefined ||
      content === null ||
      typeof content !== "object"
    ) {
      return res.status(400).json({
        success: false,
        message: "Section content must be a valid JSON object.",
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

    const section = await createCaseStudySection(req.params.caseStudyId, {
      title: title.trim(),
      content,
      position,
    });

    return res.status(201).json({
      success: true,
      message: "Case study section created successfully.",
      section,
    });
  } catch (error) {
    if (error.code === "P2003") {
      return res.status(404).json({
        success: false,
        message: "Case study not found.",
      });
    }

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "A section already uses that position.",
      });
    }

    console.error("Create case study section error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to create case study section.",
    });
  }
};

// Update a case study section.
export const updateSection = async (req, res) => {
  try {
    const { title, content, position } = req.body;

    const updateData = {};

    if (title !== undefined) {
      if (typeof title !== "string" || title.trim().length === 0) {
        return res.status(400).json({
          success: false,
          message: "Section title cannot be empty.",
        });
      }

      updateData.title = title.trim();
    }

    if (content !== undefined) {
      if (content === null || typeof content !== "object") {
        return res.status(400).json({
          success: false,
          message: "Section content must be a valid JSON object.",
        });
      }

      updateData.content = content;
    }

    if (position !== undefined) {
      if (!Number.isInteger(position) || position < 0) {
        return res.status(400).json({
          success: false,
          message: "Position must be a non-negative integer.",
        });
      }

      updateData.position = position;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one field to update.",
      });
    }

    const section = await updateCaseStudySection(
      req.params.sectionId,
      updateData,
    );

    return res.status(200).json({
      success: true,
      message: "Case study section updated successfully.",
      section,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Case study section not found.",
      });
    }

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "A section already uses that position.",
      });
    }

    console.error("Update case study section error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update case study section.",
    });
  }
};

// Delete a case study section.
export const removeSection = async (req, res) => {
  try {
    await deleteCaseStudySection(req.params.sectionId);

    return res.status(200).json({
      success: true,
      message: "Case study section deleted successfully.",
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Case study section not found.",
      });
    }

    console.error("Delete case study section error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to delete case study section.",
    });
  }
};

// Reorder a case study section.
export const reorderSection = async (req, res) => {
  try {
    const { direction } = req.body;

    if (!["UP", "DOWN"].includes(direction)) {
      return res.status(400).json({
        success: false,
        message: "Direction must be UP or DOWN.",
      });
    }

    const section = await reorderCaseStudySection(
      req.params.sectionId,
      direction,
    );

    return res.status(200).json({
      success: true,
      message: "Case study section reordered successfully.",
      section,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Case study section not found.",
      });
    }

    console.error("Reorder case study section error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to reorder case study section.",
    });
  }
};

// Attach an existing media asset to a case study section.
export const attachSectionMedia = async (req, res) => {
  try {
    const { mediaId } = req.body;

    if (!isValidUUID(mediaId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid media ID format.",
      });
    }

    if (!mediaId) {
      return res.status(400).json({
        success: false,
        message: "Media ID is required.",
      });
    }

    const result = await attachMediaToSection(req.params.sectionId, mediaId);

    return res.status(201).json({
      success: true,
      message: "Media attached to section successfully.",
      sectionMedia: result,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "This media is already attached to the section.",
      });
    }

    if (error.code === "P2003") {
      return res.status(404).json({
        success: false,
        message: "Section or media not found.",
      });
    }

    console.error("Attach section media error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to attach media to section.",
    });
  }
};

// Retrieve media attached to a case study section.
export const getSectionMediaItems = async (req, res) => {
  try {
    const media = await getSectionMedia(req.params.sectionId);

    return res.status(200).json({
      success: true,
      media,
    });
  } catch (error) {
    console.error("Get section media error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve section media.",
    });
  }
};

// Detach media from a case study section.
export const detachSectionMedia = async (req, res) => {
  try {
    await removeMediaFromSection(req.params.sectionId, req.params.mediaId);

    return res.status(200).json({
      success: true,
      message: "Media detached from section successfully.",
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Section media relationship not found.",
      });
    }

    console.error("Detach section media error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to detach media from section.",
    });
  }
};

export const reorderSectionMediaItem = async (req, res) => {
  try {
    const { sectionId, mediaId } = req.params;
    const { direction } = req.body;

    if (!["LEFT", "RIGHT"].includes(direction)) {
      return res.status(400).json({
        success: false,
        message: "Direction must be either LEFT or RIGHT.",
      });
    }

    const media = await reorderSectionMedia(sectionId, mediaId, direction);

    return res.status(200).json({
      success: true,
      message: "Section image reordered successfully.",
      media,
    });
  } catch (error) {
    console.error("Reorder section media error:", error);

    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: error.message || "Section media not found.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to reorder section image.",
    });
  }
};

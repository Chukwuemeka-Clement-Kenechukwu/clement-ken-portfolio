import {
  getJournalMedia,
  attachMediaToJournal,
  updateJournalMedia,
  removeMediaFromJournal,
} from "../services/journalMedia.service.js";

const allowedRoles = ["COVER", "HERO", "GALLERY", "INLINE"];

// Retrieve attached media.
export const getAll = async (req, res) => {
  try {
    const media = await getJournalMedia(req.params.journalId);

    return res.status(200).json({
      success: true,
      media,
    });
  } catch (error) {
    console.error("Get journal media error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve journal media.",
    });
  }
};

// Attach media.
export const attach = async (req, res) => {
  try {
    const { mediaId, role = "INLINE", position } = req.body;

    if (!mediaId) {
      return res.status(400).json({
        success: false,
        message: "Media ID is required.",
      });
    }

    if (!allowedRoles.includes(role)) {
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

    const journalMedia = await attachMediaToJournal(
      req.params.journalId,
      mediaId,
      role,
      position,
    );

    return res.status(201).json({
      success: true,
      message: "Media attached successfully.",
      journalMedia,
    });
  } catch (error) {
    console.error("Attach journal media error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "This media is already attached to the journal entry.",
      });
    }

    if (error.code === "P2003") {
      return res.status(404).json({
        success: false,
        message: "Journal entry or media was not found.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to attach media.",
    });
  }
};

// Update media role or position.
export const update = async (req, res) => {
  try {
    const { role, position } = req.body;
    const updateData = {};

    if (role !== undefined) {
      if (!allowedRoles.includes(role)) {
        return res.status(400).json({
          success: false,
          message: "Invalid media role.",
        });
      }

      updateData.role = role;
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
        message: "No valid fields provided.",
      });
    }

    const journalMedia = await updateJournalMedia(
      req.params.journalId,
      req.params.mediaId,
      updateData,
    );

    return res.status(200).json({
      success: true,
      message: "Journal media updated successfully.",
      journalMedia,
    });
  } catch (error) {
    console.error("Update journal media error:", error);

    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Journal media attachment not found.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update journal media.",
    });
  }
};

// Detach media.
export const remove = async (req, res) => {
  try {
    await removeMediaFromJournal(req.params.journalId, req.params.mediaId);

    return res.status(200).json({
      success: true,
      message: "Media removed from journal entry.",
    });
  } catch (error) {
    console.error("Remove journal media error:", error);

    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Journal media attachment not found.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to remove journal media.",
    });
  }
};

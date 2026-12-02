import {
  uploadMedia,
  getAllMedia,
  updateMediaMetadata,
  deleteMedia,
} from "../services/media.service.js";

export const upload = async (req, res) => {
  try {
    const media = await uploadMedia(req.file, req.fileType);

    return res.status(201).json({
      message: "Media uploaded successfully.",
      media,
    });
  } catch (error) {
    console.error("Media upload failed:", error);

    return res.status(500).json({
      message: "Failed to upload. Please try again.",
    });
  }
};

// Retrieve all uploaded media
export const getAll = async (req, res) => {
  try {
    const media = await getAllMedia();

    return res.status(200).json({
      message: "Media retrieved successfully",
      media,
    });
  } catch (error) {
    console.error("Media retrieval failed:", error);

    return res.status(500).json({
      message: "Failed to retrieve media.",
    });
  }
};

// Update media metadata.
export const updateMetadata = async (req, res) => {
  try {
    const { altText, caption } = req.body;

    // Validate the metadata fields.
    if (
      (altText !== undefined && typeof altText !== "string") ||
      (caption !== undefined && typeof caption !== "string")
    ) {
      return res.status(400).json({
        message: "Alt text and caption must be strings.",
      });
    }

    // Ensure at least one field was provided.
    if (altText === undefined && caption === undefined) {
      return res.status(400).json({
        message: "Provide alt text or caption to update.",
      });
    }

    const media = await updateMediaMetadata(req.params.id, {
      altText,
      caption,
    });

    return res.status(200).json({
      message: "Media metadata updated successfully.",
      media,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        message: "Media not found.",
      });
    }

    console.error("Media metadata update failed:", error);

    return res.status(500).json({
      message: "Failed to update media metadata.",
    });
  }
};

// Delete an unused media asset.
export const remove = async (req, res) => {
  try {
    const result = await deleteMedia(req.params.id);

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    if (error.code === "MEDIA_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    if (error.code === "MEDIA_IN_USE") {
      return res.status(409).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Media deletion failed:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete media.",
    });
  }
};

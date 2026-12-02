import {
  getArticleMedia,
  attachMediaToArticle,
  updateArticleMedia,
  removeMediaFromArticle,
} from "../services/articleMedia.service.js";

const allowedRoles = ["COVER", "HERO", "GALLERY", "INLINE"];

// Retrieve media attached to an article.
export const getAll = async (req, res) => {
  try {
    const media = await getArticleMedia(req.params.articleId);

    return res.status(200).json({
      success: true,
      media,
    });
  } catch (error) {
    console.error("Get article media error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve article media.",
    });
  }
};

// Attach existing media to an article.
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

    const articleMedia = await attachMediaToArticle(
      req.params.articleId,
      mediaId,
      role,
      position,
    );

    return res.status(201).json({
      success: true,
      message: "Media attached to article successfully.",
      articleMedia,
    });
  } catch (error) {
    console.error("Attach article media error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "This media is already attached to the article.",
      });
    }

    if (error.code === "P2003") {
      return res.status(404).json({
        success: false,
        message: "Article or media was not found.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to attach media to article.",
    });
  }
};

// Update an article media attachment.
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

    const articleMedia = await updateArticleMedia(
      req.params.articleId,
      req.params.mediaId,
      updateData,
    );

    return res.status(200).json({
      success: true,
      message: "Article media updated successfully.",
      articleMedia,
    });
  } catch (error) {
    console.error("Update article media error:", error);

    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Article media attachment was not found.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update article media.",
    });
  }
};

// Detach media from an article.
export const remove = async (req, res) => {
  try {
    await removeMediaFromArticle(req.params.articleId, req.params.mediaId);

    return res.status(200).json({
      success: true,
      message: "Media removed from article successfully.",
    });
  } catch (error) {
    console.error("Remove article media error:", error);

    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Article media attachment was not found.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to remove media from article.",
    });
  }
};

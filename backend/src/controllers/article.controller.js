import {
  createArticle,
  getAllArticles,
  getArticleById,
  updateArticle,
  deleteArticle,
} from "../services/article.service.js";

const allowedStatuses = ["DRAFT", "SCHEDULED", "PUBLISHED", "ARCHIVED"];

const allowedFields = [
  "title",
  "slug",
  "subtitle",
  "excerpt",
  "content",
  "readingTimeMinutes",
  "projectId",
  "seoTitle",
  "seoDescription",
  "status",
  "publishedAt",
  "scheduledAt",
  "categoryIds",
];

// Extract only approved fields from request body.
const getArticleData = (body) => {
  const articleData = {};

  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      articleData[field] = body[field];
    }
  }

  return articleData;
};

// Create an article.
export const create = async (req, res) => {
  try {
    const articleData = getArticleData(req.body);

    if (!articleData.title || !articleData.slug || !articleData.content) {
      return res.status(400).json({
        success: false,
        message: "Title, slug, and content are required.",
      });
    }

    if (articleData.status && !allowedStatuses.includes(articleData.status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid article status.",
      });
    }

    const article = await createArticle(articleData);

    return res.status(201).json({
      success: true,
      message: "Article created successfully.",
      article,
    });
  } catch (error) {
    console.error("Create article error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "An article with this slug already exists.",
      });
    }

    if (error.code === "P2003") {
      return res.status(404).json({
        success: false,
        message: "The selected project does not exist.",
      });
    }

    if (error.code === "INVALID_ARTICLE_CATEGORIES") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create article.",
    });
  }
};

// Retrieve all articles.
export const getAll = async (req, res) => {
  try {
    const articles = await getAllArticles();

    return res.status(200).json({
      success: true,
      articles,
    });
  } catch (error) {
    console.error("Get articles error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve articles.",
    });
  }
};

// Retrieve one article.
export const getOne = async (req, res) => {
  try {
    const { id } = req.params;

    const article = await getArticleById(id);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: "Article not found.",
      });
    }

    return res.status(200).json({
      success: true,
      article,
    });
  } catch (error) {
    console.error("Get article error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve article.",
    });
  }
};

// Update an article.
export const update = async (req, res) => {
  try {
    const { id } = req.params;
    const articleData = getArticleData(req.body);

    if (Object.keys(articleData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid article fields provided.",
      });
    }

    if (articleData.status && !allowedStatuses.includes(articleData.status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid article status.",
      });
    }

    const article = await updateArticle(id, articleData);

    return res.status(200).json({
      success: true,
      message: "Article updated successfully.",
      article,
    });
  } catch (error) {
    console.error("Update article error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "An article with this slug already exists.",
      });
    }

    if (error.code === "P2003") {
      return res.status(404).json({
        success: false,
        message: "The selected project does not exist.",
      });
    }

    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Article not found.",
      });
    }

    if (error.code === "INVALID_ARTICLE_CATEGORIES") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update article.",
    });
  }
};

// Delete an article.
export const remove = async (req, res) => {
  try {
    const { id } = req.params;

    await deleteArticle(id);

    return res.status(200).json({
      success: true,
      message: "Article deleted successfully.",
    });
  } catch (error) {
    console.error("Delete article error:", error);

    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Article not found.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to delete article.",
    });
  }
};

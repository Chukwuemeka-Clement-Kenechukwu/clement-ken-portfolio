import {
  getPublishedArticles,
  getPublishedArticleBySlug,
  likePublishedArticle,
} from "../services/publicArticle.service.js";

export const getAllPublicArticles = async (req, res, next) => {
  try {
    const articles = await getPublishedArticles();

    return res.status(200).json({
      success: true,
      articles,
    });
  } catch (error) {
    next(error);
  }
};

export const getPublicArticle = async (req, res, next) => {
  try {
    const { slug } = req.params;

    const article = await getPublishedArticleBySlug(slug, req.visitorId);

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
    next(error);
  }
};

export const likeArticle = async (req, res, next) => {
  try {
    const likeCount = await likePublishedArticle(
      req.params.slug,
      req.visitorId,
    );

    if (likeCount === null) {
      return res.status(404).json({
        success: false,
        message: "Article not found.",
      });
    }

    return res.status(200).json({
      success: true,
      likeCount,
      isLiked: true,
    });
  } catch (error) {
    next(error);
  }
};

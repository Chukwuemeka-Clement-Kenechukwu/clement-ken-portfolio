import prisma from "../config/database.js";

// Shared article relations.
const articleRelations = {
  media: {
    include: {
      media: true,
    },
    orderBy: {
      position: "asc",
    },
  },
  categories: {
    include: {
      category: true,
    },
  },
  project: true,
};

// Validate selected category IDs.
const validateArticleCategories = async (categoryIds) => {
  if (!Array.isArray(categoryIds)) {
    const error = new Error("Category IDs must be an array.");
    error.code = "INVALID_ARTICLE_CATEGORIES";

    throw error;
  }

  const uniqueIds = [...new Set(categoryIds)];

  const categories = await prisma.category.findMany({
    where: {
      id: {
        in: uniqueIds,
      },
      type: "ARTICLE",
    },
    select: {
      id: true,
    },
  });

  if (categories.length !== uniqueIds.length) {
    const error = new Error("One or more selected categories are invalid.");
    error.code = "INVALID_ARTICLE_CATEGORIES";

    throw error;
  }

  return uniqueIds;
};

// Create a new article.
export const createArticle = async (articleData) => {
  const { categoryIds = [], ...data } = articleData;

  const validCategoryIds = await validateArticleCategories(categoryIds);

  const status = data.status || "DRAFT";

  return await prisma.article.create({
    data: {
      ...data,

      publishedAt: status === "PUBLISHED" ? new Date() : null,

      scheduledAt: status === "DRAFT" ? null : data.scheduledAt,

      categories: {
        create: validCategoryIds.map((categoryId) => ({
          category: {
            connect: {
              id: categoryId,
            },
          },
        })),
      },
    },
    include: articleRelations,
  });
};

// Retrieve all articles.
export const getAllArticles = async () => {
  return await prisma.article.findMany({
    include: articleRelations,
    orderBy: {
      updatedAt: "desc",
    },
  });
};

// Retrieve a single article by ID.
export const getArticleById = async (articleId) => {
  return await prisma.article.findUnique({
    where: {
      id: articleId,
    },
    include: articleRelations,
  });
};

// Update an existing article.
export const updateArticle = async (articleId, updateData) => {
  const { categoryIds, ...data } = updateData;

  const existingArticle = await prisma.article.findUnique({
    where: {
      id: articleId,
    },
    select: {
      status: true,
      publishedAt: true,
      scheduledAt: true,
    },
  });

  if (!existingArticle) {
    return null;
  }

  const nextStatus = data.status || existingArticle.status;

  let publicationData = {};

  if (nextStatus === "PUBLISHED") {
    publicationData = {
      publishedAt:
        existingArticle.status === "PUBLISHED" && existingArticle.publishedAt
          ? existingArticle.publishedAt
          : new Date(),

      scheduledAt: null,
    };
  }

  if (nextStatus === "DRAFT") {
    publicationData = {
      publishedAt: null,
      scheduledAt: null,
    };
  }

  if (nextStatus === "ARCHIVED") {
    publicationData = {
      publishedAt: existingArticle.publishedAt,
      scheduledAt: null,
    };
  }

  if (nextStatus === "SCHEDULED") {
    publicationData = {
      publishedAt: null,
      scheduledAt: data.scheduledAt ?? existingArticle.scheduledAt,
    };
  }

  let categoryAssignments;

  if (categoryIds !== undefined) {
    const validCategoryIds = await validateArticleCategories(categoryIds);

    categoryAssignments = {
      deleteMany: {},
      create: validCategoryIds.map((categoryId) => ({
        category: {
          connect: {
            id: categoryId,
          },
        },
      })),
    };
  }

  return await prisma.article.update({
    where: {
      id: articleId,
    },
    data: {
      ...data,
      ...publicationData,

      ...(categoryAssignments && {
        categories: categoryAssignments,
      }),
    },
    include: articleRelations,
  });
};

// Delete an article.
export const deleteArticle = async (articleId) => {
  return await prisma.article.delete({
    where: {
      id: articleId,
    },
  });
};

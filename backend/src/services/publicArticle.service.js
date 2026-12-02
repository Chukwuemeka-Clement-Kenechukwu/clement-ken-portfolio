import prisma from "../config/database.js";

export const getPublishedArticles = async () => {
  return prisma.article.findMany({
    where: {
      status: "PUBLISHED",
      publishedAt: {
        not: null,
      },
    },
    include: {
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
      project: {
        select: {
          id: true,
          title: true,
          slug: true,
        },
      },
    },
    orderBy: {
      publishedAt: "desc",
    },
  });
};

export const getPublishedArticleBySlug = async (slug, visitorId) => {
  const article = await prisma.article.findFirst({
    where: {
      slug,
      status: "PUBLISHED",
      publishedAt: {
        not: null,
      },
    },
    include: {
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
      project: {
        select: {
          id: true,
          title: true,
          slug: true,
        },
      },
      _count: {
        select: {
          likes: true,
        },
      },
      likes: {
        where: {
          visitorId,
        },
        select: {
          id: true,
        },
      },
    },
  });

  if (!article) return null;

  const { likes, _count, ...articleData } = article;

  return {
    ...articleData,
    likeCount: _count.likes,
    isLiked: likes.length > 0,
  };
};

export const likePublishedArticle = async (slug, visitorId) => {
  const article = await prisma.article.findFirst({
    where: {
      slug,
      status: "PUBLISHED",
      publishedAt: { not: null },
    },
    select: { id: true },
  });

  if (!article) return null;

  await prisma.articleLike.createMany({
    data: [{ articleId: article.id, visitorId }],
    skipDuplicates: true,
  });

  return prisma.articleLike.count({
    where: { articleId: article.id },
  });
};

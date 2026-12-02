import prisma from "../config/database.js";

// Retrieve all media attached to an article.
export const getArticleMedia = async (articleId) => {
  return await prisma.articleMedia.findMany({
    where: {
      articleId,
    },
    include: {
      media: true,
    },
    orderBy: {
      position: "asc",
    },
  });
};

// Attach existing media to an article.
export const attachMediaToArticle = async (
  articleId,
  mediaId,
  role = "INLINE",
  position,
) => {
  let mediaPosition = position;

  // If no position is provided, append the media.
  if (mediaPosition === undefined) {
    const lastMedia = await prisma.articleMedia.findFirst({
      where: {
        articleId,
      },
      orderBy: {
        position: "desc",
      },
      select: {
        position: true,
      },
    });

    mediaPosition = lastMedia ? lastMedia.position + 1 : 0;
  }

  return await prisma.articleMedia.create({
    data: {
      articleId,
      mediaId,
      role,
      position: mediaPosition,
    },
    include: {
      media: true,
    },
  });
};

// Update an article's media role or position.
export const updateArticleMedia = async (articleId, mediaId, updateData) => {
  return await prisma.articleMedia.update({
    where: {
      articleId_mediaId: {
        articleId,
        mediaId,
      },
    },
    data: updateData,
    include: {
      media: true,
    },
  });
};

// Remove media from an article.
// This does not delete the original Media record.
export const removeMediaFromArticle = async (articleId, mediaId) => {
  return await prisma.articleMedia.delete({
    where: {
      articleId_mediaId: {
        articleId,
        mediaId,
      },
    },
  });
};

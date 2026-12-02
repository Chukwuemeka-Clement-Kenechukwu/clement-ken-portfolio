import prisma from "../config/database.js";

export const getPublicJournalEntries = async () => {
  return prisma.journalEntry.findMany({
    where: {
      status: "PUBLISHED",
      publishedAt: {
        not: null,
      },
    },

    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      writingType: true,
      publishedAt: true,
      createdAt: true,

      media: {
        orderBy: {
          position: "asc",
        },
        include: {
          media: true,
        },
      },

      categories: {
        include: {
          category: true,
        },
      },
    },

    orderBy: {
      publishedAt: "desc",
    },
  });
};

export const getPublicJournalEntryBySlug = async (slug, visitorId) => {
  const entry = await prisma.journalEntry.findFirst({
    where: {
      slug,
      status: "PUBLISHED",
      publishedAt: { not: null },
    },
    include: {
      media: {
        orderBy: { position: "asc" },
        include: { media: true },
      },
      categories: {
        include: { category: true },
      },
      _count: {
        select: { likes: true },
      },
      likes: {
        where: { visitorId },
        select: { id: true },
      },
    },
  });

  if (!entry) return null;

  const { likes, _count, ...entryData } = entry;

  return {
    ...entryData,
    likeCount: _count.likes,
    isLiked: likes.length > 0,
  };
};

export const likePublicJournalEntry = async (slug, visitorId) => {
  const entry = await prisma.journalEntry.findFirst({
    where: {
      slug,
      status: "PUBLISHED",
      publishedAt: { not: null },
    },
    select: { id: true },
  });

  if (!entry) return null;

  await prisma.journalLike.createMany({
    data: [{ journalId: entry.id, visitorId }],
    skipDuplicates: true,
  });

  return prisma.journalLike.count({
    where: { journalId: entry.id },
  });
};

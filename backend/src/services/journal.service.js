import prisma from "../config/database.js";

// Relations included whenever a journal entry is retrieved.
const journalRelations = {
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
};

// Validate category IDs and ensure they belong to JOURNAL.
const validateJournalCategories = async (categoryIds) => {
  if (!Array.isArray(categoryIds)) {
    const error = new Error("Category IDs must be an array.");
    error.code = "INVALID_JOURNAL_CATEGORIES";
    throw error;
  }

  const uniqueIds = [...new Set(categoryIds)];

  const categories = await prisma.category.findMany({
    where: {
      id: {
        in: uniqueIds,
      },
      type: "JOURNAL",
    },
    select: {
      id: true,
    },
  });

  if (categories.length !== uniqueIds.length) {
    const error = new Error(
      "One or more selected journal categories are invalid.",
    );

    error.code = "INVALID_JOURNAL_CATEGORIES";
    throw error;
  }

  return uniqueIds;
};

// Create a journal entry.
export const createJournalEntry = async (journalData) => {
  const { categoryIds = [], ...data } = journalData;

  const validCategoryIds = await validateJournalCategories(categoryIds);

  const status = data.status || "DRAFT";

  const publishedAt = status === "PUBLISHED" ? new Date() : null;

  return await prisma.journalEntry.create({
    data: {
      ...data,
      status,
      publishedAt,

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

    include: journalRelations,
  });
};

// Retrieve all journal entries.
export const getAllJournalEntries = async () => {
  return await prisma.journalEntry.findMany({
    include: journalRelations,

    orderBy: {
      updatedAt: "desc",
    },
  });
};

// Retrieve a single journal entry.
export const getJournalEntryById = async (journalId) => {
  return await prisma.journalEntry.findUnique({
    where: {
      id: journalId,
    },

    include: journalRelations,
  });
};

// Update a journal entry.
export const updateJournalEntry = async (journalId, updateData) => {
  const { categoryIds, ...data } = updateData;

  const existingJournal = await prisma.journalEntry.findUnique({
    where: { id: journalId },
    select: {
      status: true,
      publishedAt: true,
    },
  });

  if (!existingJournal) {
    const error = new Error("Journal entry not found.");
    error.code = "P2025";
    throw error;
  }

  let categoryAssignments;

  if (categoryIds !== undefined) {
    const validCategoryIds = await validateJournalCategories(categoryIds);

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

  // Manage publication dates on the server.
  if (data.status === "PUBLISHED") {
    if (existingJournal.status !== "PUBLISHED") {
      data.publishedAt = new Date();
    } else {
      data.publishedAt = existingJournal.publishedAt;
    }
  }

  if (data.status === "DRAFT") {
    data.publishedAt = null;
    data.scheduledAt = null;
  }

  if (data.status === "ARCHIVED") {
    data.scheduledAt = null;
  }

  return await prisma.journalEntry.update({
    where: {
      id: journalId,
    },

    data: {
      ...data,

      ...(categoryAssignments && {
        categories: categoryAssignments,
      }),
    },

    include: journalRelations,
  });
};

// Delete a journal entry.
export const deleteJournalEntry = async (journalId) => {
  return await prisma.journalEntry.delete({
    where: {
      id: journalId,
    },
  });
};

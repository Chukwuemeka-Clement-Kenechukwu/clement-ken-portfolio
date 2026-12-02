import prisma from "../config/database.js";

// Retrieve media attached to a journal entry.
export const getJournalMedia = async (journalId) => {
  return await prisma.journalMedia.findMany({
    where: { journalId },
    include: { media: true },
    orderBy: { position: "asc" },
  });
};

// Attach existing media to a journal entry.
export const attachMediaToJournal = async (
  journalId,
  mediaId,
  role = "INLINE",
  position,
) => {
  let mediaPosition = position;

  if (mediaPosition === undefined) {
    const lastMedia = await prisma.journalMedia.findFirst({
      where: { journalId },
      orderBy: { position: "desc" },
      select: { position: true },
    });

    mediaPosition = lastMedia ? lastMedia.position + 1 : 0;
  }

  return await prisma.journalMedia.create({
    data: {
      journalId,
      mediaId,
      role,
      position: mediaPosition,
    },
    include: { media: true },
  });
};

// Update a journal media attachment.
export const updateJournalMedia = async (journalId, mediaId, updateData) => {
  return await prisma.journalMedia.update({
    where: {
      journalId_mediaId: {
        journalId,
        mediaId,
      },
    },
    data: updateData,
    include: { media: true },
  });
};

// Detach media without deleting the original file.
export const removeMediaFromJournal = async (journalId, mediaId) => {
  return await prisma.journalMedia.delete({
    where: {
      journalId_mediaId: {
        journalId,
        mediaId,
      },
    },
  });
};

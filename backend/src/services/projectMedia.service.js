import prisma from "../config/database.js";

// Retrieve all media attached to a project.
export const getProjectMedia = async (projectId) => {
  return await prisma.projectMedia.findMany({
    where: {
      projectId,
    },
    include: {
      media: true,
    },
    orderBy: {
      position: "asc",
    },
  });
};

// Attach an existing media asset to a project.
export const attachMediaToProject = async (
  projectId,
  mediaId,
  role = "GALLERY",
  position,
) => {
  // Find the current highest position.
  let nextPosition = position;

  if (nextPosition === undefined) {
    const lastMedia = await prisma.projectMedia.aggregate({
      where: {
        projectId,
      },
      _max: {
        position: true,
      },
    });

    nextPosition = (lastMedia._max.position ?? -1) + 1;
  }

  // Create the relationship between the project and media.
  return await prisma.projectMedia.create({
    data: {
      projectId,
      mediaId,
      role,
      position: nextPosition,
    },
    include: {
      media: true,
    },
  });
};

// Update the role or display position of attached media.
export const updateProjectMedia = async (projectId, mediaId, updateData) => {
  return await prisma.projectMedia.update({
    where: {
      projectId_mediaId: {
        projectId,
        mediaId,
      },
    },
    data: updateData,
    include: {
      media: true,
    },
  });
};

// Remove media from a project without deleting the original asset.
export const removeMediaFromProject = async (projectId, mediaId) => {
  return await prisma.projectMedia.delete({
    where: {
      projectId_mediaId: {
        projectId,
        mediaId,
      },
    },
  });
};

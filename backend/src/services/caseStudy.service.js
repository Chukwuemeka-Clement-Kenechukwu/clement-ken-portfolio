import prisma from "../config/database.js";

// Retrieve a project's case study and its sections.
// Retrieve a project's case study, sections, and their attached media.
export const getCaseStudyByProjectId = async (projectId) => {
  return await prisma.caseStudy.findUnique({
    where: { projectId },
    include: {
      sections: {
        orderBy: { position: "asc" },
        include: {
          media: {
            include: {
              media: true,
            },
            orderBy: {
              position: "asc",
            },
          },
        },
      },
    },
  });
};

// Create a case study for a project.
export const createCaseStudy = async (projectId) => {
  return await prisma.caseStudy.create({
    data: {
      projectId,
    },
    include: {
      sections: {
        orderBy: { position: "asc" },
      },
    },
  });
};

// Add a section to a case study.
export const createCaseStudySection = async (caseStudyId, sectionData) => {
  let position = sectionData.position;

  // Automatically place the new section at the end
  // when no position is provided.
  if (position === undefined) {
    const lastSection = await prisma.caseStudySection.aggregate({
      where: { caseStudyId },
      _max: { position: true },
    });

    position = (lastSection._max.position ?? -1) + 1;
  }

  return await prisma.caseStudySection.create({
    data: {
      caseStudyId,
      title: sectionData.title,
      content: sectionData.content,
      position,
    },
  });
};

// Update an existing case study section.
export const updateCaseStudySection = async (sectionId, updateData) => {
  return await prisma.caseStudySection.update({
    where: { id: sectionId },
    data: updateData,
  });
};

// Delete a case study section.
export const deleteCaseStudySection = async (sectionId) => {
  return await prisma.caseStudySection.delete({
    where: { id: sectionId },
  });
};

// Reorder a case study section.
export const reorderCaseStudySection = async (sectionId, direction) => {
  return await prisma.$transaction(async (tx) => {
    // Find the section being moved.
    const currentSection = await tx.caseStudySection.findUnique({
      where: { id: sectionId },
    });

    if (!currentSection) {
      const error = new Error("Case study section not found.");
      error.code = "P2025";
      throw error;
    }

    // Determine the position of the neighbouring section.
    const targetPosition =
      direction === "UP"
        ? currentSection.position - 1
        : currentSection.position + 1;

    // Find the neighbouring section.
    const neighbouringSection = await tx.caseStudySection.findFirst({
      where: {
        caseStudyId: currentSection.caseStudyId,
        position: targetPosition,
      },
    });

    // Nothing to do if the section is already at the boundary.
    if (!neighbouringSection) {
      return currentSection;
    }

    // Temporarily move the current section to an unused position.
    const maxPosition = await tx.caseStudySection.aggregate({
      where: {
        caseStudyId: currentSection.caseStudyId,
      },
      _max: {
        position: true,
      },
    });

    const temporaryPosition = (maxPosition._max.position ?? -1) + 1;

    await tx.caseStudySection.update({
      where: { id: currentSection.id },
      data: { position: temporaryPosition },
    });

    // Move the neighbouring section into the current position.
    await tx.caseStudySection.update({
      where: { id: neighbouringSection.id },
      data: { position: currentSection.position },
    });

    // Move the current section into the neighbouring position.
    return await tx.caseStudySection.update({
      where: { id: currentSection.id },
      data: { position: neighbouringSection.position },
    });
  });
};

// Attach an existing media asset to a case study section.
export const attachMediaToSection = async (sectionId, mediaId) => {
  // Find the next available position.
  const lastMedia = await prisma.caseStudySectionMedia.aggregate({
    where: { sectionId },
    _max: { position: true },
  });

  const position = (lastMedia._max.position ?? -1) + 1;

  return await prisma.caseStudySectionMedia.create({
    data: {
      sectionId,
      mediaId,
      position,
    },
    include: {
      media: true,
    },
  });
};

// Retrieve all media attached to a case study section.
export const getSectionMedia = async (sectionId) => {
  return await prisma.caseStudySectionMedia.findMany({
    where: { sectionId },
    include: {
      media: true,
    },
    orderBy: {
      position: "asc",
    },
  });
};

// Detach media from a section without deleting the original asset.
export const removeMediaFromSection = async (sectionId, mediaId) => {
  return await prisma.caseStudySectionMedia.delete({
    where: {
      sectionId_mediaId: {
        sectionId,
        mediaId,
      },
    },
  });
};

export const reorderSectionMedia = async (sectionId, mediaId, direction) => {
  return await prisma.$transaction(async (tx) => {
    const currentMedia = await tx.caseStudySectionMedia.findUnique({
      where: {
        sectionId_mediaId: { sectionId, mediaId },
      },
    });

    if (!currentMedia) {
      const error = new Error("Section media not found.");
      error.code = "P2025";
      throw error;
    }

    // Find the nearest image in the requested direction.
    const neighbouringMedia = await tx.caseStudySectionMedia.findFirst({
      where: {
        sectionId,
        position:
          direction === "LEFT"
            ? { lt: currentMedia.position }
            : { gt: currentMedia.position },
      },
      orderBy: {
        position: direction === "LEFT" ? "desc" : "asc",
      },
    });

    // Nothing to move if the image is already at the boundary.
    if (!neighbouringMedia) return currentMedia;

    // Find a temporary position that is not currently occupied.
    const maxPosition = await tx.caseStudySectionMedia.aggregate({
      where: { sectionId },
      _max: { position: true },
    });

    const temporaryPosition = (maxPosition._max.position ?? -1) + 1;

    // Move the current image temporarily.
    await tx.caseStudySectionMedia.update({
      where: {
        sectionId_mediaId: { sectionId, mediaId },
      },
      data: { position: temporaryPosition },
    });

    // Move the neighbouring image into the current image's position.
    await tx.caseStudySectionMedia.update({
      where: {
        sectionId_mediaId: {
          sectionId,
          mediaId: neighbouringMedia.mediaId,
        },
      },
      data: { position: currentMedia.position },
    });

    // Move the current image into the neighbouring image's position.
    return await tx.caseStudySectionMedia.update({
      where: {
        sectionId_mediaId: { sectionId, mediaId },
      },
      data: { position: neighbouringMedia.position },
    });
  });
};

import prisma from "../config/database.js";

// CREATE PROJECT
export const createProject = async (projectData) => {
  const {
    title,
    slug,
    description,
    technologies,
    repositoryUrl,
    liveUrl,
    featured,
    status,
    publishedAt,
    scheduledAt,
  } = projectData;

  return await prisma.project.create({
    data: {
      title,
      slug,
      description,
      technologies,
      repositoryUrl,
      liveUrl,
      featured,
      status,
      publishedAt,
      scheduledAt,
    },
  });
};

// GET ALL PROJECTS
export const getProjects = async () => {
  return await prisma.project.findMany({
    orderBy: {
      updatedAt: "desc",
    },
    include: {
      media: {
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
  });
};

// GET SINGLE PROJECT
export const getProjectById = async (projectId) => {
  return await prisma.project.findUnique({
    where: {
      id: projectId,
    },
    include: {
      caseStudy: {
        include: {
          sections: {
            orderBy: {
              position: "asc",
            },
          },
        },
      },
      media: {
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
  });
};

// UPDATE PROJECT
export const updateProject = async (projectId, projectData) => {
  return await prisma.project.update({
    where: {
      id: projectId,
    },
    data: projectData,
  });
};

// DELETE PROJECT
export const deleteProject = async (projectId) => {
  return await prisma.project.delete({
    where: {
      id: projectId,
    },
  });
};

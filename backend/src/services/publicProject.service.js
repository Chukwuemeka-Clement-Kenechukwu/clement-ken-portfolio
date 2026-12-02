import prisma from "../config/database.js";

// Retrieve all published projects for the public projects page.
export const getPublishedProjects = async () => {
  return await prisma.project.findMany({
    where: {
      status: "PUBLISHED",
    },

    orderBy: [{ featured: "desc" }, { publishedAt: "desc" }],

    select: {
      id: true,
      title: true,
      slug: true,
      description: true,
      technologies: true,
      repositoryUrl: true,
      liveUrl: true,
      featured: true,
      publishedAt: true,

      media: {
        orderBy: {
          position: "asc",
        },

        select: {
          role: true,
          position: true,

          media: {
            select: {
              id: true,
              url: true,
              type: true,
              altText: true,
              caption: true,
              width: true,
              height: true,
            },
          },
        },
      },

      categories: {
        select: {
          category: {
            select: {
              name: true,
              slug: true,
            },
          },
        },
      },
    },
  });
};

// Retrieve one published project by slug,
// including its case study and section media.
export const getPublishedProjectBySlug = async (slug) => {
  return await prisma.project.findFirst({
    where: {
      slug,
      status: "PUBLISHED",
    },

    select: {
      id: true,
      title: true,
      slug: true,
      description: true,
      technologies: true,
      repositoryUrl: true,
      liveUrl: true,
      featured: true,
      publishedAt: true,

      media: {
        orderBy: {
          position: "asc",
        },

        select: {
          role: true,
          position: true,

          media: {
            select: {
              id: true,
              url: true,
              type: true,
              altText: true,
              caption: true,
              width: true,
              height: true,
            },
          },
        },
      },

      categories: {
        select: {
          category: {
            select: {
              name: true,
              slug: true,
            },
          },
        },
      },

      caseStudy: {
        select: {
          sections: {
            orderBy: {
              position: "asc",
            },

            select: {
              id: true,
              title: true,
              content: true,
              position: true,

              media: {
                orderBy: {
                  position: "asc",
                },

                select: {
                  position: true,

                  media: {
                    select: {
                      id: true,
                      url: true,
                      type: true,
                      altText: true,
                      caption: true,
                      width: true,
                      height: true,
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  });
};

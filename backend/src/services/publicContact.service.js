import prisma from "../config/database.js";

export const getPublicContact = async () => {
  const setting = await prisma.siteSetting.findUnique({
    where: {
      key: "contact",
    },
  });

  return setting?.value || {};
};

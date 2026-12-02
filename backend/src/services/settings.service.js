import prisma from "../config/database.js";

export const ALLOWED_SETTING_KEYS = [
  "general",
  "profile",
  "contact",
  "seo",
  "homepage",
  "about",
];

// GET ALL SETTINGS
export const getSettings = async () => {
  return await prisma.siteSetting.findMany({
    orderBy: {
      key: "asc",
    },
  });
};

// GET ONE SETTINGS GROUP
export const getSettingByKey = async (key) => {
  return await prisma.siteSetting.findUnique({
    where: {
      key,
    },
  });
};

// CREATE OR UPDATE SETTINGS
export const saveSetting = async (key, value) => {
  return await prisma.siteSetting.upsert({
    where: {
      key,
    },
    update: {
      value,
    },
    create: {
      key,
      value,
    },
  });
};

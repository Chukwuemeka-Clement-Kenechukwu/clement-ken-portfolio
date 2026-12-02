import prisma from "../config/database.js";

// Retrieve all categories by type.
export const getCategoriesByType = async (type) => {
  return await prisma.category.findMany({
    where: {
      type,
    },
    orderBy: {
      name: "asc",
    },
  });
};

// Create a new category.
export const createCategory = async (categoryData) => {
  return await prisma.category.create({
    data: categoryData,
  });
};

// Retrieve a single category by ID.
export const getCategoryById = async (categoryId) => {
  return await prisma.category.findUnique({
    where: {
      id: categoryId,
    },
  });
};

// Update an existing category.
export const updateCategory = async (categoryId, updateData) => {
  return await prisma.category.update({
    where: {
      id: categoryId,
    },
    data: updateData,
  });
};

// Delete a category.
export const deleteCategory = async (categoryId) => {
  return await prisma.category.delete({
    where: {
      id: categoryId,
    },
  });
};

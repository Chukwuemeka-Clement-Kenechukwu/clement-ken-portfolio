import {
  getCategoriesByType,
  createCategory,
  getCategoryById,
  updateCategory,
  deleteCategory,
} from "../services/category.service.js";

const ALLOWED_TYPES = ["ARTICLE", "JOURNAL"];

const getCategoryType = (type) => {
  return ALLOWED_TYPES.includes(type) ? type : null;
};

// Retrieve categories by type.
export const getAll = async (req, res) => {
  try {
    const type = req.query.type || "ARTICLE";
    const categoryType = getCategoryType(type);

    if (!categoryType) {
      return res.status(400).json({
        success: false,
        message: "Invalid category type.",
      });
    }

    const categories = await getCategoriesByType(categoryType);

    return res.status(200).json({
      success: true,
      categories,
    });
  } catch (error) {
    console.error("Get categories error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve categories.",
    });
  }
};

// Create a category.
export const create = async (req, res) => {
  try {
    const { name, slug } = req.body;
    const type = req.body.type || "ARTICLE";
    const categoryType = getCategoryType(type);

    if (!categoryType) {
      return res.status(400).json({
        success: false,
        message: "Invalid category type.",
      });
    }

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof slug !== "string" ||
      !slug.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Category name and slug are required.",
      });
    }

    const category = await createCategory({
      name: name.trim(),
      slug: slug.trim(),
      type: categoryType,
    });

    return res.status(201).json({
      success: true,
      message: "Category created successfully.",
      category,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "A category with this name or slug already exists.",
      });
    }

    console.error("Create category error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create category.",
    });
  }
};

// Update an existing category.
export const update = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, slug } = req.body;

    if (name === undefined && slug === undefined) {
      return res.status(400).json({
        success: false,
        message: "Provide a category name or slug to update.",
      });
    }

    const existingCategory = await getCategoryById(id);

    if (!existingCategory || !ALLOWED_TYPES.includes(existingCategory.type)) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    const updateData = {};

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Category name must be a non-empty string.",
        });
      }

      updateData.name = name.trim();
    }

    if (slug !== undefined) {
      if (typeof slug !== "string" || !slug.trim()) {
        return res.status(400).json({
          success: false,
          message: "Category slug must be a non-empty string.",
        });
      }

      updateData.slug = slug.trim();
    }

    const category = await updateCategory(id, updateData);

    return res.status(200).json({
      success: true,
      message: "Category updated successfully.",
      category,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "A category with this name or slug already exists.",
      });
    }

    console.error("Update category error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update category.",
    });
  }
};

// Delete a category.
export const remove = async (req, res) => {
  try {
    const { id } = req.params;

    const existingCategory = await getCategoryById(id);

    if (!existingCategory || !ALLOWED_TYPES.includes(existingCategory.type)) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    await deleteCategory(id);

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully.",
    });
  } catch (error) {
    console.error("Delete category error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete category.",
    });
  }
};

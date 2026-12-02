import {
  createJournalEntry,
  getAllJournalEntries,
  getJournalEntryById,
  updateJournalEntry,
  deleteJournalEntry,
} from "../services/journal.service.js";

const allowedStatuses = ["DRAFT", "SCHEDULED", "PUBLISHED", "ARCHIVED"];

const allowedWritingTypes = ["POETRY", "REFLECTION", "ESSAY"];

const allowedFields = [
  "title",
  "slug",
  "excerpt",
  "writingType",
  "content",
  "seoTitle",
  "seoDescription",
  "status",
  "publishedAt",
  "scheduledAt",
  "categoryIds",
];

// Retrieve all journal entries.
export const getAll = async (req, res) => {
  try {
    const journals = await getAllJournalEntries();

    return res.status(200).json({
      success: true,
      journals,
    });
  } catch (error) {
    console.error("Get journal entries error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve journal entries.",
    });
  }
};

// Retrieve one journal entry.
export const getById = async (req, res) => {
  try {
    const journal = await getJournalEntryById(req.params.id);

    if (!journal) {
      return res.status(404).json({
        success: false,
        message: "Journal entry not found.",
      });
    }

    return res.status(200).json({
      success: true,
      journal,
    });
  } catch (error) {
    console.error("Get journal entry error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve journal entry.",
    });
  }
};

// Create a journal entry.
export const create = async (req, res) => {
  try {
    const { title, slug, writingType, content, status } = req.body;

    if (!slug || typeof slug !== "string" || !slug.trim()) {
      return res.status(400).json({
        success: false,
        message: "A valid slug is required.",
      });
    }

    if (!writingType || !allowedWritingTypes.includes(writingType)) {
      return res.status(400).json({
        success: false,
        message: "A valid writing type is required.",
      });
    }

    if (!content || typeof content !== "object") {
      return res.status(400).json({
        success: false,
        message: "Journal content is required.",
      });
    }

    if (title !== undefined && title !== null && typeof title !== "string") {
      return res.status(400).json({
        success: false,
        message: "Title must be a string.",
      });
    }

    if (status !== undefined && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid journal status.",
      });
    }

    const journalData = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        journalData[field] = req.body[field];
      }
    }

    journalData.slug = slug.trim();

    const journal = await createJournalEntry(journalData);

    return res.status(201).json({
      success: true,
      message: "Journal entry created successfully.",
      journal,
    });
  } catch (error) {
    console.error("Create journal entry error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "A journal entry with this slug already exists.",
      });
    }

    if (error.code === "INVALID_JOURNAL_CATEGORIES") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create journal entry.",
    });
  }
};

// Update a journal entry.
export const update = async (req, res) => {
  try {
    const updateData = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided.",
      });
    }

    if (
      updateData.writingType !== undefined &&
      !allowedWritingTypes.includes(updateData.writingType)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid writing type.",
      });
    }

    if (
      updateData.status !== undefined &&
      !allowedStatuses.includes(updateData.status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid journal status.",
      });
    }

    if (
      updateData.slug !== undefined &&
      (typeof updateData.slug !== "string" || !updateData.slug.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid slug is required.",
      });
    }

    if (updateData.slug !== undefined) {
      updateData.slug = updateData.slug.trim();
    }

    if (
      updateData.content !== undefined &&
      (!updateData.content || typeof updateData.content !== "object")
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid journal content.",
      });
    }

    const journal = await updateJournalEntry(req.params.id, updateData);

    return res.status(200).json({
      success: true,
      message: "Journal entry updated successfully.",
      journal,
    });
  } catch (error) {
    console.error("Update journal entry error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "A journal entry with this slug already exists.",
      });
    }

    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Journal entry not found.",
      });
    }

    if (error.code === "INVALID_JOURNAL_CATEGORIES") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update journal entry.",
    });
  }
};

// Delete a journal entry.
export const remove = async (req, res) => {
  try {
    await deleteJournalEntry(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Journal entry deleted successfully.",
    });
  } catch (error) {
    console.error("Delete journal entry error:", error);

    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Journal entry not found.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to delete journal entry.",
    });
  }
};

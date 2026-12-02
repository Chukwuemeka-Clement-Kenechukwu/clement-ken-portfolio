import {
  getPublicJournalEntries,
  getPublicJournalEntryBySlug,
  likePublicJournalEntry,
} from "../services/publicJournal.service.js";

export const getAll = async (req, res) => {
  try {
    const entries = await getPublicJournalEntries();

    return res.status(200).json({
      success: true,
      count: entries.length,
      entries,
    });
  } catch (error) {
    console.error("Get public journal entries error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve journal entries.",
    });
  }
};

export const getBySlug = async (req, res) => {
  try {
    const { slug } = req.params;

    const entry = await getPublicJournalEntryBySlug(slug, req.visitorId);

    if (!entry) {
      return res.status(404).json({
        success: false,
        message: "Journal entry not found.",
      });
    }

    return res.status(200).json({
      success: true,
      entry,
    });
  } catch (error) {
    console.error("Get public journal entry error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve journal entry.",
    });
  }
};

export const likeEntry = async (req, res) => {
  try {
    const likeCount = await likePublicJournalEntry(
      req.params.slug,
      req.visitorId,
    );

    if (likeCount === null) {
      return res.status(404).json({
        success: false,
        message: "Journal entry not found.",
      });
    }

    return res.status(200).json({
      success: true,
      likeCount,
      isLiked: true,
    });
  } catch (error) {
    console.error("Like journal entry error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to like this entry.",
    });
  }
};

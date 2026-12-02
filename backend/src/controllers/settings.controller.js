import {
  ALLOWED_SETTING_KEYS,
  getSettings,
  getSettingByKey,
  saveSetting,
} from "../services/settings.service.js";

// GET ALL SETTINGS
export const getAll = async (req, res) => {
  try {
    const settings = await getSettings();

    return res.status(200).json({
      success: true,
      settings,
    });
  } catch (error) {
    console.error("Get settings error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve settings.",
    });
  }
};

// GET ONE SETTINGS GROUP
export const getOne = async (req, res) => {
  try {
    const { key } = req.params;

    if (!ALLOWED_SETTING_KEYS.includes(key)) {
      return res.status(400).json({
        success: false,
        message: "Invalid settings group.",
      });
    }

    const setting = await getSettingByKey(key);

    return res.status(200).json({
      success: true,
      setting,
    });
  } catch (error) {
    console.error("Get setting error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve setting.",
    });
  }
};

// CREATE OR UPDATE SETTINGS GROUP
export const update = async (req, res) => {
  try {
    const { key } = req.params;
    const { value } = req.body;

    if (!ALLOWED_SETTING_KEYS.includes(key)) {
      return res.status(400).json({
        success: false,
        message: "Invalid settings group.",
      });
    }

    if (!value || typeof value !== "object" || Array.isArray(value)) {
      return res.status(400).json({
        success: false,
        message: "Settings value must be a valid object.",
      });
    }

    const setting = await saveSetting(key, value);

    return res.status(200).json({
      success: true,
      message: "Settings saved successfully.",
      setting,
    });
  } catch (error) {
    console.error("Save settings error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to save settings.",
    });
  }
};

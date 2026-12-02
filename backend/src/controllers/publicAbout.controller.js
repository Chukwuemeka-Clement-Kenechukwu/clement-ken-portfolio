import { getPublicAbout } from "../services/publicAbout.service.js";

export const getAbout = async (req, res) => {
  try {
    const about = await getPublicAbout();

    return res.status(200).json({
      success: true,
      about,
    });
  } catch (error) {
    console.error("Get public about error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve About information.",
    });
  }
};

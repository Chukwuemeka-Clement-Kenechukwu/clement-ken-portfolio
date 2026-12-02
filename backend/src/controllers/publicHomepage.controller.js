import { getPublicHomepage } from "../services/publicHomepage.service.js";

export const getHomepage = async (req, res) => {
  try {
    const homepage = await getPublicHomepage();

    return res.status(200).json({
      success: true,
      homepage,
    });
  } catch (error) {
    console.error("Get public homepage error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve homepage settings.",
    });
  }
};

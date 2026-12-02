import { getPublicContact } from "../services/publicContact.service.js";

export const getContact = async (req, res) => {
  try {
    const contact = await getPublicContact();

    return res.status(200).json({
      success: true,
      contact,
    });
  } catch (error) {
    console.error("Get public contact error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load contact information.",
    });
  }
};

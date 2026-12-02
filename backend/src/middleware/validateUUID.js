import { validate as isValidUUID } from "uuid";

export const validateUUID = (paramName = "id") => {
  return (req, res, next) => {
    const id = req.params[paramName];

    if (!isValidUUID(id)) {
      return res.status(400).json({
        success: false,
        message: `Invalid ${paramName} format`,
      });
    }

    next();
  };
};
